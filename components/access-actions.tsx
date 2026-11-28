"use client";

import { useId, useState } from "react";
import { toast } from "sonner";
import { Icon } from "./live-sky/icons";

/**
 * The "Ask for access" sheet's actions: ask by email or not now, plus a quiet
 * "Have a passcode?" for people who already have one.
 */
export function AccessActions({
  link,
  onEmail,
  onClose,
}: {
  link: { key: string; label: string };
  onEmail: () => void;
  onClose: () => void;
}) {
  const id = useId();
  const [showPasscode, setShowPasscode] = useState(false);
  const [passcode, setPasscode] = useState("");
  const [loading, setLoading] = useState(false);

  const unlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passcode) return;
    setLoading(true);
    try {
      const res = await fetch("/api/unlock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passcode, key: link.key }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.url) {
        toast.error(data?.error || "Incorrect passcode", { description: "Please try again." });
        setPasscode("");
      } else {
        window.open(data.url, "_blank", "noopener,noreferrer");
        setPasscode("");
        onClose();
      }
    } catch {
      toast.error("Something went wrong", { description: "Please try again." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="ls-sheet__actions">
        <button type="button" className="ls-btn-strong ls-press" onClick={onEmail}>
          <Icon name="mail" size={17} />
          Ask by email
        </button>
        <button type="button" className="ls-chip ls-press" onClick={onClose}>
          Not now
        </button>
      </div>

      {showPasscode ? (
        <form onSubmit={unlock} className="ls-form ls-sheet__more">
          <label className="ls-form__field" htmlFor={`${id}-passcode`}>
            <span className="ls-field-label">Passcode for {link.label}</span>
            <input
              id={`${id}-passcode`}
              type="password"
              className="ls-field"
              placeholder="Enter passcode"
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              disabled={loading}
              autoFocus
            />
          </label>
          <button type="submit" className="ls-btn-strong ls-press" disabled={loading || !passcode}>
            <Icon name="lock" size={16} />
            {loading ? "Checking..." : "Unlock"}
          </button>
        </form>
      ) : (
        <p className="ls-sheet__more">
          <button type="button" className="ls-ask ls-textbtn" aria-expanded={false} onClick={() => setShowPasscode(true)}>
            Have a passcode?
          </button>
        </p>
      )}
    </>
  );
}
