import type { ButtonHTMLAttributes } from "react";
import { cn } from "./cn";

export type ButtonVariant = "primary" | "secondary" | "on-dark" | "on-dark-solid" | "ghost";
export type ButtonSize = "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 rounded-md font-heading font-semibold " +
  "text-center transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-60 " +
  "aria-disabled:cursor-not-allowed aria-disabled:opacity-60";

const variants: Record<ButtonVariant, string> = {
  primary: "bg-secondary text-on-dark hover:bg-secondary-strong",
  secondary:
    "border border-primary bg-transparent text-primary hover:bg-primary hover:text-on-dark",
  "on-dark":
    "border border-on-dark bg-transparent text-on-dark hover:bg-on-dark hover:text-primary",
  "on-dark-solid": "border border-on-dark bg-on-dark text-primary hover:bg-accent hover:border-accent",
  ghost: "bg-transparent text-secondary underline-offset-4 hover:underline",
};

const sizes: Record<ButtonSize, string> = {
  md: "min-h-11 px-5 py-2.5 text-[0.9375rem]",
  lg: "min-h-12 px-6 py-3 text-base",
};

export interface ButtonStyleOptions {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
}

/**
 * Class names for button-like elements. Use it with router links so
 * navigation keeps link semantics while sharing the button appearance.
 */
export function buttonClasses({
  variant = "primary",
  size = "md",
  className,
}: ButtonStyleOptions = {}): string {
  return cn(base, variants[variant], sizes[size], className);
}

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    Omit<ButtonStyleOptions, "className"> {}

export function Button({ variant, size, className, type = "button", ...props }: ButtonProps) {
  return <button type={type} className={buttonClasses({ variant, size, className })} {...props} />;
}
