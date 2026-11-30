import { useRef, useState } from "react";

/**
 * State + handlers for a row of single-digit OTP boxes.
 * - typing into a filled box overwrites it (content is selected on focus)
 * - paste or one-time-code autofill of the full code fills every box
 * - Backspace on an empty box moves focus back
 */
export function useOtpInput(length: number) {
  const [digits, setDigits] = useState<string[]>(() => Array(length).fill(""));
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const fillFrom = (start: number, code: string) => {
    const next = [...digits];
    code.split("").slice(0, length - start).forEach((d, idx) => { next[start + idx] = d; });
    setDigits(next);
    inputRefs.current[Math.min(start + code.length, length - 1)]?.focus();
  };

  const handleChange = (i: number, val: string) => {
    const clean = val.replace(/\D/g, "");
    // Autofill / IME can drop the whole code into one box
    if (clean.length >= length) {
      fillFrom(0, clean.slice(0, length));
      return;
    }
    // Typing into a filled box without a selection gives e.g. "35": keep the new digit
    const typed = clean.length > 1 && digits[i] ? clean.replace(digits[i], "") : clean;
    const digit = typed.slice(-1);
    const next = [...digits];
    next[i] = digit;
    setDigits(next);
    if (digit && i < length - 1) inputRefs.current[i + 1]?.focus();
  };

  const handleKeyDown = (i: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !digits[i] && i > 0) inputRefs.current[i - 1]?.focus();
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, length);
    if (!pasted) return;
    e.preventDefault();
    fillFrom(0, pasted);
  };

  /** Props for the i-th digit <input>. */
  const inputProps = (i: number) => ({
    ref: (el: HTMLInputElement | null) => { inputRefs.current[i] = el; },
    type: "text",
    inputMode: "numeric" as const,
    autoComplete: "one-time-code",
    pattern: "[0-9]*",
    value: digits[i],
    "aria-label": `Digit ${i + 1}`,
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => handleChange(i, e.target.value),
    onKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => handleKeyDown(i, e),
    onFocus: (e: React.FocusEvent<HTMLInputElement>) => e.target.select(),
  });

  return {
    digits,
    code: digits.join(""),
    isComplete: digits.every(d => d !== ""),
    inputProps,
    handlePaste,
  };
}
