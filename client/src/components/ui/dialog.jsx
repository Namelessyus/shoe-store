import React from "react";
import { cn } from "../../lib/utils";

export function Dialog({ open, children }) {
  if (!open) return null;
  return <div className="fixed inset-0 z-50 flex items-center justify-center bg-midnight/50 p-4">{children}</div>;
}

export function DialogContent({ className, ...props }) {
  return <div className={cn("w-full max-w-lg rounded border bg-white p-4", className)} {...props} />;
}
