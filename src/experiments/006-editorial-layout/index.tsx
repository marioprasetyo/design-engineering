"use client";

import { Fragment, useEffect, useState } from "react";
import { motion, type Transition } from "motion/react";
import { useStudioTimeScale } from "@/components/studio-context";
import { ChevronLeft, ChevronRight } from "lucide-react";
import css from "./layouts.module.css";

const LAYOUTS = [
  { id: "plain", name: "Plain" },
  { id: "staggered", name: "Staggered" },
  { id: "stepped", name: "Stepped" },
  { id: "cover", name: "Cover" },
  { id: "corners", name: "Corners" },
  { id: "strip", name: "Strip" },
  { id: "quote", name: "Quote" },
  { id: "quiet", name: "Quiet" },
  { id: "edges", name: "Edges" },
  { id: "ledge", name: "Ledge" },
  { id: "between", name: "Between" },
  { id: "skyline", name: "Skyline" },
  { id: "pairs", name: "Pairs" },
] as const;

const HEADLINE = ["The train", "beside", "the sea"];
const SENTENCE = ["Only a road lies", "between the window", "and the water."];

const PHOTOS = [
  {
    id: "train",
    src: "/media/editorial/train.jpg",
    width: 1200,
    height: 1800,
    alt: "A green and cream train passing a level crossing, with the sea behind it",
  },
  {
    id: "street",
    src: "/media/editorial/street.jpg",
    width: 1200,
    height: 800,
    alt: "A black taxi on a street that runs down to the sea",
  },
  {
    id: "waves",
    src: "/media/editorial/waves.jpg",
    width: 1200,
    height: 800,
    alt: "Waves breaking against the sea wall below a row of houses",
  },
];

/** Arrow keys belong to whatever control or scroll area already has focus. */
function ownsArrowKeys(target: EventTarget | null) {
  return (
    target instanceof HTMLElement &&
    target.closest(
      "input, textarea, select, pre, [contenteditable], [role='tab']"
    ) !== null
  );
}

export default function EditorialLayout() {
  const { timeScale } = useStudioTimeScale();
  const [active, setActive] = useState(1);
  const layout = LAYOUTS[active];
  const step = (by: number) =>
    setActive((i) => (i + by + LAYOUTS.length) % LAYOUTS.length);

  const glide: Transition = {
    layout: {
      duration: 0.9 * timeScale,
      ease: [0.77, 0, 0.175, 1],
    },
    borderRadius: { duration: 0.9 * timeScale },
  };

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
      if (ownsArrowKeys(e.target)) return;
      const by =
        e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (by === 0) return;
      e.preventDefault();
      step(by);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <div className={css.canvas}>
      <article className={css.page} data-layout={layout.id}>
        <h2 className={css.headline}>
          {HEADLINE.map((words, i) => (
            <Fragment key={words}>
              <motion.span
                layout
                transition={glide}
                className={css.word}
                data-piece={`word-${i + 1}`}
              >
                {words}
              </motion.span>{" "}
            </Fragment>
          ))}
        </h2>

        <motion.p
          layout="position"
          transition={glide}
          className={css.lead}
          data-piece="lead"
        >
          The Enoden leaves Fujisawa, squeezes between the houses and shares
          a&nbsp;street with the cars. Then the buildings&nbsp;stop.
        </motion.p>

        <p className={css.sentence}>
          {SENTENCE.map((words, i) => (
            <Fragment key={words}>
              <motion.span
                layout
                transition={glide}
                className={css.phrase}
                data-piece={`phrase-${i + 1}`}
              >
                {words}
              </motion.span>{" "}
            </Fragment>
          ))}
        </p>

        <div className={css.photos}>
          {PHOTOS.map((photo) => (
            <motion.img
              key={photo.id}
              layout
              initial={false}
              animate={{ borderRadius: layout.id === "plain" ? 12 : 0 }}
              transition={glide}
              src={photo.src}
              width={photo.width}
              height={photo.height}
              alt={photo.alt}
              draggable={false}
              className={css.photo}
              data-piece={photo.id}
            />
          ))}
        </div>

        <motion.p
          layout="position"
          transition={glide}
          className={css.credits}
          data-piece="credits"
        >
          Photos by Marco&nbsp;D’Abramo, Chayut&nbsp;Sritippho
          and&nbsp;Jivan&nbsp;Garcha
        </motion.p>

        <div className={css.index} role="group" aria-label="Layout">
          <p aria-live="polite">
            <span className={css.name}>{layout.name}</span>
            <span className={css.count}>
              {String(active + 1).padStart(2, "0")}
            </span>
            /{LAYOUTS.length}
          </p>
          <button
            type="button"
            aria-label="Previous layout"
            onClick={() => step(-1)}
          >
            <ChevronLeft aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Next layout"
            onClick={() => step(1)}
          >
            <ChevronRight aria-hidden="true" />
          </button>
        </div>
      </article>
    </div>
  );
}
