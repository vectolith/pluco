import Link from "next/link";
import { Logo } from "./logo";

const columns = [
  {
    title: "Marketplace",
    links: [
      ["Explore artwork", "/explore"],\n      ["Token market", "/trade"],
      ["Collections", "/collections"],
      ["Rankings", "/rankings"],
      ["Activity", "/activity"],
    ],
  },
  {
    title: "Create",
    links: [
      ["Mint artwork", "/mint"],
      ["Sell artwork", "/sell"],
      ["Creator claims", "/claims"],
      ["Launch a collection", "/launch"],
    ],
  },
  {
    title: "About & help",
    links: [
      ["Documentation", "/docs"],
      ["How it works", "/protocol"],
      ["Creators", "/creators"],
      ["Community", "/community"],
      ["Contact", "/contact"],
      ["About PLUCO", "/about"],
      ["Terms & privacy", "/legal"],
    ],
  },
];

export function Footer() {
  return (
    <footer className="mt-auto border-t border-line bg-surface/40">
      <div className="wrap grid gap-9 py-10 text-center sm:grid-cols-[1.2fr_2fr] sm:items-start sm:text-left lg:grid-cols-[1fr_2fr] lg:gap-14 lg:py-12">
        <div className="flex flex-col items-center sm:items-start">
          <Logo />
          <p className="mt-3 max-w-[300px] text-[12px] leading-6 text-mute">
            Discover, collect, and share digital art.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3 sm:justify-items-start">
          {columns.map((column) => (
            <div key={column.title} className="flex flex-col items-center sm:items-start">
              <h2 className="text-[12px] font-semibold text-paper">{column.title}</h2>
              <div className="mt-3 flex flex-col items-center gap-2 sm:items-start">
                {column.links.map(([label, href]) => (
                  <Link
                    className="text-[12px] text-mute transition hover:text-paper"
                    href={href}
                    key={href}
                  >
                    {label}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-line">
        <div className="wrap flex flex-col items-center justify-center gap-2 py-4 text-center text-[11px] text-faint sm:flex-row sm:justify-between">
          <span>© 2026 VECTOLITH</span>
          <span>Built for art and the people who collect it.</span>
        </div>
      </div>
    </footer>
  );
}
