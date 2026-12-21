import { Moon, Sun } from "lucide-react";

export default function ThemeToggle({ isDark, onToggle }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={!isDark}
      aria-label={
        isDark
          ? "Beralih ke suasana Siang Terik"
          : "Beralih ke suasana Panggung Malam"
      }
      title={isDark ? "Siang Terik" : "Panggung Malam"}
      className="group relative flex h-11 w-11 items-center justify-center border border-[var(--line)] bg-[var(--bg)]/70 text-[var(--ink)] transition-colors duration-200 hover:border-[var(--accent)] hover:text-[var(--accent)]"
    >
      {isDark ? (
        <Sun className="h-4 w-4 transition-transform duration-300 group-hover:rotate-45" strokeWidth={1.75} />
      ) : (
        <Moon className="h-4 w-4 transition-transform duration-300 group-hover:-rotate-12" strokeWidth={1.75} />
      )}
    </button>
  );
}
