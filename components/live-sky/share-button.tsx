"use client";

import { toast } from "sonner";
import { Icon } from "./icons";

/** Share the page with the system sheet, or copy the link where there isn't one. */
export function ShareButton({ className, style }: { className?: string; style?: React.CSSProperties }) {
  const share = async () => {
    const url = window.location.origin;
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title: "isa23", url });
      } catch (err) {
        // Closing the share sheet isn't an error worth mentioning.
        if ((err as DOMException)?.name !== "AbortError") await copy(url);
      }
      return;
    }
    await copy(url);
  };

  return (
    <button type="button" className={`ls-share ls-press${className ? ` ${className}` : ""}`} style={style} aria-label="Share" onClick={share}>
      <Icon name="share-2" size={19} />
    </button>
  );
}

async function copy(url: string) {
  try {
    await navigator.clipboard.writeText(url);
    toast("Link copied");
  } catch {
    toast(url);
  }
}
