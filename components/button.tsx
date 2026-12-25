import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/cn";

type P = {
  href: string;
  children: React.ReactNode;
  variant?: "primary" | "secondary" | "ghost";
  className?: string;
  arrow?: boolean;
};

export function Button({ href, children, variant = "primary", className, arrow = true }: P) {
  return (
    <Link
      href={href}
      className={cn(
        "focus-ring inline-flex h-9 items-center justify-center gap-2 rounded-full px-4 text-[12px] font-semibold tracking-[-0.01em] transition duration-200",
        variant === "primary" && "glass text-paper hover:text-paper",
        variant === "secondary" &&
          "border border-line bg-white/[0.04] text-paper backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.22)] hover:border-line-strong",
        variant === "ghost" && "text-mute hover:text-paper",
        className,
      )}
    >
      {children}
      {arrow && <ArrowUpRight size={14} strokeWidth={1.75} />}
    </Link>
  );
}
