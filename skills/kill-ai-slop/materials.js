// One large shader for a panel, the top of a card or the bars of a chart, in the colors of the product. WebGL, no libraries.
//
//   const stop = material(canvas, { light: "silk", material: "ribbed" });                        a panel
//   const stop = material(canvas, { light: "glow", material: "halftone", part: [0, 3] });        the first of three cards
//   const stop = material(canvas, { material: "halftone", values: [0.2, 0.8, 0.5], at: 1 });     a chart
//
// light, the large shape of the color:
//   fade    from the top to the bottom, like a sky      silk    wide folds over the whole area
//   glow    from the top edge into the card             lamp    from the top right corner
//   streak  narrow rays from the top
// material, what it is drawn with:
//   smooth, ribbed (glass), lines (engraved), grain, halftone, dither, letters, contours, mosaic
//
// The colors come from the CSS of the canvas, two to six of them in the order of the light:
//   canvas { --shade-1: #02040f; --shade-2: #1d4fc4; --shade-3: #f5dfc8; --shade-4: #ff9a63; --quiet: #c9c9cc; }
// glow, lamp and streak end in the last color, so make that the color of the card.
// --quiet is only for the bars of a chart that are not chosen.
// It gives back null without WebGL, so give the element a background too.
// A browser keeps about 16 of these alive on one page. Use one to three, and call stop() on the ones that leave.
// In a chart, take smooth, ribbed, grain, halftone, dither or mosaic. Thin lines and letters make the amounts hard to read.

const LIGHTS = ["fade", "silk", "glow", "lamp", "streak"];
const MATERIALS = ["smooth", "ribbed", "lines", "grain", "halftone", "dither", "letters", "contours", "mosaic"];

const PAINT = `
precision highp float;
uniform vec2 size;              // in CSS pixels
uniform float px;               // screen pixels in one CSS pixel
uniform float time, light, material, count, at;
uniform vec2 part;              // which of how many neighbors, so one light runs through all of them
uniform float values[32];
uniform vec3 shade[6], quiet;
float chosen = 1.;              // 0 in a bar that is not chosen
float cover = 1.;               // the gaps in the bars of a chart are see-through

float hash(vec2 p) { vec3 q = fract(p.xyx * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float noise(vec2 p) {
  vec2 i = floor(p) + 40., f = fract(p); f = f * f * f * (f * (f * 6. - 15.) + 10.);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float b2(vec2 a) { a = floor(a); return fract(a.x / 2. + a.y * a.y * .75); }
float b4(vec2 a) { return b2(.5 * a) * .25 + b2(a); }
float bayer(vec2 a) { return b4(.5 * a) * .25 + b2(a); }

// The color at t, from the first (0) to the last (1). Mixed as light, so nothing turns gray on the way
vec3 color(float t) {
  t = clamp(t, 0., 1.) * 5.;
  if (chosen < .5) return quiet;
  vec3 c = pow(shade[0], vec3(2.2));
  for (int i = 0; i < 5; i++) c = mix(c, pow(shade[i + 1], vec3(2.2)), smoothstep(0., 1., clamp(t - float(i), 0., 1.)));
  return pow(c, vec3(1. / 2.2));
}
// The same, in six flat steps
vec3 flat_(float k) {
  if (chosen < .5) return quiet;
  k = clamp(k, 0., 5.); vec3 c = shade[0];
  for (int i = 1; i < 6; i++) if (k > float(i) - .5) c = shade[i];
  return c;
}

float value(float k) { float v = 0.; for (int i = 0; i < 32; i++) if (abs(float(i) - k) < .5) v = values[i]; return v; }

// The light: 0 at the first color, 1 at the last
float tone(vec2 p) {
  vec2 u = p / size;
  if (count > .5) return .12 + .76 * u.y + .05 * sin(u.x * 5. + time * 6.);
  float sway = time * 6.;
  if (light < .5) return u.y * 1.04 - .10 + .64 * (u.x - .5) * (u.x - .5) - .10 * sin(u.x * 2.6 + .3 + sway);
  if (light < 1.5) {
    vec2 q = (u - .5) * vec2(1.5, 2.3); float j = 1., t = 5.1 + time;
    for (int i = 0; i < 4; i++) { q += vec2(.62, .5) / j * sin(q.yx * j * vec2(1.25, 1.05) + vec2(t, t * 1.3) + j); j += 1.; }
    return .5 + .5 * sin(q.x * 1.35 + q.y * .8);
  }
  float x = (part.x + u.x) / part.y;
  if (light < 2.5) {
    float deep = .60 + .34 * sin(x * 6.6 + .5 + sway) + .10 * sin(x * 13. - sway);
    return smoothstep(-.25, 1.12, u.y / max(deep, .12) * mix(1., .9, u.y));
  }
  if (light < 3.5) {
    vec2 a = (u - vec2(.96, -.10)) * vec2(1.02, 1.62);
    return smoothstep(.02, 1.02, length(a) + .10 * sin(atan(a.y, a.x) * 2. + .6 + sway));
  }
  float v = 0.;
  for (int i = 0; i < 4; i++) {
    float k = float(i), y = -.10 + .15 * k + (.62 - .12 * k) * pow(abs(x * 1.15 - .30 - .16 * k), 1.35) + .05 * sin(x * 7. + k * 2. + sway), d = u.y - y;
    v += (d > 0. ? exp(-d * (7. + k * 3.)) : exp(d * 60.)) * (.95 - .17 * k);
  }
  return 1. - clamp(v * smoothstep(1., .45, u.y), 0., 1.);
}

// Seven signs, from nothing to a full #
float letter(float k, vec2 f) {
  vec2 g = floor(f * vec2(6., 8.)) - vec2(0., 1.), c = abs(g - vec2(2., 3.));
  if (g.x > 4. || g.y < 0. || g.y > 6. || k < 1.) return 0.;
  if (k < 2.) return step(c.x + c.y, .5);
  if (k < 3.) return step(c.y, .5) * step(c.x, 1.5);
  if (k < 4.) return max(step(c.x, .5) * step(c.y, 2.5), step(c.y, .5) * step(c.x, 2.5));
  if (k < 5.) return step(abs(c.y - 1.), .5) * step(c.x, 2.5);
  if (k < 6.) return step(1.5, c.x) * step(c.y, 2.5) + step(2.5, c.y) * step(c.x, 1.5);
  return max(step(abs(c.x - 1.), .5), step(abs(c.y - 1.), .5));
}

vec3 draw(vec2 p) {
  float fades = count > .5 ? 0. : step(1.5, light);     // glow, lamp and streak end in the card
  bool chart = count > .5;
  vec3 end = shade[5], deep = shade[0];
  float fine = (hash(floor(p * px) + 1.) - .5) * .03;   // keeps large soft areas from showing steps
  if (material < .5) return color(tone(p)) + fine * (light > .5 && light < 1.5 ? 3.6 : 1.);
  if (material < 1.5) {                                  // ribbed glass: each rib bends the light
    float w = size.x / max(1., floor(size.x / 22. + .5)), x = fract(p.x / w), e = x - .5, soft = light < .5 ? .45 : 1.;
    float t = tone(vec2(clamp(p.x + (e * 7. + e * e * e * 26.) * w * soft, 0., size.x), p.y + e * w * 2.4 * soft));
    if (light < .5) t *= mix(.84, 1., smoothstep(.5, .9, p.y / size.y));
    vec3 c = color(t);
    return c + .16 * soft * pow(1. - x, 7.) - .20 * pow(x, 6.) * (.3 + dot(c, vec3(.3, .59, .11))) + fine;
  }
  if (material < 2.5) {                                  // engraved lines, thicker where the light is
    float w = (noise(vec2(p.x / size.x * 3.2, p.y / size.y * 2. + time)) - .5) * 60. + sin(p.x / size.x * 5. + p.y / size.y * 3.) * 16.;
    float y = p.y + w, t = tone(vec2(p.x, (floor(y / 8.) + .5) * 8. - w));
    float thick = mix(.5, 3.4, smoothstep(0., 1., abs(t - .5) * 1.1 + .18 * noise(p * .01) + .1));
    vec3 c = color(t);
    float ink = smoothstep(thick + .5 / px, thick - .5 / px, abs(fract(y / 8.) - .5) * 8.);
    if (chart) { cover = ink; return c; }
    return mix(mix(c * .22, end, fades), c, ink);
  }
  if (material < 3.5) {                                  // grain
    vec2 i = floor(p / 1.5);
    return flat_(floor(tone((i + .5) * 1.5) * 5. + hash(i + 3.)));
  }
  if (material < 4.5) {                                  // halftone
    vec2 i = floor(p / 10.), f = abs(fract(p / 10.) - .5);
    float t = tone((i + .5) * 10.), full = fades > .5 ? 1. - smoothstep(0., 1., t) : .5 + .5 * cos(t * 6.283);
    if (chart) { cover = step(max(f.x, f.y), .42); return color(t); }
    return mix(fades > .5 ? end : deep * .6, color(t), step(max(f.x, f.y), mix(.03, .46, full)));
  }
  if (material < 5.5) {                                  // dither
    vec2 i = floor(p / 3.);
    return flat_(floor(clamp(tone((i + .5) * 3.), 0., 1.) * 5. + bayer(i) + .01));
  }
  if (material < 6.5) {                                  // letters
    vec2 cell = vec2(9., 13.), i = floor(p / cell);
    float t = tone((i + .5) * cell), full = fades > .5 ? (light < 2.5 ? 1.05 : .95) * (1. - t) : .5 - .5 * cos(t * 9.4 + .6);
    if (chart) full = 1. - .5 * t;
    vec3 c = color(t), ink = dot(end, vec3(.3, .59, .11)) > .5 && fades > .5 ? c * mix(vec3(1.), vec3(.52, .62, .92), 1. - t) : mix(c, vec3(1.), .12);
    float k = floor(clamp(full + (hash(i) - .5) * .16, 0., .999) * 7.);
    float sign = letter(k, fract(p / cell));
    if (chart) { cover = sign; return c; }
    return mix(fades > .5 ? end : c * .20, ink, sign);
  }
  if (material < 7.5) {                                  // contours, like a map
    float t = tone(p), e = .75;
    vec2 slope = vec2(tone(p + vec2(e, 0)) - tone(p - vec2(e, 0)), tone(p + vec2(0, e)) - tone(p - vec2(0, e))) / (2. * e) * 22.;
    vec3 c = color(t);
    float line = smoothstep(1.35, .55, abs(fract(t * 22.) - .5) / max(length(slope), .004));
    if (chart) { cover = line; return c; }
    return mix(fades > .5 ? end : mix(deep * .55, c, .16), c, line);
  }
  float s = count > .5 ? 10. : size.x / max(1., floor(size.x / 30. + .5)); // mosaic
  vec2 i = floor(p / s);
  return color(tone((i + .5) * s) + (hash(i + 9.) - .5) * .13);
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, size.y * px - gl_FragCoord.y) / px;
  float seen = 1.;
  if (count > .5) {
    // Bars are counted from the foot, in whole cells, so every bar has a flat top and nothing is cut
    float cell = material > 3.5 && material < 4.5 ? 10. : material > 4.5 && material < 5.5 ? 3. : material > 7.5 ? 10. : 1.;
    float gap = min(8., size.x / count * .12), pitch = (size.x + gap) / count, k = min(floor(p.x / pitch), count - 1.);
    float wide = max(1., floor((pitch - gap) / cell)) * cell, x = p.x - k * pitch, up = size.y - p.y;
    float tall = floor(value(k) * size.y / cell + .5) * cell;
    chosen = at < 0. ? 1. : step(abs(k - at), .1);
    seen = step(x, wide) * step(up, tall);
    p = vec2(x, tall - up);
  }
  vec3 c = draw(p);
  gl_FragColor = vec4(c, seen * cover);
}
`;

// Any CSS color, as red, green and blue from 0 to 1
const dot = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
function toRgb(color) {
  dot.fillStyle = "#000";
  dot.fillStyle = color;
  dot.fillRect(0, 0, 1, 1);
  return [...dot.getImageData(0, 0, 1, 1).data.slice(0, 3)].map((v) => v / 255);
}

/**
 * part: [which, of how many] when neighbors share one light. values: up to 32 amounts from 0 to 1, for a chart.
 * at: the chosen bar, or -1 when all of them have the colors. flow: seconds it drifts after it came, 0 for a still picture.
 * Call stop() when the canvas leaves the page. Call stop.again() to let it drift once more, for example after a choice.
 */
export function material(canvas, { light = "fade", material = "smooth", part = [0, 1], values = [], at = -1, flow = 4 } = {}) {
  if (!LIGHTS.includes(light)) throw new RangeError(`light is one of ${LIGHTS.join(", ")}`);
  if (!MATERIALS.includes(material)) throw new RangeError(`material is one of ${MATERIALS.join(", ")}`);
  if (values.length > 32) throw new RangeError("a chart has up to 32 bars");
  const gl = canvas.getContext("webgl", { premultipliedAlpha: false, antialias: false, preserveDrawingBuffer: true });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, "attribute vec2 p; void main() { gl_Position = vec4(p, 0, 1); }"], [gl.FRAGMENT_SHADER, PAINT]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(shader));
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

  let time = 0, last = 0, left = 0, frame = 0;
  const draw = () => {
    const css = getComputedStyle(canvas), px = Math.min(devicePixelRatio || 1, 2);
    const [w, h] = [canvas.clientWidth, canvas.clientHeight];
    if (!w || !h) return;
    const [W, H] = [Math.round(w * px), Math.round(h * px)];
    if (canvas.width !== W || canvas.height !== H) [canvas.width, canvas.height] = [W, H];
    gl.viewport(0, 0, W, H);
    const read = (name) => css.getPropertyValue(name).trim();
    const shades = [1, 2, 3, 4, 5, 6].map((i) => read(`--shade-${i}`)).filter(Boolean).map(toRgb);
    if (!shades.length) shades.push(toRgb(css.color));
    // Fewer than six colors are spread over the whole light
    const six = Array.from({ length: 6 }, (_, i) => {
      const k = (i / 5) * (shades.length - 1), a = shades[Math.floor(k)], b = shades[Math.ceil(k)];
      return a.map((v, j) => v + (b[j] - v) * (k % 1));
    });
    gl.uniform3fv(u("shade"), six.flat());
    gl.uniform3fv(u("quiet"), toRgb(read("--quiet") || "#a9a9ad"));
    gl.uniform2f(u("size"), W / px, H / px);
    gl.uniform1f(u("px"), px);
    gl.uniform1f(u("time"), time);
    gl.uniform1f(u("light"), LIGHTS.indexOf(light));
    gl.uniform1f(u("material"), MATERIALS.indexOf(material));
    gl.uniform2f(u("part"), ...part);
    gl.uniform1f(u("count"), values.length);
    gl.uniform1f(u("at"), at);
    gl.uniform1fv(u("values"), Float32Array.from({ length: 32 }, (_, i) => Math.min(1, Math.max(0, values[i] ?? 0))));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const step = (now) => {
    const passed = Math.min((now - last) / 1000, 0.05);
    last = now;
    left -= passed;
    time += passed * 0.04 * Math.min(1, Math.max(0, left)); // slows down before it rests
    draw();
    frame = left > 0 ? requestAnimationFrame(step) : 0;
  };
  const again = () => {
    if (!flow || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    left = flow;
    if (!frame) { last = performance.now(); frame = requestAnimationFrame(step); }
  };
  draw();
  again();
  const size = new ResizeObserver(draw);
  size.observe(canvas);
  const scheme = matchMedia("(prefers-color-scheme: dark)");
  scheme.addEventListener("change", draw);
  const theme = new MutationObserver(draw);
  theme.observe(document.documentElement, { attributeFilter: ["class", "data-theme"] });
  const stop = () => {
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    cancelAnimationFrame(frame);
    size.disconnect();
    theme.disconnect();
    scheme.removeEventListener("change", draw);
  };
  stop.again = again;
  return stop;
}
