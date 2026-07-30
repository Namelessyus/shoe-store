import React from "react";
import { cn } from "../../lib/utils";

export function Button({ className, variant = "default", size = "md", ...props }) {
  const base = "inline-flex items-center justify-center rounded font-medium transition disabled:opacity-60";
  const variants = {
    default: "ss-btn-primary",
    outline: "border bg-white hover:bg-gray-50",
    ghost: "hover:bg-gray-100",
    destructive: "bg-red-600 text-white hover:bg-red-700"
  };
  const sizes = {
    sm: "px-3 py-1.5 text-sm",
    md: "px-4 py-2 text-sm",
    lg: "px-5 py-2.5 text-base"
  };
  return <button className={cn(base, variants[variant], sizes[size], className)} {...props} />;
}
