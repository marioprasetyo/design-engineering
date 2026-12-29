export interface RecorderOptions {
  /** Exact 16:9 DOM element to capture */
  stageEl: HTMLElement;
  /** Clip duration in milliseconds (default 10_000ms) */
  durationMs?: number;
  /** Peak automatic zoom scale during clicks & drags (default 1.55) */
  maxZoom?: number;
  /** Output width in pixels (default 1920 for crisp 1080p 16:9 X video) */
  outputWidth?: number;
  /** Output height in pixels (default 1080) */
  outputHeight?: number;
  /** Fires on every frame tick during recording */
  onProgress?: (state: RecorderProgress) => void;
  /** Fires when recording finishes (auto at durationMs or manual stop) */
  onComplete?: (clip: RecordedClip) => void;
  /** Fires if user cancels share picker or capture fails */
  onError?: (message: string) => void;
}

export interface RecorderProgress {
  elapsedMs: number;
  durationMs: number;
  zoom: number;
}

export interface RecordedClip {
  blob: Blob;
  url: string;
  mimeType: string;
  extension: "mp4" | "webm";
  durationMs: number;
  width: number;
  height: number;
}

interface ClickRipple {
  /** Normalized stage coordinates [0..1] */
  nx: number;
  ny: number;
  startedAt: number;
}

interface CropTargetStatic {
  fromElement(element: Element): Promise<unknown>;
}

interface CroppableVideoTrack extends MediaStreamTrack {
  cropTo?: (target: unknown) => Promise<void>;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function pickSupportedMimeType(): {
  mimeType: string;
  extension: "mp4" | "webm";
} {
  const candidates: { mimeType: string; extension: "mp4" | "webm" }[] = [
    { mimeType: "video/mp4;codecs=avc1.42E01E", extension: "mp4" },
    { mimeType: "video/mp4;codecs=avc1", extension: "mp4" },
    { mimeType: "video/mp4", extension: "mp4" },
    { mimeType: "video/webm;codecs=vp9", extension: "webm" },
    { mimeType: "video/webm;codecs=vp8", extension: "webm" },
    { mimeType: "video/webm", extension: "webm" },
  ];

  if (typeof MediaRecorder === "undefined") {
    return { mimeType: "video/webm", extension: "webm" };
  }

  for (const item of candidates) {
    if (MediaRecorder.isTypeSupported(item.mimeType)) {
      return item;
    }
  }
  return { mimeType: "video/webm", extension: "webm" };
}

/**
 * 60fps 16:9 Stage Recording Engine with automatic Screen Studio-style zoom-in / zoom-out.
 *
 * Captures the live 16:9 stage via getDisplayMedia (using Region Capture CropTarget when available,
 * with exact DPR-aware viewport cropping fallback), composites onto a 1920x1080 canvas with
 * critically-damped automatic zoom tracking pointer clicks/drags, and auto-stops cleanly at 10s.
 */
export class StageRecorder {
  private readonly stageEl: HTMLElement;
  private readonly durationMs: number;
  private readonly maxZoom: number;
  private readonly outW: number;
  private readonly outH: number;
  private readonly onProgress?: (state: RecorderProgress) => void;
  private readonly onComplete?: (clip: RecordedClip) => void;
  private readonly onError?: (message: string) => void;

  private displayStream: MediaStream | null = null;
  private videoEl: HTMLVideoElement | null = null;
  private canvasEl: HTMLCanvasElement | null = null;
  private ctx: CanvasRenderingContext2D | null = null;
  private mediaRecorder: MediaRecorder | null = null;
  private chunks: BlobPart[] = [];
  private rafId: number | null = null;

  private croppedToElement = false;
  private startedAt = 0;
  private lastFrameAt = 0;
  private stopped = false;

  // Automatic camera state (normalized focal point [0..1] + zoom scale)
  private pointerX = 0.5;
  private pointerY = 0.5;
  private pointerInside = false;
  private pointerDown = false;
  private lastActionAt = 0;

  private camZoom = 1;
  private camZoomVel = 0;
  private camX = 0.5;
  private camY = 0.5;
  private ripples: ClickRipple[] = [];

  private mimeInfo = pickSupportedMimeType();

  constructor(options: RecorderOptions) {
    this.stageEl = options.stageEl;
    this.durationMs = options.durationMs ?? 10_000;
    this.maxZoom = options.maxZoom ?? 1.55;
    this.outW = options.outputWidth ?? 1920;
    this.outH = options.outputHeight ?? 1080;
    this.onProgress = options.onProgress;
    this.onComplete = options.onComplete;
    this.onError = options.onError;
  }

  async start(): Promise<boolean> {
    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices?.getDisplayMedia
    ) {
      this.onError?.("Screen recording is not supported in this browser.");
      return false;
    }

    try {
      const displayConstraints: DisplayMediaStreamOptions & {
        preferCurrentTab?: boolean;
        selfBrowserSurface?: string;
        surfaceSwitching?: string;
      } = {
        video: {
          frameRate: { ideal: 60, max: 60 },
        },
        audio: false,
        preferCurrentTab: true,
        selfBrowserSurface: "include",
        surfaceSwitching: "exclude",
      };

      const stream =
        await navigator.mediaDevices.getDisplayMedia(displayConstraints);
      this.displayStream = stream;

      const videoTrack = stream.getVideoTracks()[0] as
        | CroppableVideoTrack
        | undefined;
      if (!videoTrack) {
        this.cleanup();
        this.onError?.("No video track was captured.");
        return false;
      }

      // Stop cleanly if the user clicks Chrome's native "Stop sharing" banner
      videoTrack.addEventListener("ended", () => {
        if (!this.stopped) {
          this.stop();
        }
      });

      // Use Region Capture API when available so the capture locks 100% to the 16:9 stage
      const CropTargetApi = (
        window as unknown as { CropTarget?: CropTargetStatic }
      ).CropTarget;
      if (CropTargetApi?.fromElement && typeof videoTrack.cropTo === "function") {
        try {
          const target = await CropTargetApi.fromElement(this.stageEl);
          await videoTrack.cropTo(target);
          this.croppedToElement = true;
        } catch {
          // User selected a window/monitor instead of current tab; fall back to rect crop
          this.croppedToElement = false;
        }
      }

      const video = document.createElement("video");
      video.srcObject = stream;
      video.muted = true;
      video.playsInline = true;
      await video.play();

      // Wait until real video frame dimensions are ready
      if (video.videoWidth === 0) {
        await new Promise<void>((resolve) => {
          const onReady = () => {
            video.removeEventListener("loadedmetadata", onReady);
            resolve();
          };
          video.addEventListener("loadedmetadata", onReady);
        });
      }

      this.videoEl = video;

      const canvas = document.createElement("canvas");
      canvas.width = this.outW;
      canvas.height = this.outH;
      const ctx = canvas.getContext("2d", { alpha: false });
      if (!ctx) {
        this.cleanup();
        this.onError?.("Unable to initialize 2D canvas compositor.");
        return false;
      }
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      this.canvasEl = canvas;
      this.ctx = ctx;

      this.mimeInfo = pickSupportedMimeType();
      const canvasStream = canvas.captureStream(60);

      this.chunks = [];
      const recorder = new MediaRecorder(canvasStream, {
        mimeType: this.mimeInfo.mimeType,
        videoBitsPerSecond: 12_000_000,
      });

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          this.chunks.push(event.data);
        }
      };

      recorder.onstop = () => {
        const elapsed = Math.min(
          this.durationMs,
          Math.max(100, performance.now() - this.startedAt)
        );
        const blob = new Blob(this.chunks, { type: this.mimeInfo.mimeType });
        const url = URL.createObjectURL(blob);
        this.cleanup();
        this.onComplete?.({
          blob,
          url,
          mimeType: this.mimeInfo.mimeType,
          extension: this.mimeInfo.extension,
          durationMs: elapsed,
          width: this.outW,
          height: this.outH,
        });
      };

      this.mediaRecorder = recorder;
      this.attachPointerListeners();

      const now = performance.now();
      this.startedAt = now;
      this.lastFrameAt = now;
      this.stopped = false;

      recorder.start(100);
      this.renderFrame(now);
      return true;
    } catch (err) {
      this.cleanup();
      const name = err instanceof Error ? err.name : "";
      if (name === "NotAllowedError" || name === "AbortError") {
        // User dismissed the tab-picker quietly
        return false;
      }
      this.onError?.(
        err instanceof Error ? err.message : "Unable to start recording."
      );
      return false;
    }
  }

  stop() {
    if (this.stopped) return;
    this.stopped = true;

    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }

    this.detachPointerListeners();

    if (this.mediaRecorder && this.mediaRecorder.state !== "inactive") {
      try {
        this.mediaRecorder.stop();
      } catch {
        this.cleanup();
      }
    } else {
      this.cleanup();
    }
  }

  private updatePointerFromEvent(clientX: number, clientY: number) {
    const rect = this.stageEl.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    this.pointerX = clamp((clientX - rect.left) / rect.width, 0, 1);
    this.pointerY = clamp((clientY - rect.top) / rect.height, 0, 1);
    this.pointerInside =
      clientX >= rect.left &&
      clientX <= rect.right &&
      clientY >= rect.top &&
      clientY <= rect.bottom;
  }

  private handlePointerMove = (e: PointerEvent) => {
    this.updatePointerFromEvent(e.clientX, e.clientY);
    if (this.pointerDown) {
      this.lastActionAt = performance.now();
    }
  };

  private handlePointerDown = (e: PointerEvent) => {
    this.updatePointerFromEvent(e.clientX, e.clientY);
    if (!this.pointerInside) return;
    const now = performance.now();
    this.pointerDown = true;
    this.lastActionAt = now;
    this.ripples.push({ nx: this.pointerX, ny: this.pointerY, startedAt: now });
  };

  private handlePointerUp = () => {
    if (this.pointerDown) {
      this.pointerDown = false;
      this.lastActionAt = performance.now();
    }
  };

  private handleStageInput = () => {
    this.lastActionAt = performance.now();
  };

  private attachPointerListeners() {
    window.addEventListener("pointermove", this.handlePointerMove, {
      passive: true,
    });
    window.addEventListener("pointerdown", this.handlePointerDown, {
      passive: true,
    });
    window.addEventListener("pointerup", this.handlePointerUp, {
      passive: true,
    });
    window.addEventListener("pointercancel", this.handlePointerUp, {
      passive: true,
    });
    this.stageEl.addEventListener("input", this.handleStageInput, {
      passive: true,
    });
  }

  private detachPointerListeners() {
    window.removeEventListener("pointermove", this.handlePointerMove);
    window.removeEventListener("pointerdown", this.handlePointerDown);
    window.removeEventListener("pointerup", this.handlePointerUp);
    window.removeEventListener("pointercancel", this.handlePointerUp);
    this.stageEl.removeEventListener("input", this.handleStageInput);
  }

  private computeTargetCamera(now: number, elapsedMs: number): {
    targetZoom: number;
    targetX: number;
    targetY: number;
  } {
    if (this.maxZoom <= 1.01) {
      return { targetZoom: 1, targetX: 0.5, targetY: 0.5 };
    }

    const timeLeft = this.durationMs - elapsedMs;
    const inIntro = elapsedMs < 650;
    const inOutro = timeLeft < 1200;

    if (inOutro) {
      // Smooth establishing zoom-out at the end for a clean X loop
      return { targetZoom: 1, targetX: 0.5, targetY: 0.5 };
    }

    const sinceAction = now - this.lastActionAt;
    const activeInteraction =
      this.pointerDown || (this.lastActionAt > 0 && sinceAction < 1150);

    if (activeInteraction) {
      return {
        targetZoom: this.maxZoom,
        targetX: this.pointerX,
        targetY: this.pointerY,
      };
    }

    // Gentle subtle breathing zoom on hover after intro if user hasn't clicked yet
    if (!inIntro && this.pointerInside && this.lastActionAt > 0 && sinceAction < 1700) {
      return {
        targetZoom: 1 + (this.maxZoom - 1) * 0.32,
        targetX: this.pointerX,
        targetY: this.pointerY,
      };
    }

    return { targetZoom: 1, targetX: 0.5, targetY: 0.5 };
  }

  private renderFrame = (now: number) => {
    if (this.stopped || !this.videoEl || !this.ctx) return;

    const elapsedMs = now - this.startedAt;
    const dt = clamp((now - this.lastFrameAt) / 1000, 0.001, 0.05);
    this.lastFrameAt = now;

    // 1. Critically-damped spring for silky auto-zoom scale
    const { targetZoom, targetX, targetY } = this.computeTargetCamera(
      now,
      elapsedMs
    );

    const stiffness = targetZoom > this.camZoom ? 34 : 20;
    const damping = 2 * Math.sqrt(stiffness); // critical damping (bounce: 0)
    const accel =
      stiffness * (targetZoom - this.camZoom) - damping * this.camZoomVel;
    this.camZoomVel += accel * dt;
    this.camZoom = clamp(this.camZoom + this.camZoomVel * dt, 1, this.maxZoom + 0.15);

    // 2. Smooth inertial camera pan
    const panRate = this.pointerDown ? 8.5 : 5.5;
    const panAlpha = 1 - Math.exp(-panRate * dt);
    this.camX += (targetX - this.camX) * panAlpha;
    this.camY += (targetY - this.camY) * panAlpha;

    // 3. Determine source rectangle of the 16:9 stage inside the captured video
    const vw = this.videoEl.videoWidth;
    const vh = this.videoEl.videoHeight;

    let srcX = 0;
    let srcY = 0;
    let srcW = vw;
    let srcH = vh;

    if (!this.croppedToElement && window.innerWidth > 0 && window.innerHeight > 0) {
      const rect = this.stageEl.getBoundingClientRect();
      const scaleX = vw / window.innerWidth;
      const scaleY = vh / window.innerHeight;
      srcX = clamp(rect.left * scaleX, 0, vw - 1);
      srcY = clamp(rect.top * scaleY, 0, vh - 1);
      srcW = clamp(rect.width * scaleX, 1, vw - srcX);
      srcH = clamp(rect.height * scaleY, 1, vh - srcY);
    }

    // 4. Compute zoomed sub-crop clamped strictly inside stage bounds (zero black edges)
    const cropW = srcW / this.camZoom;
    const cropH = srcH / this.camZoom;
    const rawCropX = srcX + this.camX * srcW - cropW / 2;
    const rawCropY = srcY + this.camY * srcH - cropH / 2;
    const cropX = clamp(rawCropX, srcX, srcX + srcW - cropW);
    const cropY = clamp(rawCropY, srcY, srcY + srcH - cropH);

    // 5. Composite zoomed stage onto 1920×1080 output canvas
    this.ctx.drawImage(
      this.videoEl,
      cropX,
      cropY,
      cropW,
      cropH,
      0,
      0,
      this.outW,
      this.outH
    );

    // 6. Draw subtle click pulse rings projected accurately into zoomed output space
    if (this.ripples.length > 0) {
      this.ripples = this.ripples.filter((r) => now - r.startedAt < 420);
      for (const r of this.ripples) {
        const progress = clamp((now - r.startedAt) / 420, 0, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const videoPxX = srcX + r.nx * srcW;
        const videoPxY = srcY + r.ny * srcH;
        const outX = ((videoPxX - cropX) / cropW) * this.outW;
        const outY = ((videoPxY - cropY) / cropH) * this.outH;

        this.ctx.save();
        this.ctx.beginPath();
        this.ctx.arc(outX, outY, 10 + eased * 28, 0, Math.PI * 2);
        this.ctx.strokeStyle = `rgba(236, 72, 153, ${(1 - progress) * 0.55})`;
        this.ctx.lineWidth = 3;
        this.ctx.stroke();
        this.ctx.restore();
      }
    }

    this.onProgress?.({
      elapsedMs: Math.min(elapsedMs, this.durationMs),
      durationMs: this.durationMs,
      zoom: this.camZoom,
    });

    if (elapsedMs >= this.durationMs) {
      this.stop();
      return;
    }

    this.rafId = requestAnimationFrame(this.renderFrame);
  };

  private cleanup() {
    this.detachPointerListeners();
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.displayStream) {
      for (const track of this.displayStream.getTracks()) {
        track.stop();
      }
      this.displayStream = null;
    }
    if (this.videoEl) {
      this.videoEl.srcObject = null;
      this.videoEl = null;
    }
    this.canvasEl = null;
    this.ctx = null;
    this.mediaRecorder = null;
  }
}
