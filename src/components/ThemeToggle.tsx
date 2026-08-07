"use client";

import { useTheme } from "@/context/ThemeContext";
import { Moon, Sun } from "lucide-react";

export function ThemeToggle({ className = "" }: { className?: string }) {
  const { resolved, darkAllowed, toggle } = useTheme();
  const isDark = resolved === "dark";

  if (!darkAllowed) return null;

  return (
    <button
      type="button"
      onClick={toggle}
      className={[
        "inline-flex size-10 items-center justify-center rounded-full border border-border text-muted transition hover:border-aksanti-red/30 hover:text-aksanti-red",
        className,
      ].join(" ")}
      aria-label={isDark ? "Activer le mode clair" : "Activer le mode sombre"}
      title={isDark ? "Mode clair" : "Mode sombre"}
    >
      {isDark ? (
        <Sun className="size-5" strokeWidth={2} aria-hidden />
      ) : (
        <Moon className="size-5" strokeWidth={2} aria-hidden />
      )}
    </button>
  );
}
