import React from "react";
import { cn } from "../../lib/utils";

export function Badge({ className, variant = "default", ...props }) {
  const variants = {
    default: "bg-gray-900 text-white",
    secondary: "bg-gray-100 text-gray-900",
    outline: "border bg-white"
  };
  return <span className={cn("inline-flex items-center rounded px-2 py-0.5 text-xs", variants[variant], className)} {...props} />;
}

