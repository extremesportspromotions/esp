import type { ReactNode } from "react";

type Item = { key: string; node: ReactNode };

/** Vertical 2-column phone grid, 3 columns from lg. A leftover last card on the phone spans the full row. */
export default function ShelfGrid({ labelledBy, items }: { labelledBy: string; items: Item[] }) {
  return (
    <ul aria-labelledby={labelledBy} className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3">
      {items.map((item, i) => {
        const wideOnPhone = items.length % 2 === 1 && i === items.length - 1;
        return (
          <li key={item.key} className={wideOnPhone ? "max-lg:col-span-2" : undefined}>
            {item.node}
          </li>
        );
      })}
    </ul>
  );
}
