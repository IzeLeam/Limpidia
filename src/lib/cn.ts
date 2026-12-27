import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Joins class names. On a conflict the last utility wins, so a caller can override a component's default. */
export const cn = (...classes: ClassValue[]) => twMerge(clsx(classes));
