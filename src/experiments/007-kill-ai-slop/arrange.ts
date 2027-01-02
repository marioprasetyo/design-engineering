/**
 * Moves every part of a screen from its old place to its new one.
 *
 * The next screen is laid out first. Then copies of all parts travel over it, from where
 * they are to where they belong, and the real screen shows again when they arrive. A box
 * moves apart from its words, so it can change size without stretching them. A new step
 * can start at any time: the copies go on from where they are.
 *
 * A part has data-part with its name, and data-layer with one of these, from back to front.
 * With data-turn it takes a corner, so words don't cross: "under" goes below its neighbor in
 * data-beside, "over" goes above what is in its way.
 */
const LAYERS = ["page", "sky", "side", "art", "box", "card", "bar", "text"];
const BOXES = new Set(["page", "sky", "side", "box", "card", "bar"]);

const MOVE = 0.75;
const EASE = "cubic-bezier(0.6, 0, 0.12, 1)";
const OUT = "cubic-bezier(0.23, 1, 0.32, 1)";
/** Around a corner: one direction goes ahead, the other follows. */
const AHEAD = "cubic-bezier(0.3, 0, 0.1, 1)";
const AFTER = "cubic-bezier(0.8, 0, 0.2, 1)";

/** How long the longest move takes, with its delay. */
export const ARRANGE = MOVE + 0.1;
export const ARRANGE_EASE: [number, number, number, number] = [0.6, 0, 0.12, 1];

type Place = { x: number; y: number; w: number; h: number };
type Look = { el: HTMLElement; size: number; same: string; words: string; solid: boolean };
type Part = Place & { layer: string; order: number; center: boolean; turn?: string; beside?: string; look: Look };
type Mover = { el: HTMLElement; layer: string; looks: Look[] };

const PAINT = [
  "background-color",
  "background-image",
  "border-top",
  "border-right",
  "border-bottom",
  "border-left",
  "border-radius",
  "box-shadow",
];

const TYPE = [
  ...PAINT,
  "align-items",
  "box-sizing",
  "color",
  "column-gap",
  "display",
  "font-family",
  "font-size",
  "font-style",
  "font-variant-numeric",
  "font-weight",
  "justify-content",
  "justify-items",
  "letter-spacing",
  "line-height",
  "padding",
  "row-gap",
  "stroke-width",
  "text-align",
  "text-transform",
];

const CLEAR = "rgba(0, 0, 0, 0)";

function copyStyles(from: Element, to: Element, names: string[]) {
  const css = getComputedStyle(from);
  const style = (to as HTMLElement).style;
  for (const name of names) style.setProperty(name, css.getPropertyValue(name));
}

/** A copy that looks the same outside its screen. */
function copyOf(source: HTMLElement) {
  const copy = source.cloneNode(true) as HTMLElement;
  const from = [source, ...source.querySelectorAll("*")];
  const to = [copy, ...copy.querySelectorAll("*")];
  from.forEach((one, i) => {
    copyStyles(one, to[i], TYPE);
    if (one instanceof SVGSVGElement || one instanceof HTMLCanvasElement) {
      const css = getComputedStyle(one);
      Object.assign((to[i] as HTMLElement).style, { width: css.width, height: css.height });
    }
    if (one instanceof HTMLCanvasElement && one.width && one.height) {
      (to[i] as HTMLCanvasElement).getContext("2d")?.drawImage(one, 0, 0);
    }
  });
  copy.removeAttribute("data-part");
  return copy;
}

const snap = (value: number) => Math.round(value * devicePixelRatio) / devicePixelRatio;

/** One bar of the pixel chart, cut out of its canvas. */
function barOfSquares(bar: HTMLElement, origin: DOMRect) {
  const plot = bar.parentElement?.parentElement;
  const canvas = plot?.querySelector<HTMLCanvasElement>("[data-squares] canvas");
  const slot = bar.parentElement?.getBoundingClientRect();
  if (!plot || !canvas || !slot) return null;

  const all = canvas.getBoundingClientRect();
  const scale = canvas.width / all.width;
  const rows = Number(plot.style.getPropertyValue("--rows"));
  const step = parseFloat(plot.style.getPropertyValue("--step"));
  const share = Number(bar.parentElement?.style.getPropertyValue("--tall"));
  const w = Math.round(slot.width * scale);
  const h = Math.round(Math.max(1, Math.round(share * rows)) * step * scale);
  const x = Math.round((slot.left - all.left) * scale);
  const y = canvas.height - h;

  const el = document.createElement("canvas");
  el.width = w;
  el.height = h;
  el.getContext("2d")?.drawImage(canvas, x, y, w, h, 0, 0, w, h);
  return {
    el,
    place: {
      x: snap(all.left) - origin.left + x / scale,
      y: snap(all.top) - origin.top + y / scale,
      w: w / scale,
      h: h / scale,
    },
  };
}

/** A side without a border has no color, so a line fades instead of turning dark. */
function borders(css: CSSStyleDeclaration) {
  const sides = ["Top", "Right", "Bottom", "Left"] as const;
  return {
    borderWidth: sides.map((side) => css[`border${side}Width`]).join(" "),
    borderColor: sides
      .map((side) => (parseFloat(css[`border${side}Width`]) ? css[`border${side}Color`] : CLEAR))
      .join(" "),
  };
}

/** The browser draws boxes on whole device pixels, and so do the copies. */
function onPixels({ x, y, w, h }: Place): Place {
  const [left, top] = [snap(x), snap(y)];
  return { x: left, y: top, w: snap(x + w) - left, h: snap(y + h) - top };
}

const paintOf = (css: CSSStyleDeclaration) => ({
  ...borders(css),
  backgroundColor: css.backgroundColor,
  borderRadius: css.borderRadius,
  boxShadow: css.boxShadow,
});

function read(screen: HTMLElement, origin: DOMRect) {
  // A hover that is still fading would give the old color
  for (const animation of screen.getAnimations({ subtree: true })) animation.finish();
  const parts = new Map<string, Part>();
  for (const source of screen.querySelectorAll<HTMLElement>("[data-part]")) {
    const box = source.getBoundingClientRect();
    if (!box.width || !box.height) continue;
    const layer = source.dataset.layer ?? "text";
    const css = getComputedStyle(source);
    let place = { x: box.left - origin.left, y: box.top - origin.top, w: box.width, h: box.height };
    let el: HTMLElement;
    let same = "";
    let solid = true;

    const squares = layer === "bar" ? barOfSquares(source, origin) : null;
    if (squares) {
      el = squares.el;
      place = squares.place;
      solid = false;
    } else if (BOXES.has(layer)) {
      el = document.createElement("div");
      copyStyles(source, el, PAINT);
      Object.assign(el.style, borders(css), { borderStyle: "solid" });
      place = onPixels(place);
      solid = css.backgroundColor !== CLEAR || css.backgroundImage !== "none";
      same = css.backgroundImage === "none" ? "plain" : css.backgroundImage;
    } else {
      el = copyOf(source);
      const oneLine = box.height < parseFloat(css.lineHeight) * 1.6;
      Object.assign(el.style, {
        width: `${oneLine ? box.width : box.width + 0.5}px`,
        height: `${box.height}px`,
        whiteSpace: oneLine ? "nowrap" : "normal",
      });
      same = [source.textContent, css.fontFamily, css.fontWeight, css.backgroundColor].join("|");
      if (source.querySelector("svg, canvas")) same = `${source.innerHTML.length}`;
    }
    parts.set(source.dataset.part as string, {
      ...place,
      layer,
      order: Number(source.dataset.order ?? 0),
      center: source.dataset.hold === "center",
      turn: source.dataset.turn,
      beside: source.dataset.beside,
      look: { el, size: parseFloat(css.fontSize), same, words: source.textContent ?? "", solid },
    });
  }
  return parts;
}

const isBox = (layer: string) => BOXES.has(layer);

/**
 * Words are held by their left edge and their middle, so a change of line height doesn't show.
 * The handle sits on a whole pixel, so the words land as sharp as the real ones.
 */
const handle = ({ layer, center, x, y, w, h }: Part) =>
  isBox(layer) || layer === "art"
    ? { x, y }
    : { x: Math.round(center ? x + w / 2 : x), y: Math.round(y + h / 2) };

const at = (part: Part) => {
  const { x, y } = handle(part);
  return { transform: `translate(${x}px, ${y}px)` };
};

export class Arranger {
  private movers = new Map<string, Mover>();
  private clock: Animation | null = null;

  constructor(
    private screen: HTMLElement,
    private stage: HTMLElement
  ) {}

  private put(name: string, part: Part) {
    const el = document.createElement("div");
    el.style.cssText = `position:absolute;left:0;top:0;z-index:${LAYERS.indexOf(part.layer)}`;
    Object.assign(el.style, at(part));
    if (isBox(part.layer)) Object.assign(el.style, { width: `${part.w}px`, height: `${part.h}px` });
    const mover = { el, layer: part.layer, looks: [] as Look[] };
    this.dress(mover, part);
    this.stage.append(el);
    this.movers.set(name, mover);
    return mover;
  }

  private dress(mover: Mover, part: Part) {
    const { el } = part.look;
    Object.assign(el.style, { position: "absolute", inset: "auto", margin: "0", animation: "none" });
    if (isBox(part.layer)) {
      Object.assign(el.style, { left: "0", top: "0", width: "100%", height: "100%", boxSizing: "border-box" });
    } else {
      const { x, y } = handle(part);
      el.style.left = `${part.x - x}px`;
      el.style.top = `${part.y - y}px`;
      el.style.transformOrigin = part.center ? "50% 50%" : "0 50%";
    }
    mover.el.append(el);
    mover.looks.push(part.look);
  }

  /** Before the step: swap the screen for copies in the same place. */
  hold() {
    if (this.movers.size > 0) return;
    for (const [name, part] of read(this.screen, this.stage.getBoundingClientRect())) {
      this.put(name, part);
    }
    this.screen.style.opacity = "0";
  }

  /** After the step: send the copies to their places in the new screen. */
  go(timeScale: number) {
    if (this.movers.size === 0) return;
    const ms = (seconds: number) => seconds * 1000 * timeScale;
    const next = read(this.screen, this.stage.getBoundingClientRect());
    this.clock?.cancel();

    // Where everything is right now, read before anything changes
    const now = new Map(
      [...this.movers].map(([name, mover]) => {
        const css = getComputedStyle(mover.el);
        return [
          name,
          {
            from: { transform: css.transform, width: css.width, height: css.height },
            looks: mover.looks.map((look) => {
              const own = getComputedStyle(look.el);
              return { opacity: Number(own.opacity), scale: own.scale === "none" ? 1 : Number(own.scale), color: own.color };
            }),
            paint: paintOf(getComputedStyle(mover.looks[mover.looks.length - 1].el)),
          },
        ] as const;
      })
    );
    for (const mover of this.movers.values()) {
      for (const animation of mover.el.getAnimations({ subtree: true })) animation.cancel();
    }

    for (const [name, mover] of this.movers) {
      const state = now.get(name);
      const part = next.get(name);
      if (!state) continue;
      const leave = (look: Look, i: number, duration: number, delay = 0) => {
        look.el.style.opacity = "0";
        look.el.animate(
          { opacity: [state.looks[i].opacity, 0] },
          { duration: ms(duration), delay: ms(delay), easing: OUT, fill: "backwards" }
        );
      };

      if (!part) {
        Object.assign(mover.el.style, state.from);
        mover.looks.forEach((look, i) => {
          look.el.style.scale = String(state.looks[i].scale);
          // The white side goes last, when the gray around it has turned white too
          if (mover.layer === "side" && !next.has("sky")) leave(look, i, 0.25, MOVE * 0.7);
          else leave(look, i, mover.layer === "sky" ? 0.5 : 0.2);
        });
        continue;
      }

      const delay = ms(part.order * 0.02);
      // Bars move as one chart and only change color one by one, so their feet stay in line
      const start = part.layer === "bar" ? 0 : delay;
      const travel = { duration: ms(MOVE), delay: start, easing: EASE, fill: "backwards" as const };
      const box = isBox(part.layer);
      const to = at(part);
      const size = { width: `${part.w}px`, height: `${part.h}px` };
      Object.assign(mover.el.style, to, box ? size : {});
      if (part.turn) {
        // It goes with its neighbor, and turns a corner for the rest of the way
        const beside = part.beside ? now.get(part.beside) : undefined;
        const target = part.beside ? next.get(part.beside) : undefined;
        const was = new DOMMatrix(state.from.transform);
        const is = new DOMMatrix(to.transform);
        const way = { x: was.e - is.e, y: was.f - is.f };
        let shared = { x: 0, y: 0 };
        if (beside && target) {
          const a = new DOMMatrix(beside.from.transform);
          const b = new DOMMatrix(at(target).transform);
          shared = { x: a.e - b.e, y: a.f - b.f };
        }
        const own = { x: way.x - shared.x, y: way.y - shared.y };
        const upFirst = part.turn === "over" ? own.y > 0 : own.y < 0;
        const along = (x: number, y: number, easing: string) =>
          mover.el.animate(
            { transform: [`translate(${x}px, ${y}px)`, "translate(0px, 0px)"] },
            { ...travel, easing, composite: "add" }
          );
        along(shared.x, shared.y, EASE);
        along(own.x, 0, upFirst ? AFTER : AHEAD);
        along(0, own.y, upFirst ? AHEAD : AFTER);
      } else {
        mover.el.animate(
          box ? [state.from, { ...to, ...size }] : [{ transform: state.from.transform }, to],
          travel
        );
      }

      const olds = [...mover.looks];
      const last = olds[olds.length - 1];
      // When a step is cut short, what was still fading out goes on doing so
      const earlier = olds.slice(0, -1);
      const was = state.looks[olds.length - 1];
      this.dress(mover, part);
      const { look } = part;
      const same = last !== undefined && last.same !== "" && last.same === look.same;

      if (box) {
        if (same) {
          // One box that changes its paint on the way
          last.el.remove();
          mover.looks = [...earlier, look];
          earlier.forEach((old, i) => leave(old, i, MOVE * 0.5, MOVE * 0.4));
          look.el.animate(
            [
              { ...state.paint, opacity: was.opacity },
              { ...paintOf(getComputedStyle(look.el)), opacity: 1 },
            ],
            { ...travel, delay }
          );
        } else {
          // Squares come up inside the solid bar before it goes, so the bar never dims
          const inside = part.layer === "bar" && !look.solid;
          look.el.animate(
            { opacity: [0, 1] },
            {
              duration: ms(MOVE * (inside ? 0.4 : 0.6)),
              delay: delay + ms(inside ? 0 : MOVE * 0.2),
              easing: "linear",
              fill: "backwards",
            }
          );
          const wait = MOVE * (look.solid ? 0.5 : 0.3) + part.order * 0.02;
          olds.forEach((old, i) => leave(old, i, MOVE * 0.5, wait));
        }
        continue;
      }

      const ratio = (old: Look) => look.size / old.size;
      const fit = (old: Look, i: number, wait: number) => {
        old.el.style.scale = String(ratio(old));
        old.el.animate({ scale: [state.looks[i].scale, ratio(old)] }, travel);
        leave(old, i, 0.2, wait);
      };
      // The same words in another font cross over each other, so they never go faint
      const again = last !== undefined && last.words !== "" && last.words === look.words;
      if (same) {
        last.el.remove();
        mover.looks = [...earlier, look];
        earlier.forEach((old, i) => fit(old, i, 0));
        look.el.animate({ scale: [was.scale / ratio(last), 1] }, travel);
        look.el.animate(
          { color: [was.color, getComputedStyle(look.el).color], opacity: [was.opacity, 1] },
          { ...travel, easing: "ease-out" }
        );
      } else {
        olds.forEach((old, i) => fit(old, i, again ? 0.1 : 0));
        if (last) look.el.animate({ scale: [was.scale / ratio(last), 1] }, travel);
        look.el.animate(
          { opacity: [0, 1] },
          {
            duration: ms(again ? 0.14 : 0.26),
            delay: delay + ms(again ? 0.04 : 0.1),
            easing: "ease-out",
            fill: "backwards",
          }
        );
      }
    }

    // What is new comes in where it belongs, when the rest has made room for it
    for (const [name, part] of next) {
      if (this.movers.has(name)) continue;
      this.put(name, part);
      part.look.el.animate(
        { opacity: [0, 1] },
        {
          duration: ms(part.layer === "art" ? 0.5 : 0.32),
          // The white side is there from the start, while the gray comes up beside it. A picture
          // comes up under the boxes that are still leaving, so the screen is never empty
          delay: part.layer === "side" ? 0 : ms(part.layer === "art" ? 0.1 : 0.42 + part.order * 0.02),
          easing: "ease-out",
          fill: "backwards",
        }
      );
    }

    this.screen.style.opacity = "0";
    const clock = this.stage.animate({ opacity: [1, 1] }, ms(ARRANGE + 0.1));
    clock.finished.then(
      () => this.settle(),
      () => {} // Cut short by a new step
    );
    this.clock = clock;
  }

  /** Show the real screen and drop the copies. */
  settle() {
    this.clock?.cancel();
    this.clock = null;
    this.stage.replaceChildren();
    this.movers.clear();
    this.screen.style.removeProperty("opacity");
  }
}
