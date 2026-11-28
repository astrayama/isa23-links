// Where focus goes when a sheet closes. Radix hands focus back to a Dialog.Trigger, but the
// sheets open from code (the dock, the podcast Play button, the private links' Ask), so
// there's no trigger and focus fell to <body>. This keeps the element that had focus when the
// first sheet opened. A sheet opened from inside another (Ask → Ask by email → Contact)
// keeps that first opener; a sheet closing under another one, or after something else took
// focus, leaves focus alone.

export type Focusable = { focus(options?: FocusOptions): void; readonly isConnected: boolean };

export function createReturnFocus<T extends Focusable>() {
  let opener: T | null = null;
  return {
    /** A sheet took focus from `active`; `fromSheet` when `active` sits inside another sheet. */
    opened(active: T | null, fromSheet: boolean) {
      if (!fromSheet) opener = active;
    },
    /**
     * A sheet closed. The element to focus, or null to leave focus where it is.
     * `focusTaken`: something outside the sheets already has focus (Get notified moves it to
     * the Join email field), so the opener is dropped, not handed back.
     */
    closed(otherSheetOpen: boolean, focusTaken = false): T | null {
      if (otherSheetOpen) return null;
      const target = opener;
      opener = null;
      return !focusTaken && target?.isConnected ? target : null;
    },
  };
}
