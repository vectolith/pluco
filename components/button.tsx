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
        variant === "primary" &&
          "bg-paper text-ink shadow-sm hover:bg-neutral-800",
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
