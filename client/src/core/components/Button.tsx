import type { ButtonHTMLAttributes } from "react";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "outline" | "danger";
};

export function Button({ variant = "primary", type = "button", className = "", children, ...props }: Props) {
  return (
    <button
      type={type}
      className={`w-full min-h-12.25 px-6 rounded-full border text-base cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-[#0d47a1] ${
        { primary: "btn-primary", outline: "btn-outline", danger: "btn-danger" }[variant]
      } ${className}`}
      {...props}
    >
      <span>{children}</span>
    </button>
  );
}
