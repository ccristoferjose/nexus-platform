import type { HTMLAttributes } from "react";
import { cn } from "./cn";

/** Centers content at the page width with responsive gutters. */
export function Container({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("mx-auto w-full max-w-page px-5 sm:px-8", className)} {...props} />;
}
