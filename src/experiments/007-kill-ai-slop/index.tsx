"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { animate, useReducedMotion } from "motion/react";
import {
  ChevronLeft,
  ChevronRight,
  DollarSign,
  Download,
  Package,
  ShoppingCart,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { useStudioTimeScale } from "@/components/studio-context";
import { AVERAGE, HOURS, ITEMS, ORDERS, PRODUCTS, TOTAL, toCsv } from "./data";
import { Edge } from "./edge";
import { Ground, warmUp } from "./ground";
import { Pixels } from "./pixels";
import { ARRANGE, ARRANGE_EASE, Arranger } from "./arrange";
import css from "./report.module.css";

/** Each pass keeps the ones before it. */
const PASSES = [
  "Full of slop",
  "Say it once",
  "Take off the boxes",
  "One accent",
  "One thing first",
  "Close means related",
  "Detail with a reason",
];
const LAST = PASSES.length - 1;

/** How long the finished step is there to look at before the next one. */
const LOOK = 0.7;

const money = (n: number) => `$${n.toLocaleString("en-US")}`;

const METRICS = [
  { id: "sales", slop: "Total Revenue", clean: "Sales", value: money(TOTAL), Icon: DollarSign },
  { id: "orders", slop: "Total Transactions", clean: "Orders", value: ORDERS, Icon: ShoppingCart },
  { id: "average", slop: "Avg. Order Value", clean: "Average order", value: `$${AVERAGE}`, Icon: TrendingUp },
  { id: "items", slop: "Total Items Sold", clean: "Items", value: ITEMS, Icon: Package },
];

const BUSIEST_HOUR = Math.max(...HOURS.map((h) => h.sales));
const BUSIEST = HOURS.findIndex((h) => h.sales === BUSIEST_HOUR);

const DAY = HOURS.map((h) => h.sales / BUSIEST_HOUR);
const BY_PRODUCT = PRODUCTS.map((p) => p.hourly.map((sold) => sold / Math.max(...p.hourly)));

const tall = (share: number) => ({ "--tall": share }) as CSSProperties;

function ownsArrowKeys(target: EventTarget | null) {
  return (
    target instanceof HTMLElement &&
    target.closest(
      "input, textarea, select, pre, [contenteditable], [role='tab']"
    ) !== null
  );
}

function download() {
  const url = URL.createObjectURL(new Blob([toCsv()], { type: "text/csv" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "sales-today.csv";
  link.click();
  URL.revokeObjectURL(url);
}

/** What a pass has undone so far, for the CSS. */
const undone = (pass: number) => ({
  "data-open": pass >= 2 || undefined,
  "data-color": pass >= 3 || undefined,
  "data-lead": pass >= 4 || undefined,
  "data-space": pass >= 5 || undefined,
  "data-detail": pass >= 6 || undefined,
});

/** Names a part, so the motion finds it again in the next screen. */
const part = (name: string, layer?: "page" | "sky" | "side" | "box" | "card" | "bar", order?: number) => ({
  "data-part": name,
  "data-layer": layer,
  "data-order": order,
});

/** The bakery screen after one pass. */
function Screen({ pass, calm, timeScale }: { pass: number; calm: boolean; timeScale: number }) {
  const [at, setAt] = useState<number | null>(null);
  const once = pass >= 1;
  const lead = pass >= 4;
  const detail = pass >= 6;
  const hour = detail && at !== null ? HOURS[at] : null;

  return (
    <article className={css.app} aria-label="Bakery sales screen" {...part("page", "page")}>
      <span className={css.sky} {...part("sky", "sky")} />
      <span className={css.side} {...part("side", "side")} />
      {detail && <Edge className={css.edge} />}
      <header className={css.titles}>
        {!once && <span className={css.eyebrow} {...part("eyebrow")}>Analytics overview</span>}
        <h2 className={css.title} {...part("title")}>
          {once ? "Sales today" : "Bakery Performance Dashboard"}
        </h2>
        {lead && <ChevronRight className={css.chevron} {...part("chevron")} aria-hidden="true" />}
        <p className={css.quiet} {...part("date")} data-turn="under" data-beside="title">
          {once
            ? "Saturday, 2 January"
            : "Unlock powerful insights for your bakery in real time."}
        </p>
      </header>

      <button
        type="button"
        className={`hit-expand ${css.export}`}
        aria-label="Export"
        title={lead ? "Export" : undefined}
        onClick={download}
        {...part("export", "card")}
      >
        <span className={css.face} {...part("export-face")} data-hold="center">
          {lead ? <Download aria-hidden="true" /> : "Export"}
        </span>
      </button>

      {!once && (
        <div className={css.insight} {...part("insight")}>
          <Sparkles aria-hidden="true" />
          <span>
            <b>AI Insight</b> Croissants sold out at 10:40. Bake more to boost revenue!
          </span>
        </div>
      )}

      <div className={css.lead}>
        {METRICS.filter((m) => !lead || m.id === "sales").map((m, row) => (
          <div key={m.id} className={css.metric} {...part(`card-${m.id}`, "box")}>
            {!once && (
              <span className={css.tile} {...part(`tile-${m.id}`)}>
                <m.Icon aria-hidden="true" />
              </span>
            )}
            {!lead && (
              <span className={css.label} {...part(`label-${m.id}`)}>
                {once ? m.clean : m.slop}
              </span>
            )}
            <p
              className={css.value}
              {...part(m.id, undefined, row)}
              style={{ "--chars": String(m.value).length } as CSSProperties}
            >
              {m.id === "sales" && hour ? money(hour.sales) : m.value}
            </p>
            {m.id === "sales"
              ? !lead && (
                  <span className={css.change} {...part("change")} data-turn={once ? "over" : undefined}>
                    +12% vs Friday
                  </span>
                )
              : !once && <span className={css.badge} {...part(`badge-${m.id}`)}>Today</span>}
          </div>
        ))}
        {lead && (
          <div className={css.sentence}>
            {hour ? (
              <>
                <span>
                  {hour.hour}:00 to {hour.hour + 1}:00
                </span>
                <span>{hour.orders} orders</span>
              </>
            ) : (
              <>
                <span {...part("change", undefined, 2)} data-turn="over">12% more than Friday</span>
                <span>
                  <span {...part("orders")}>{ORDERS} orders,</span>{" "}
                  <span {...part("average")} data-turn="under" data-beside="orders">${AVERAGE} each</span>
                </span>
              </>
            )}
          </div>
        )}
      </div>

      <section className={css.chart} aria-label="Sales by hour" {...part("chart", "box")}>
        {!lead && (
          <span className={css.heading} {...part("heading")}>
            {once ? "By hour" : "Hourly Revenue Trends"}
          </span>
        )}
        {!once && <span className={css.live} {...part("live")}>Live</span>}
        <div className={css.plot} onPointerLeave={() => setAt(null)}>
          {detail && <Pixels shares={DAY} at={at ?? BUSIEST} className={css.pixels} run={{ calm, timeScale }} />}
          {HOURS.map((h, i) => (
            <div
              key={h.hour}
              className={css.hour}
              data-accent={(at ?? BUSIEST) === i || undefined}
              style={tall(DAY[i])}
            >
              <span className={css.bar} {...part(`bar-${h.hour}`, "bar", i)} />
              {detail && (
                <span className={css.sum} {...part(`sum-${h.hour}`, undefined, i)} aria-hidden="true">
                  {money(h.sales)}
                </span>
              )}
              <span
                className={css.time}
                {...(detail ? part(`time-${h.hour}`, undefined, i) : undefined)}
              >
                {h.hour}
                <span>:00</span>
              </span>
              {detail && (
                <button
                  type="button"
                  className={css.hit}
                  aria-label={`${h.hour}:00 to ${h.hour + 1}:00, ${money(h.sales)}, ${h.orders} orders`}
                  onPointerEnter={() => setAt(i)}
                  onFocus={() => setAt(i)}
                  onBlur={() => setAt(null)}
                  onClick={() => setAt(i)}
                />
              )}
            </div>
          ))}
        </div>
      </section>

      <section className={css.sold} aria-label="What sold" {...part("sold", "box")}>
        <div className={css.soldTop}>
          <h3 className={css.title} {...(lead ? undefined : part("sold-title"))}>
            {once ? "What sold" : "Top Performing Products"}
          </h3>
        </div>
        <ul className={css.rows}>
          {PRODUCTS.map((p, row) => (
            <li key={p.id} {...part(`row-${p.id}`, "card", row)}>
              {!once && <span className={css.initials} {...part(`initials-${p.id}`, undefined, row)}>{p.initials}</span>}
              <span className={css.name} {...part(`name-${p.id}`, undefined, row)}>{p.name}</span>
              {!once && (
                <span className={css.badge} {...part(`seller-${p.id}`, undefined, row)}>
                  Top seller
                </span>
              )}
              <span
                className={css.stock}
                {...part(`stock-${p.id}`, undefined, row)}
                data-turn="under"
                data-beside={`name-${p.id}`}
              >
                {p.sold} sold,{" "}
                {once && p.out ? <em>out at {p.out}</em> : `${p.left} left`}
              </span>
              <span className={css.amount} {...part(`amount-${p.id}`, undefined, row)}>{money(p.sales)}</span>
              {detail && (
                <Pixels
                  shares={BY_PRODUCT[row]}
                  at={at ?? BUSIEST}
                  className={css.mini}
                  part={`mini-${p.id}`}
                  order={row}
                />
              )}
            </li>
          ))}
        </ul>
      </section>
      {detail && <Ground className={css.ground} calm={calm} timeScale={timeScale} />}
    </article>
  );
}

export default function KillAiSlop() {
  const { timeScale } = useStudioTimeScale();
  const calm = useReducedMotion() ?? false;
  const [pass, setPass] = useState(0);
  const [running, setRunning] = useState(false);
  const passRef = useRef(0);
  const screens = useRef<HTMLDivElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const copies = useRef<HTMLDivElement>(null);
  const arranger = useRef<Arranger | null>(null);
  const tallness = useRef(0);

  useEffect(() => {
    // The first screens don't use this font yet, and the parts need its real widths to travel
    for (const weight of [400, 500]) void document.fonts.load(`${weight} 16px Switzer`);
    return warmUp();
  }, []);

  useEffect(() => {
    if (!screen.current || !copies.current) return;
    const made = new Arranger(screen.current, copies.current);
    arranger.current = made;
    const settle = () => made.settle();
    window.addEventListener("resize", settle);
    return () => {
      window.removeEventListener("resize", settle);
      made.settle();
    };
  }, []);

  const show = useCallback(
    (next: number) => {
      if (next === passRef.current || next < 0 || next > LAST) return;
      tallness.current = screens.current?.offsetHeight ?? 0;
      if (!calm) arranger.current?.hold();
      passRef.current = next;
      setPass(next);
    },
    [calm]
  );

  const step = useCallback(
    (by: number) => {
      setRunning(false);
      show(passRef.current + by);
    },
    [show]
  );

  useEffect(() => {
    if (!running) return;
    if (pass === LAST) {
      setRunning(false);
      return;
    }
    const wait = pass === 0 ? 0 : (ARRANGE + LOOK) * 1000 * timeScale;
    const timer = window.setTimeout(() => show(pass + 1), wait);
    return () => window.clearTimeout(timer);
  }, [running, pass, timeScale, show]);

  useLayoutEffect(() => {
    if (calm) {
      screen.current?.animate({ opacity: [0, 1] }, { duration: 200, easing: "ease-out" });
    } else {
      arranger.current?.go(timeScale);
    }
    // Only a new pass moves the screen
  }, [pass]);

  // On a phone the screens differ in height, so the controls below travel along
  useLayoutEffect(() => {
    const box = screens.current;
    const from = tallness.current;
    if (!box || !from || calm) return;
    const to = box.offsetHeight;
    if (Math.abs(to - from) < 2) return;
    const run = animate(
      box,
      { height: [from, to] },
      {
        duration: (ARRANGE - 0.1) * timeScale,
        ease: ARRANGE_EASE,
        onComplete: () => box.style.removeProperty("height"),
      }
    );
    return () => {
      run.stop();
      box.style.removeProperty("height");
    };
    // Only a new pass changes the height
  }, [pass]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
      if (ownsArrowKeys(e.target)) return;
      const by = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (by === 0) return;
      e.preventDefault();
      step(by);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [step]);

  return (
    <div className={css.canvas}>
      <div className={css.frame}>
        <div ref={screens} className={css.screens}>
          <div ref={screen} className={css.stage} {...undone(pass)}>
            <Screen pass={pass} calm={calm} timeScale={timeScale} />
          </div>
          <div ref={copies} className={css.copies} inert aria-hidden="true" />
        </div>

        <div className={css.controls} role="group" aria-label="Cleanup">
          <p aria-live={running ? "off" : "polite"}>
            <span>{PASSES[pass]}</span>
            <span className={css.step}>
              {pass}/{LAST}
            </span>
          </p>
          <button
            type="button"
            className={`craft-ghost hit-expand ${css.arrow}`}
            aria-label="Previous pass"
            aria-disabled={pass === 0}
            onClick={() => step(-1)}
          >
            <ChevronLeft aria-hidden="true" />
          </button>
          <button
            type="button"
            className={`craft-ghost hit-expand ${css.arrow}`}
            aria-label="Next pass"
            aria-disabled={pass === LAST}
            onClick={() => step(1)}
          >
            <ChevronRight aria-hidden="true" />
          </button>
          <button
            type="button"
            className={`craft-btn-primary hit-expand ${css.run}`}
            onClick={() => {
              if (running) return setRunning(false);
              if (pass === LAST) return show(0);
              setRunning(true);
            }}
          >
            {running ? "Stop" : pass === LAST ? "Put it back" : "Kill slop"}
          </button>
        </div>
      </div>
    </div>
  );
}
