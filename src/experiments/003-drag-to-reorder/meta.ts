import type { ExperimentMeta } from "../types";

export const meta: ExperimentMeta = {
  day: "003",
  slug: "drag-to-reorder",
  title: "Drag-to-reorder list",
  summary:
    "Lift the dragged row 1:1 on pointerdown while siblings displace with a zero-bounce layout spring.",
  category: "interaction",
  date: "2026-12-29",
  defaultBackdrop: "light",
  snippet: {
    label: "1:1 lift + zero-bounce sibling spring",
    language: "tsx",
    code: `<Reorder.Group axis="y" values={items} onReorder={setItems}>
  {items.map((item) => (
    <Reorder.Item
      key={item.id}
      value={item}
      layout="position"
      whileDrag={{ scale: 1.022 }}
      transition={{
        layout: { type: "spring", duration: 0.34, bounce: 0 },
      }}
      style={{ touchAction: "none" }}
    />
  ))}
</Reorder.Group>`,
  },
};
