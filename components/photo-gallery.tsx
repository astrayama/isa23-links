"use client";

import Image from "next/image";
import * as Dialog from "@radix-ui/react-dialog";
import { AnimatePresence, motion } from "framer-motion";
import { useReducedMotion } from "./live-sky/use-reduced-motion";
import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { collections, type Photo } from "@/lib/photos";
import { Icon } from "./live-sky/icons";
import { stagger } from "./live-sky/stagger";

// flatten for lightbox navigation while keeping section grouping for display
const flat: Photo[] = collections.flatMap((c) => c.photos);

const EASE = [0.2, 0.8, 0.2, 1] as const;
const ZOOM = { type: "spring", duration: 0.45, bounce: 0.15 } as const;

/**
 * The photo album: each collection under its heading, photos in balanced columns. A photo
 * opens the viewer, a dimmed night sky with the photo and its caption. Arrows (on screen
 * or on the keyboard) step through every photo, Escape or a tap on the sky closes it, and
 * focus lands back on the photo you were looking at. Radix keeps focus inside and the page
 * still while it's open. Under reduced motion the viewer and photos fade without zooming.
 */
export function PhotoGallery({ i = 2 }: { i?: number }) {
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);
  // Kept after close, so the viewer can fade out on the photo it was showing.
  const [index, setIndex] = useState(0);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);

  const step = (by: number) => setIndex((n) => (n + by + flat.length) % flat.length);
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "ArrowLeft") step(-1);
    if (e.key === "ArrowRight") step(1);
  };

  const photo = flat[index];

  return (
    <>
      {collections.map((c, ci) => {
        const base = collections.slice(0, ci).reduce((sum, cc) => sum + cc.photos.length, 0);
        return (
          <section key={c.id} className="ls-album ls-reveal" style={stagger(i + ci)} aria-labelledby={`album-${c.id}`}>
            <div className="ls-album-head">
              <h2 className="ls-title ls-on-sky" id={`album-${c.id}`}>
                {c.title}
              </h2>
              <p className="ls-row-line ls-on-sky">{c.subtitle}</p>
            </div>
            <div className="ls-photos">
              {c.photos.map((p, pj) => {
                const gi = base + pj;
                return (
                  <button
                    key={p.src}
                    ref={(el) => {
                      buttons.current[gi] = el;
                    }}
                    type="button"
                    className="ls-photo ls-press"
                    onClick={() => {
                      setIndex(gi);
                      setOpen(true);
                    }}
                    aria-label={`${p.alt}: ${p.caption}`}
                  >
                    <Image
                      src={p.src}
                      alt=""
                      width={p.width}
                      height={p.height}
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    />
                    <span className="ls-chip ls-photo__cap" aria-hidden="true">
                      {p.caption}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        );
      })}

      <Dialog.Root open={open} onOpenChange={setOpen}>
        <AnimatePresence>
          {open && (
            <Dialog.Portal forceMount>
              {/* The overlay is the dimmed sky; Radix also hangs the page's scroll lock on it. */}
              <Dialog.Overlay asChild forceMount>
                <motion.div
                  className="ls-viewer__scrim"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3, ease: EASE }}
                />
              </Dialog.Overlay>
              <Dialog.Content
                asChild
                forceMount
                aria-describedby={undefined}
                onKeyDown={onKeyDown}
                // Back to the photo on screen when it closed, which may not be the one that opened it.
                onCloseAutoFocus={(e) => {
                  e.preventDefault();
                  buttons.current[index]?.focus();
                }}
              >
                <motion.div
                  className="ls-viewer"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3, ease: EASE }}
                  // A tap on the sky closes it; a tap on the photo or a button doesn't.
                  onClick={(e) => {
                    if (e.target === e.currentTarget) setOpen(false);
                  }}
                >
                  <Dialog.Title className="sr-only">Photo viewer</Dialog.Title>
                  <ViewerButton label="Close" className="ls-viewer__close" onClick={() => setOpen(false)}>
                    <Icon name="close" size={20} />
                  </ViewerButton>
                  <ViewerButton label="Previous photo" className="ls-viewer__prev" onClick={() => step(-1)}>
                    <Icon name="arrow-right" size={20} flip />
                  </ViewerButton>
                  <ViewerButton label="Next photo" className="ls-viewer__next" onClick={() => step(1)}>
                    <Icon name="arrow-right" size={20} />
                  </ViewerButton>

                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.figure
                      key={photo.src}
                      className="ls-viewer__figure"
                      initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
                      animate={reduce ? { opacity: 1 } : { opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={reduce ? { duration: 0.2 } : ZOOM}
                    >
                      <Image
                        src={photo.src}
                        alt={photo.alt}
                        width={photo.width}
                        height={photo.height}
                        sizes="92vw"
                        loading="eager"
                        className="ls-viewer__img"
                      />
                      <figcaption className="ls-viewer__cap" aria-live="polite">
                        {photo.caption}
                      </figcaption>
                    </motion.figure>
                  </AnimatePresence>
                </motion.div>
              </Dialog.Content>
            </Dialog.Portal>
          )}
        </AnimatePresence>
      </Dialog.Root>
    </>
  );
}

function ViewerButton({
  label,
  className,
  onClick,
  children,
}: {
  label: string;
  className: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button type="button" aria-label={label} className={`ls-viewer__btn ls-press ${className}`} onClick={onClick}>
      {children}
    </button>
  );
}
