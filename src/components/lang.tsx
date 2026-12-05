"use client";
import type { ReactNode } from "react";

export function B({ ar, className }: { en?: string; ar: string; className?: string }) {
  return <span className={className}>{ar}</span>;
}

export function T({ ar }: { en?: string; ar: string }) {
  return <>{ar}</>;
}

export function BBlock({ ar }: { en?: ReactNode; ar: ReactNode }) {
  return <span className="block">{ar}</span>;
}
