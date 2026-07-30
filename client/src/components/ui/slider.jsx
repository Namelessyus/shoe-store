import React from "react";
import { cn } from "../../lib/utils";

export function Slider({ className, min = 0, max = 100, value, onChange }) {
  return (
    <input
      type="range"
      className={cn("w-full", className)}
      min={min}
      max={max}
      value={value}
      onChange={(e) => onChange?.(Number(e.target.value))}
    />
  );
}

