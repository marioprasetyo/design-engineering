"use client";

import { useLayoutEffect, useRef } from "react";
import { INK } from "./pixels";
import { useRun } from "./run";

const VERTEX = "attribute vec2 p; void main() { gl_Position = vec4(p, 0, 1); }";

/** Everything is in screen pixels, measured from the top left. */
const FRAGMENT = /* glsl */ `
precision highp float;
uniform vec2 size;    // of the canvas
uniform vec2 pitch;   // from one square to the next
uniform vec2 origin;  // where one of the squares starts
uniform float square;
uniform float unit;   // one design unit
uniform vec2 card;    // the top left corner of the first card
uniform float time;   // in seconds
uniform vec3 items, accent, soft;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y);
  vec2 cell = floor((p - origin + .5) / pitch);
  vec2 from = floor(cell * pitch + origin + .5), inside = p - from;
  vec2 mid = from + square * .5;

  // A low slope that rises from the foot of the screen to the far corner
  vec2 away = (size - mid) / unit;
  float light = 1. - away.x / 250. - away.y / 118. + (noise(mid / unit * .05) - .5) * .18;
  light *= step(card.x, from.x) * step(card.y, from.y);

  // Each square fades and comes back in its own time
  float turn = time / (2.5 + 3.5 * hash(cell + 3.)) + hash(cell + 17.);
  float now = .1 + light * .75 - .5 - .5 * sin(turn * 6.2831853);
  float there = step(hash(cell + 41.) + .02, light * 2.4) * smoothstep(-.9, -.5, now);
  vec3 color = mix(items, mix(soft, accent, smoothstep(-.2, .2, now)), there);
  bool on = max(inside.x, inside.y) < square && min(inside.x, inside.y) > 0.;
  gl_FragColor = vec4(on ? color : items, 1.);
}
`;

type Brush = NonNullable<ReturnType<typeof createBrush>>;

/** One canvas for the whole visit, because making it takes longer than a frame. */
let kept: Brush | null = null;

function createBrush() {
  const canvas = document.createElement("canvas");
  // The motion copies the picture, so it has to stay there after it is shown
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false, preserveDrawingBuffer: true });
  const program = gl?.createProgram();
  if (!gl || !program) return null;
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, "p");
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
  const places = new Map<string, WebGLUniformLocation | null>();
  const set = (name: string, ...value: number[]) => {
    if (!places.has(name)) places.set(name, gl.getUniformLocation(program, name));
    const place = places.get(name) ?? null;
    if (value.length === 1) gl.uniform1f(place, value[0]);
    else if (value.length === 2) gl.uniform2fv(place, value);
    else gl.uniform3fv(place, value);
  };
  // Some drivers finish the work only at the first picture
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  return { canvas, gl, set };
}

function brushOf() {
  if (!kept || kept.gl.isContextLost()) kept = createBrush();
  return kept;
}

/** Makes the shader while nothing else is going on, so it is there when the last step comes. */
export function warmUp() {
  if ("requestIdleCallback" in window) {
    const idle = window.requestIdleCallback(brushOf);
    return () => window.cancelIdleCallback(idle);
  }
  const timer = globalThis.setTimeout(brushOf, 300);
  return () => globalThis.clearTimeout(timer);
}

/**
 * The ground of the items: the squares of the chart, a few of them, rising low toward the far corner.
 * Each fades and comes back in its own time. One whole row fits between two cards. It comes after the chart
 * in the screen, because it takes the size of its squares from there. Without WebGL the
 * plain ground below it shows. In its CSS, font-size is one design unit, and the colors
 * are --items, --accent and --accent-soft.
 */
export function Ground({ className, calm, timeScale }: { className: string; calm: boolean; timeScale: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const paint = useRef<(() => void) | null>(null);
  const time = useRun(ref, paint, { calm, timeScale });

  useLayoutEffect(() => {
    const box = ref.current;
    const screen = box?.parentElement;
    const brush = brushOf();
    if (!box || !screen || !brush) return;
    const { canvas, gl, set } = brush;
    box.append(canvas);

    const draw = () => {
      set("time", time.current);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const measure = () => {
      const css = getComputedStyle(box);
      const dpr = window.devicePixelRatio || 1;
      const all = box.getBoundingClientRect();
      const [width, height] = [Math.round(all.width * dpr), Math.round(all.height * dpr)];
      const [a, b] = [...screen.querySelectorAll("li")].map((card) => card.getBoundingClientRect());
      const plot = screen.querySelector<HTMLElement>("[data-squares]")?.parentElement;
      const chart = parseFloat(plot?.style.getPropertyValue("--step") ?? "");
      if (!width || !height || !a || !b || !chart) return;
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        canvas.style.width = `${width / dpr}px`;
        canvas.style.height = `${height / dpr}px`;
      }
      gl.viewport(0, 0, width, height);

      const square = Math.round(chart * INK * dpr);
      // Whole squares between the cards and the frame, and between one card and the next
      const fit = (room: number, about: number) => room / Math.max(1, Math.round(room / about));
      const beside = fit(all.right - a.right, chart);
      const pitch = [beside * dpr, fit(b.top - a.top, beside) * dpr];
      set("size", width, height);
      set("pitch", ...pitch);
      set(
        "origin",
        (a.right - all.left) * dpr + (pitch[0] - square) / 2,
        ((a.bottom + b.top) / 2 - all.top) * dpr - square / 2
      );
      set("square", square);
      set("unit", parseFloat(css.fontSize) * dpr);
      set("card", (a.left - all.left) * dpr, (a.top - all.top) * dpr);
      for (const [name, variable] of [["items", "--items"], ["accent", "--accent"], ["soft", "--accent-soft"]]) {
        const hex = css.getPropertyValue(variable).trim();
        set(name, ...[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255));
      }
      draw();
    };

    measure();
    paint.current = draw;
    const size = new ResizeObserver(measure);
    size.observe(box);
    const theme = new MutationObserver(measure);
    theme.observe(document.documentElement, { attributeFilter: ["class"] });
    return () => {
      size.disconnect();
      theme.disconnect();
      paint.current = null;
    };
  }, [time]);

  return <span ref={ref} className={className} data-part="ground" data-layer="art" aria-hidden="true" />;
}
