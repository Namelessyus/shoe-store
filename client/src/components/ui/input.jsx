import React from "react";
import { cn } from "../../lib/utils";

export const Input = React.forwardRef(function Input({ className, ...props }, ref) {
  return <input ref={ref} className={cn("w-full rounded border px-3 py-2 text-sm", className)} {...props} />;
});

