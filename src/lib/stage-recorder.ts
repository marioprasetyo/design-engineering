export interface RecorderOptions {
  /** Exact 16:9 DOM element to capture */
  stageEl: HTMLElement;
  /** Clip duration in milliseconds (default 10_000ms) */
  durationMs?: number;
  /** Output width in pixels (default 1920) */
  outputWidth?: number;
  /** Output height in pixels (default 1080) */
  outputHeight?: number;
  /** Fires on every frame tick during recording */
  onProgress?: (state: RecorderProgress) => void;
  /** Fires when recording finishes (auto at durationMs or manual stop) */
  onComplete?: (clip: RecordedClip) => void;
  /** Fires if capture fails */
  onError?: (message: string) => void;
}

export interface RecorderProgress {
  elapsedMs: number;
  durationMs: number;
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
 * Clean 60fps 16:9 Stage Recorder.
 * Captures the exact stage frame (Region Capture CropTarget or DPR viewport crop fallback)
 * at 1920x1080 and auto-stops cleanly at 10s.
 */
export class StageRecorder {
  private readonly stageEl: HTMLElement;
  private readonly durationMs: number;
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
  private stopped = false;
  private mimeInfo = pickSupportedMimeType();

  constructor(options: RecorderOptions) {
    this.stageEl = options.stageEl;
    this.durationMs = options.durationMs ?? 10_000;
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
        video: { frameRate: { ideal: 60, max: 60 } },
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

      videoTrack.addEventListener("ended", () => {
        if (!this.stopped) this.stop();
      });

      const CropTargetApi = (
        window as unknown as { CropTarget?: CropTargetStatic }
      ).CropTarget;
      if (CropTargetApi?.fromElement && typeof videoTrack.cropTo === "function") {
        try {
          const target = await CropTargetApi.fromElement(this.stageEl);
          await videoTrack.cropTo(target);
          this.croppedToElement = true;
        } catch {
          this.croppedToElement = false;
        }
      }

      const video = document.createElement("video");
      video.srcObject = stream;
      video.muted = true;
      video.playsInline = true;
      await video.play();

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
        this.onError?.("Unable to initialize 2D canvas.");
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
      this.startedAt = performance.now();
      this.stopped = false;

      recorder.start(100);
      this.renderFrame(this.startedAt);
      return true;
    } catch (err) {
      this.cleanup();
      const name = err instanceof Error ? err.name : "";
      if (name === "NotAllowedError" || name === "AbortError") {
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

  private renderFrame = (now: number) => {
    if (this.stopped || !this.videoEl || !this.ctx) return;

    const elapsedMs = now - this.startedAt;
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

    this.ctx.drawImage(
      this.videoEl,
      srcX,
      srcY,
      srcW,
      srcH,
      0,
      0,
      this.outW,
      this.outH
    );

    this.onProgress?.({
      elapsedMs: Math.min(elapsedMs, this.durationMs),
      durationMs: this.durationMs,
    });

    if (elapsedMs >= this.durationMs) {
      this.stop();
      return;
    }

    this.rafId = requestAnimationFrame(this.renderFrame);
  };

  private cleanup() {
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
