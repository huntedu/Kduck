// src/components/atoms/SoboroText.tsx

export default function SoboroText({ value }: { value: string | number }) {
  const n = Number(value);
  const txt = Number.isFinite(n) ? `${n.toLocaleString()} 소보로` : `${value} 소보로`;
  
  return (
    <span
      className="font-semibold text-gray-900 dark:text-gray-200"
    >
      {txt}
    </span>
  );
}
  