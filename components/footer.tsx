import Link from "next/link";
import { Logo } from "./logo";

const columns = [
  ["Market", [["Explore", "/explore"], ["Collections", "/collections"], ["Rankings", "/rankings"], ["Activity", "/activity"]]],
  ["Create", [["Mint", "/mint"], ["Sell", "/sell"], ["Creator claims", "/claims"], ["Launch", "/launch"]]],
  ["Help", [["Documentation", "/docs"], ["How it works", "/protocol"], ["Contact", "/contact"]]],
  ["Company", [["About", "/about"], ["Community", "/community"], ["Contact", "/contact"], ["Legal", "/legal"]]],
];

export function Footer() {
  return (
    <footer className="border-t border-line bg-surface/40">
      <div className="wrap flex flex-col items-center gap-10 py-14 text-center">
        <div>
          <Logo />
          <p className="mt-4 max-w-[360px] text-[13px] leading-6 text-mute">
            The open art marketplace on Base. Anyone can register a collection, mint a piece or buy one.
          </p>
        </div>
        {columns.map(([title, items]) => (
          <div key={title as string} className="flex flex-col items-center">
            <p className="text-[12px] font-semibold text-paper">{title as string}</p>
            <div className="mt-4 flex flex-wrap justify-center gap-x-5 gap-y-2.5">
              {(items as string[][]).map(([label, href]) => (
                <Link className="text-[13px] text-mute transition hover:text-paper" href={href} key={label}>
                  {label}
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="border-t border-line">
        <div className="wrap flex flex-col items-center justify-center gap-3 py-5 text-center text-[12px] text-faint">
          <span>© 2026 VECTOLITH</span>
          <span className="flex flex-wrap items-center justify-center gap-x-6">
            <Link href="/docs" className="hover:text-paper">Help & documentation</Link>
            <Link href="/legal" className="hover:text-paper">Terms & privacy</Link>
          </span>
        </div>
      </div>
    </footer>
  );
}
