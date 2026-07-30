import React from "react";
import { cn } from "../../lib/utils";

export function Sheet({ open, children }) {
  if (!open) return null;
  return <div className="fixed inset-0 z-50 bg-midnight/50">{children}</div>;
}

export function SheetContent({ side = "right", className, ...props }) {
  const pos = side === "left" ? "left-0" : "right-0";
  return <div className={cn(`fixed top-0 ${pos} h-full w-80 bg-white p-4 shadow`, className)} {...props} />;
}
