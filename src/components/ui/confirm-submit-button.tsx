"use client";

import type { ReactNode } from "react";

interface ConfirmSubmitButtonProps {
  message: string;
  children: ReactNode;
  className?: string;
  ariaLabel?: string;
  title?: string;
}

/** Submit button that asks for confirmation before submitting its parent form. */
export function ConfirmSubmitButton({
  message,
  children,
  className,
  ariaLabel,
  title,
}: ConfirmSubmitButtonProps) {
  return (
    <button
      type="submit"
      className={className}
      aria-label={ariaLabel}
      title={title}
      onClick={(event) => {
        if (!window.confirm(message)) event.preventDefault();
      }}
    >
      {children}
    </button>
  );
}
