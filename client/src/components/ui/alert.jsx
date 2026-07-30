import React from "react";
import { cn } from "../../lib/utils";

export function Alert({ className, variant = "default", ...props }) {
  const variants = {
    default: "border bg-white text-gray-900",
    destructive: "border-red-200 bg-red-50 text-red-700"
  };
  return <div className={cn("rounded p-3 text-sm", variants[variant], className)} {...props} />;
}

