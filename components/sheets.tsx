"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { site } from "@/lib/site";
import { focusJoin, requestJoinFocus } from "@/lib/join-signup";
import { Sheet } from "./live-sky/sheet";
import { Icon } from "./live-sky/icons";
import { ContactForm } from "./contact-form";
import { AccessActions } from "./access-actions";

// Every bottom sheet on the site, opened from cards and the dock.
export type SheetRequest =
  | { name: "podcast" }
  | { name: "contact"; purpose?: string; message?: string }
  | { name: "shop" }
  | { name: "access"; link: { key: string; label: string } };

type SheetsCtx = { open: (req: SheetRequest) => void; close: () => void };
const SheetsContext = createContext<SheetsCtx | null>(null);

export function useSheets() {
  const ctx = useContext(SheetsContext);
  if (!ctx) throw new Error("useSheets must be used within SheetsProvider");
  return ctx;
}

export function SheetsProvider({ children }: { children: ReactNode }) {
  const [current, setCurrent] = useState<SheetRequest["name"] | null>(null);
  // Kept after closing so a sheet's content stays put while it slides away.
  const [accessLink, setAccessLink] = useState({ key: "", label: "" });
  const [purpose, setPurpose] = useState<string | undefined>();
  // An access request names its link in the message, so Isa knows which one was asked for.
  const [message, setMessage] = useState<string | undefined>();

  const open = useCallback((req: SheetRequest) => {
    if (req.name === "access") setAccessLink(req.link);
    if (req.name === "contact") {
      setPurpose(req.purpose);
      setMessage(req.message);
    }
    setCurrent(req.name);
  }, []);
  const close = useCallback(() => setCurrent(null), []);
  const ctx = useMemo(() => ({ open, close }), [open, close]);
  const onOpenChange = (isOpen: boolean) => !isOpen && close();

  // Shop's "Get notified": close the sheet, then once it has slid away bring the
  // home page's signup into view and put the cursor in it. Every other page goes home
  // for it, and the signup takes focus when it arrives (lib/join-signup.ts).
  const router = useRouter();
  const getNotified = () => {
    close();
    if (!document.getElementById("join")) {
      requestJoinFocus();
      router.push("/#join");
      return;
    }
    window.setTimeout(focusJoin, 400);
  };

  return (
    <SheetsContext.Provider value={ctx}>
      {children}

      <Sheet
        open={current === "podcast"}
        onOpenChange={onOpenChange}
        title={site.podcast.name}
        text="latest episodes"
      >
        <iframe
          title={`${site.podcast.name} on Spotify`}
          src={`https://open.spotify.com/embed/show/${site.podcast.spotifyShowId}?utm_source=generator&theme=0`}
          width="100%"
          height={352}
          loading="lazy"
          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
          className="ls-sheet__embed"
        />
      </Sheet>

      <Sheet
        open={current === "contact"}
        onOpenChange={onOpenChange}
        title="Contact"
        text="say hello, collaborate, or ask for access"
      >
        <ContactForm purpose={purpose} message={message} onSent={close} />
      </Sheet>

      <Sheet
        open={current === "shop"}
        onOpenChange={onOpenChange}
        title="Coming soon on Shopify"
        text="The Screen Sage shop is moving to Shopify. Join the journey to hear when it opens."
      >
        <div className="ls-sheet__actions">
          <button type="button" className="ls-btn-strong ls-press" onClick={getNotified}>
            <Icon name="mail" size={17} />
            Get notified
          </button>
          <button type="button" className="ls-chip ls-press" onClick={close}>
            Not now
          </button>
        </div>
      </Sheet>

      <Sheet
        open={current === "access"}
        onOpenChange={onOpenChange}
        title="Ask for access"
        text="Some links are locked for privacy and safety. Feel free to ask me for access!"
      >
        <AccessActions
          link={accessLink}
          onEmail={() => open({ name: "contact", purpose: "access", message: `Hi Isa! I'd like access to your ${accessLink.label}.` })}
          onClose={close}
        />
      </Sheet>
    </SheetsContext.Provider>
  );
}

/** A button that opens one of the sheets; styled entirely by its caller. */
export function SheetTrigger({
  sheet,
  className,
  ariaLabel,
  children,
}: {
  sheet: SheetRequest;
  className?: string;
  ariaLabel?: string;
  children: ReactNode;
}) {
  const { open } = useSheets();
  return (
    <button type="button" className={className} aria-label={ariaLabel} onClick={() => open(sheet)}>
      {children}
    </button>
  );
}
