"use client";

import type { CSSProperties } from "react";
import { Toaster as Sonner, type ToasterProps } from "sonner";
import { useSky } from "@/components/live-sky/sky";

/** Toasts on Live Sky glass, dark when the sky is (sunset and night). */
const Toaster = ({ ...props }: ToasterProps) => {
  const { phase } = useSky();
  return (
    <Sonner
      theme={phase === "sunset" || phase === "night" ? "dark" : "light"}
      position="top-center"
      offset={60}
      style={
        {
          "--normal-bg": "var(--glass)",
          "--normal-border": "var(--glass-line)",
          "--normal-text": "var(--ink)",
          "--border-radius": "var(--radius-control)",
        } as CSSProperties
      }
      toastOptions={{
        className: "font-sans !backdrop-blur-[22px] !backdrop-saturate-150 !shadow-[var(--shadow-card)]",
        classNames: { description: "!text-[var(--muted)]" },
      }}
      {...props}
    />
  );
};

export { Toaster };
