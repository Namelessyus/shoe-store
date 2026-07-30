import React from "react";
import { cn } from "../../lib/utils";

export function Avatar({ className, ...props }) {
  return <div className={cn("inline-flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-gray-200", className)} {...props} />;
}

export function AvatarImage({ src, alt }) {
  return <img src={src} alt={alt} className="h-full w-full object-cover" />;
}

export function AvatarFallback({ children }) {
  return <div className="text-xs font-semibold text-gray-700">{children}</div>;
}

