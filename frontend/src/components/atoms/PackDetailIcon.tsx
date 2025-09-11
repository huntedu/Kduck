// src/components/atoms/PackDetailIcon.tsx
import React from "react";

type IconProps = {
  icon: React.ComponentType<{ size?: number; className?: string }>;
  size?: number;
  className?: string;
};

export function PackDetailIcon({ icon: Icon, size = 20, className = "" }: IconProps) {
  return <Icon size={size} className={className} />;
}