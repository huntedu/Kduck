// src/components/atoms/ThemeToggle.tsx
'use client';
import { Sun, Moon } from "lucide-react";


export default function ThemeToggle({ size = 18 }: { size?: number }) {
  const toggle = () => {
    const el = document.documentElement;
    const next = el.classList.contains('dark') ? 'light' : 'dark';
    el.classList.toggle('dark', next === 'dark');
    el.style.colorScheme = next === 'dark' ? 'dark' : 'light';
    localStorage.setItem('theme', next);
  };

  return (
    <button
      onClick={toggle}
      aria-label="Toggle theme"
      className="
        inline-flex h-8 w-8 items-center justify-center
        ransition
        rounded-xl
        hover:bg-neutral-200
        dark:ring-neutral-700 dark:hover:bg-neutral-700
        focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500
      "
      title="Toggle theme"
    >
      {/* 해: 라이트에서만 보임 */}
      <Sun size={size} className="block dark:hidden" />
      {/* 달: 다크에서만 보임 */}
      <Moon size={size} className="hidden dark:block" />
    </button>
  );
}