import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** 875000 -> "875.000" */
export function tl(n: number) {
  return n.toLocaleString("tr-TR");
}
