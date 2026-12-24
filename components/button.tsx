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
        "focus-ring inline-flex h-11 items-center justify-center gap-2 rounded-full px-5 text-[13px] font-semibold tracking-[-0.01em] transition duration-200",
        variant === "primary" &&
          "bg-gradient-to-r from-accent to-accent-2 text-white shadow-[0_8px_24px_rgba(32,129,226,.35)] hover:brightness-110",
        variant === "secondary" &&
          "border border-line bg-surface-2 text-paper hover:border-line-strong",
        variant === "ghost" && "text-mute hover:text-paper",
        className,
      )}
    >
      {children}
      {arrow && <ArrowUpRight size={14} strokeWidth={1.75} />}
    </Link>
  );
}
