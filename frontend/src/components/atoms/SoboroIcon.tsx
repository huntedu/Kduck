// src/components/atoms/SoboroIcon.tsx
import Image from "next/image";
import { cn } from "@/lib/utils";

export default function SoboroIcon({
  value, className, size = 22, // ← 크기 키우기 (px)
}: { value: string | number; className?: string; size?: number }) {
  const n = Number(value);
  const formatted = Number.isFinite(n) ? n.toLocaleString() : String(value);

  return (
    <span className={cn("inline-flex items-center gap-2 font-semibold text-gray-900 dark:text-gray-200", className)}>
      <span>{formatted}</span>
      <Image
        src="/brand/kduck-soboro-coin.png"
        alt="소보로"
        width={size}
        height={size}
        aria-hidden
        className="align-[-0.2em]"
      />
      <span className="sr-only">소보로</span>
    </span>
  );
}
