import React from "react";
import { cn } from "../../lib/utils";

export function Card({ className, ...props }) {
  return <div className={cn("rounded border bg-white", className)} {...props} />;
}

export function CardHeader({ className, ...props }) {
  return <div className={cn("border-b p-4", className)} {...props} />;
}

export function CardContent({ className, ...props }) {
  return <div className={cn("p-4", className)} {...props} />;
}

