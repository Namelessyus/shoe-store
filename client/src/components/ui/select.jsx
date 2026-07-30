import React from "react";
import { cn } from "../../lib/utils";

export function Select({ className, children, ...props }) {
  return (
    <select className={cn("w-full rounded border px-3 py-2 text-sm", className)} {...props}>
      {children}
    </select>
  );
}

