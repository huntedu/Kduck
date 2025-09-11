// src/components/atoms/PackDetailButton.tsx
import React from "react";

type PackDetailButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  size?: "sm" | "md" | "lg";
};

export function PackDetailButton({
  size = "md",
  className = "",
  ...props
}: PackDetailButtonProps) {
  // 버튼 크기에 따라 클래스 다르게 설정
  const sizeClass =
    size === "lg" ? "py-3 px-6 text-lg" :
    size === "sm" ? "py-1 px-3 text-sm" :
    "py-2 px-4 text-base";

  return (
    <button {...props} className={`${sizeClass} rounded-lg font-bold ${className}`}>
      {props.children}
    </button>
  );
}
