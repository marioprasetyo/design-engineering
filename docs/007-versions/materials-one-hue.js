// Eight materials for a ground, a layer or a chart, drawn with WebGL in the colors of the product.
// Copy what you use and leave the rest out. No libraries.
//
//   const stop = material(canvas, { look: "dusk" })                                a ground
//   const stop = material(canvas, { look: "dust", shape: "wave", values, at: 2 })  a chart
//
// Looks: dusk, glow, grain, dust, dots, squares, liquid, bands.
// Shapes: ground (strongest in the far corner), bars, wave.
// The CSS of the canvas gives the colors: --ground, --mark, --accent, --soft, and its size.
// It gives back null without WebGL, so keep a plain ground or plain bars behind it.

const COMMON = `
precision highp float;
uniform vec2 size;       // in CSS pixels
uniform float px;        // screen pixels in one CSS pixel
uniform float time, dark, shape, count, at;
uniform float values[32];
uniform vec3 ground, mark, accent, soft, lch;

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float b2(vec2 a) { a = floor(a); return fract(a.x / 2. + a.y * a.y * .75); }
float b4(vec2 a) { return b2(.5 * a) * .25 + b2(a); }
float bayer(vec2 a) { return b4(.5 * a) * .25 + b2(a) + .008; }

vec3 oklch(float l, float c, float h) {
  h = radians(h); float a = c * cos(h), b = c * sin(h);
  vec3 m = vec3(l + .3963377774 * a + .2158037573 * b, l - .1055613458 * a - .0638541728 * b, l - .0894841775 * a - 1.291485548 * b);
  m *= m * m;
  vec3 rgb = clamp(vec3(dot(m, vec3(4.0767416621, -3.3077115913, .2309699292)), dot(m, vec3(-1.2684380046, 2.6097574011, -.3413193965)), dot(m, vec3(-.0041960863, -.7034186147, 1.707614701))), 0., 1.);
  return mix(rgb * 12.92, 1.055 * pow(rgb, vec3(1. / 2.4)) - .055, step(.0031308, rgb));
}
// The accent from its pale step (0) over itself (.5) to its deep step (1)
vec3 ramp(float t) {
  t = clamp(t, 0., 1.);
  float a = min(t * 2., 1.), b = max(t * 2. - 1., 0.);
  return oklch(mix(mix(.92, lch.x, a), mix(.46, .30, dark), b), mix(mix(lch.y * .3, lch.y, a), lch.y * .62, b), lch.z + 12. * (1. - a) + (lch.z > 110. && lch.z < 180. ? 4. : -16.) * b); // green would turn olive
}
vec3 plain(float t) { return mix(mark, ground, clamp(t, 0., 1.) * .7); }

// The amounts: a wave through all of them, never above the two it lies between
float value(float k) { float v = 0.; for (int i = 0; i < 32; i++) if (abs(float(i) - k) < .5) v = values[i]; return v; }
// From one amount to the next. The last bar ends at the right edge
float gap() { return shape > 1.5 ? 0. : min(8., size.x / count * .12); }
float pitch() { return (size.x + gap()) / count; }
float crest(float x) {
  float u = clamp(x / pitch() - .5, 0., count - 1.), f = fract(u);
  return mix(value(floor(u)), value(min(floor(u) + 1., count - 1.)), f * f * (3. - 2. * f));
}

struct Spot {
  vec2 p;      // where, in CSS pixels
  float d;     // 0 at the top of the shape, 1 at its foot
  float lit;   // 1 at the chosen amount
  float v;     // how much of the material there is
};
float cell;    // the size of a cell, in whole screen pixels
vec2 edge;     // the far corner, where the cells are counted from
vec4 look(Spot s);

void main() {
  vec2 p = vec2(gl_FragCoord.x, size.y * px - gl_FragCoord.y) / px;
  cell = CELL > 0. ? max(1., floor(CELL * px + .5)) / px : 0.;
  // Cells are counted from the foot and the right, and inside each bar, so none is cut
  float k = min(floor(p.x / pitch()), count - 1.), across = pitch();
  edge = cell > 0. ? ceil(size / cell) * cell : size;
  p += edge - size;
  if (cell > 0. && shape > .5 && shape < 1.5) {
    across = max(1., floor((pitch() - gap()) / cell + .2)) * cell;
    p.x = k * across + p.x - (edge.x - size.x) - k * pitch();
  }
  vec2 q = cell > 0. ? (floor(p / cell) + .5) * cell : p;
  Spot s; s.p = p;
  float inside = 1.;
  if (shape < .5) {
    vec2 a = q / edge;
    s.d = 1. - a.y; s.lit = 1.;
    s.v = smoothstep(.8, 1.55, a.x * .75 + a.y * .8 + (noise(a * 1.5 + time) - .5) * .1); // one soft slope, never ridges
  } else {
    float x = q.x - (edge.x - size.x);
    float tall = (shape < 1.5 ? value(k) : crest(x)) * size.y, y = q.y - edge.y + tall;
    s.d = clamp(y / max(tall, 1.), 0., 1.);
    float off = (x / pitch() - .5 - at) / 1.1;
    s.lit = shape < 1.5 ? step(abs(k - at), .1) : exp(-off * off);
    if (at < 0.) s.lit = 1.;
    s.v = 1. - s.d * .9 + (noise(q * .02 + time) - .5) * .4 * s.d;
    inside = cell > 0. ? step(0., y) : smoothstep(-.5, .5, y * px);
    if (shape < 1.5) inside *= cell > 0. ? step(p.x, (k + 1.) * across) : step(p.x - k * pitch(), pitch() - gap());
  }
  vec4 c = look(s);
  gl_FragColor = vec4(c.rgb, clamp(c.a, 0., 1.) * inside);
}
`;

// Each look: the size of its cells (0 for smooth) and its paint
const LOOKS = {
  // A soft light. Dark orange, yellow and green turn brown, so the hue moves on its way into the dark
  dusk: [0, `vec4 look(Spot s) {
    float e = shape < .5 ? s.v : 1. - s.d * .9;
    float turn = lch.z > 25. && lch.z < 110. ? -60. * smoothstep(25., 60., lch.z) : lch.z < 180. && lch.z > 25. ? 26. : -38.;
    vec3 far = oklch(mix(.94, .26, dark), mix(.025, .08, dark), lch.z + turn * (lch.z > 110. && lch.z < 180. ? 1.3 : 1.8));
    vec3 mid = oklch(mix(.88, .44, dark), mix(.075, .155, dark), lch.z + turn);
    vec3 near = oklch(mix(.84, lch.x, dark), mix(.12, lch.y, dark), lch.z);
    vec3 hot = mix(mix(far, mid, smoothstep(.1, .6, e)), near, smoothstep(.6, 1., e));
    return vec4(mix(plain(s.d), hot, s.lit) + (hash(s.p * px) - .5) * .02, shape < .5 ? smoothstep(0., .35, e) : smoothstep(1.02, .5, s.d));
  }`],
  // One lamp
  glow: [0, `vec4 look(Spot s) {
    float r = shape < .5 ? 1. - s.v : s.d * .8 + .1;
    vec3 hot = ramp(r * .7 + .1 + (noise(s.p * .012 + time) - .5) * .15);
    return vec4(mix(plain(s.d * .6), hot, s.lit) + (hash(s.p * px) - .5) * .05, shape < .5 ? s.v : 1.);
  }`],
  // A gradient that breaks up into grain
  grain: [1.5, `vec4 look(Spot s) {
    vec3 hot = ramp(mix(.5, mix(.2, .85, dark), shape < .5 ? 1. - s.v : s.d)); // the accent where it is thick
    return vec4(mix(plain(s.d * .5), hot, s.lit), step(hash(floor(s.p / cell)) + .01, shape < .5 ? s.v : 1.3 - s.d * 1.2));
  }`],
  // Fine points in two flat colors
  dust: [1.5, `vec4 look(Spot s) {
    vec2 c = floor(s.p / cell); float fold = .5 + .5 * sin(6.28 * (noise(s.p * .012 + time) * 2. + s.p.x * .002));
    vec3 color = shape < .5 ? mark : mix(mark, accent, step(hash(c + 31.) + .03, s.lit * 1.2));
    return vec4(color, step(hash(c) + .02, shape < .5 ? s.v * fold : s.v));
  }`],
  // Points on a grid
  dots: [5, `vec4 look(Spot s) {
    vec2 c = s.p / cell, f = fract(c); float n = bayer(c);
    vec3 color = shape < .5 ? mark : mix(mark, accent, step(bayer(c + vec2(4., 2.)) + .03, s.lit * 1.2));
    return vec4(color, step(n, shape < .5 ? s.v * .9 : s.v * 1.1) * step(max(f.x, f.y), .72));
  }`],
  // Squares that fade and come back, each in its own time. A ground stays low in the corner
  squares: [8, `vec4 look(Spot s) {
    vec2 c = floor(s.p / cell), f = fract(s.p / cell);
    vec2 away = edge - (c + .5) * cell;
    float slope = 1. - away.x / min(size.x * .7, 280.) - away.y / min(size.y * .4, 130.);
    float bright = shape < .5 ? .1 + slope * .75 : 1.25 - .8 * s.d;
    float now = bright - .5 - .5 * sin(6.2831853 * (time * 6. / (2.5 + 3.5 * hash(c + 3.)) + hash(c + 17.)));
    vec3 color = mix(soft, accent, smoothstep(-.2, .2, now));
    float there = shape < .5 ? step(hash(c + 41.) + .02, slope * 2.4) * smoothstep(-.9, -.5, now) : 1.;
    return vec4(shape < .5 ? color : mix(mark, color, step(.5, s.lit)), there * step(max(f.x, f.y), .7));
  }`],
  // Polished folds
  liquid: [0, `vec4 look(Spot s) {
    vec2 q = s.p * .009, w = vec2(noise(q * 1.3 + time), noise(q * 1.3 - time + 4.));
    vec3 band = pow(clamp(.5 + .5 * cos(6.2831 * (noise(q * vec2(1., 1.4) + w * 2.2) * 6. + vec3(-.05, 0., .05))), 0., 1.), vec3(1.5));
    float m = dot(band, vec3(.333));
    vec3 cold = mix(mix(mark, vec3(0.), .25), mix(mark, vec3(1.), .7), band);
    return vec4(mix(shape < .5 ? cold : mix(ground, cold, .8), ramp(.9 - m * .8) + (band - m) * .2, shape < .5 ? 0. : s.lit), shape < .5 ? s.v : smoothstep(1., .6, s.d));
  }`],
  // Flat steps of one color, for print-like calm
  bands: [0, `vec4 look(Spot s) {
    float e = shape < .5 ? s.v : 1. - s.d, k = floor(e * 5. + .5) / 5.;
    return vec4(mix(mix(ground, mark, .25 + .6 * k), dark > .5 ? ramp(1. - .5 * k) : ramp(.5 * k), s.lit), shape < .5 ? step(.1, e) : 1.);
  }`],
};

// Any CSS color, as red, green and blue from 0 to 1
const dot = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
function toRgb(color) {
  dot.fillStyle = "#000";
  dot.fillStyle = color;
  dot.fillRect(0, 0, 1, 1);
  return [...dot.getImageData(0, 0, 1, 1).data.slice(0, 3)].map((v) => v / 255);
}

function toOklch(color) {
  const [r, g, b] = toRgb(color).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const [A, B] = [1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, Math.hypot(A, B), ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360];
}

/**
 * values: amounts from 0 to 1, at most 32. at: the chosen one, or -1 when all of them have the accent. flow: seconds it moves after it
 * came, 0 for a still picture. Give Infinity only to something small, with a way to stop it.
 */
export function material(canvas, { look = "dusk", shape = "ground", values = [1], at = 0, flow = 4 } = {}) {
  const gl = canvas.getContext("webgl", { premultipliedAlpha: false, antialias: false, preserveDrawingBuffer: true });
  if (!gl || !LOOKS[look]) return null;
  if (values.length > 32) throw new RangeError("materials.js draws up to 32 values");
  const [cell, paint] = LOOKS[look];
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, "attribute vec2 p; void main() { gl_Position = vec4(p, 0, 1); }"],
    [gl.FRAGMENT_SHADER, COMMON.replaceAll("CELL", cell.toFixed(1)) + paint],
  ]) {
    const shader = gl.createShader(type);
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
  const u = (name) => gl.getUniformLocation(program, name);

  let time = 1, last = 0, left = 0, frame = 0;
  const draw = () => {
    const css = getComputedStyle(canvas);
    const px = Math.min(devicePixelRatio || 1, 2);
    const [w, h] = [canvas.clientWidth, canvas.clientHeight];
    if (!w || !h) return;
    const [W, H] = [Math.round(w * px), Math.round(h * px)];
    if (canvas.width !== W || canvas.height !== H) [canvas.width, canvas.height] = [W, H];
    gl.viewport(0, 0, W, H);
    for (const name of ["ground", "mark", "accent", "soft"]) {
      gl.uniform3fv(u(name), toRgb(css.getPropertyValue(`--${name}`).trim()));
    }
    gl.uniform3fv(u("lch"), toOklch(css.getPropertyValue("--accent").trim()));
    gl.uniform1f(u("dark"), toOklch(css.getPropertyValue("--ground").trim())[0] < 0.5 ? 1 : 0);
    gl.uniform2f(u("size"), W / px, H / px);
    gl.uniform1f(u("px"), px);
    gl.uniform1f(u("time"), time);
    gl.uniform1f(u("shape"), ["ground", "bars", "wave"].indexOf(shape));
    gl.uniform1f(u("count"), values.length);
    gl.uniform1f(u("at"), at);
    gl.uniform1fv(u("values"), Float32Array.from({ length: 32 }, (_, i) => values[i] ?? 0));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const step = (now) => {
    const passed = Math.min((now - last) / 1000, 0.05);
    last = now;
    left -= passed;
    time += passed * 0.16 * Math.min(1, Math.max(0, left)); // slows down before it rests
    draw();
    frame = left > 0 ? requestAnimationFrame(step) : 0;
  };
  draw();
  if (flow && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    left = flow;
    last = performance.now();
    frame = requestAnimationFrame(step);
  }
  const size = new ResizeObserver(draw);
  size.observe(canvas);
  const scheme = matchMedia("(prefers-color-scheme: dark)");
  scheme.addEventListener("change", draw);
  const theme = new MutationObserver(draw);
  theme.observe(document.documentElement, { attributeFilter: ["class", "data-theme"] });
  return () => {
    cancelAnimationFrame(frame);
    size.disconnect();
    theme.disconnect();
    scheme.removeEventListener("change", draw);
  };
}
