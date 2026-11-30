import type { ButtonHTMLAttributes, ReactNode } from "react";

interface SecondaryButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  width?: "auto" | "fixed" | "full";
}

const widthClass = {
  auto:  "w-auto",
  fixed: "w-full max-w-xs",
  full:  "w-full",
};

const SecondaryButton = ({
  children,
  width = "fixed",
  className = "",
  ...rest
}: SecondaryButtonProps) => {
  return (
    <button
      type="button"
      className={`
        ${widthClass[width]}
        h-12 bg-white text-ink font-medium text-[15px]
        rounded-full px-7
        border border-line
        flex items-center justify-center gap-2
        hover:border-ink-faint active:scale-[0.98]
        transition-[transform,border-color] duration-150
        disabled:opacity-40 disabled:cursor-not-allowed
        ${className}
      `}
      {...rest}
    >
      {children}
    </button>
  );
};

export default SecondaryButton;
