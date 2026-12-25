import { Logo } from "./logo";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-line">
      <div className="wrap flex flex-col items-center py-10 text-center">
        <Logo />
        <p className="mt-3 max-w-[300px] text-[12px] leading-6 text-mute">
          Discover, collect, and share digital art.
        </p>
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
