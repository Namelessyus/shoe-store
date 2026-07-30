import React, { useState } from "react";
import { cn } from "../../lib/utils";

export function Tabs({ defaultValue, children, className }) {
  const [value, setValue] = useState(defaultValue);
  const enhanced = React.Children.map(children, (child) => {
    if (!React.isValidElement(child)) return child;
    return React.cloneElement(child, { value, setValue });
  });
  return <div className={cn("w-full", className)}>{enhanced}</div>;
}

export function TabsList({ children, className }) {
  return <div className={cn("flex gap-2", className)}>{children}</div>;
}

export function TabsTrigger({ tabValue, value, setValue, children, className }) {
  const active = tabValue === value;
  return (
    <button
      type="button"
      className={cn(
        "rounded-xl border border-paleslate px-3 py-1 text-sm font-semibold transition",
        active ? "ss-btn-primary text-white" : "bg-white/70 hover:bg-white",
        className
      )}
      onClick={() => setValue?.(tabValue)}
    >
      {children}
    </button>
  );
}

export function TabsContent({ tabValue, value, children, className }) {
  if (tabValue !== value) return null;
  return <div className={cn("mt-3", className)}>{children}</div>;
}
