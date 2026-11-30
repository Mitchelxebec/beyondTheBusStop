import type { ButtonHTMLAttributes, ReactNode } from "react";

interface PrimaryButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  /** Show the → arrow suffix. Defaults to false. */
  withArrow?: boolean;
  /**
   * Width behaviour.
   * "auto"  — shrinks to content (use for inline / icon buttons)
   * "fixed" — max-w-xs, centred (default — good for CTAs on any screen size)
   * "full"  — stretches to fill its container
   */
  width?: "auto" | "fixed" | "full";
}

const widthClass = {
  auto:  "w-auto",
  fixed: "w-full max-w-xs",
  full:  "w-full",
};

const PrimaryButton = ({
  children,
  withArrow = false,
  width = "fixed",
  className = "",
  ...rest
}: PrimaryButtonProps) => {
  return (
    <button
      type="button"
      className={`
        ${widthClass[width]}
        h-12 bg-ink text-white font-medium text-[15px]
        rounded-full px-7
        flex items-center justify-center gap-2
        shadow-[0_10px_24px_-12px_rgba(17,24,39,0.7)]
        hover:bg-black active:scale-[0.98] active:shadow-none
        transition-[transform,background-color,box-shadow] duration-150
        disabled:opacity-40 disabled:cursor-not-allowed disabled:shadow-none
        ${className}
      `}
      {...rest}
    >
      {children}
      {withArrow && (
        <span aria-hidden="true" className="text-base leading-none">→</span>
      )}
    </button>
  );
};

export default PrimaryButton;
