import React, { useState } from "react";
import { cn } from "../../lib/utils";

export function DropdownMenu({ trigger, children }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative inline-block">
      <div onClick={() => setOpen((o) => !o)}>{trigger}</div>
      {open ? <div className={cn("absolute right-0 mt-2 min-w-40 rounded border bg-white p-1 shadow")}>{children}</div> : null}
    </div>
  );
}

export function DropdownMenuItem({ className, ...props }) {
  return <button type="button" className={cn("w-full rounded px-3 py-2 text-left text-sm hover:bg-gray-50", className)} {...props} />;
}

