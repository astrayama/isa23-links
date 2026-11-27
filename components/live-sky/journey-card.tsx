"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useReducedMotion } from "./use-reduced-motion";
import { useEffect, useState } from "react";
import { z } from "zod";
import { focusJoin, takeJoinFocus } from "@/lib/join-signup";
import { Icon } from "./icons";
import { stagger } from "./stagger";

const emailSchema = z.string().trim().email();
const EASE = [0.2, 0.8, 0.2, 1] as const;

/** "Join the journey": the email signup, inline. The form morphs into a thank-you in place. */
export function JourneyCard({ i = 7 }: { i?: number }) {
  const reduce = useReducedMotion();
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState(""); // honeypot
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Arrived from another page's "Get notified": take the focus it asked for.
  useEffect(() => {
    if (takeJoinFocus()) focusJoin();
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailSchema.safeParse(email).success) {
      setError("Please enter a valid email.");
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, company }),
      });
      if (!res.ok) throw new Error("failed");
      setDone(true);
      setEmail("");
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const fade = reduce
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -8 } };

  return (
    <section id="join" className="ls-card ls-reveal" style={stagger(i)} aria-labelledby="join-title">
      <h2 className="ls-title" id="join-title">
        Join the journey
      </h2>
      <p className="ls-copy">
        Occasional dispatches from the seeker: new episodes, software, and stray thoughts on science &amp; spirit.
      </p>
      <motion.div layout={!reduce} transition={{ duration: 0.4, ease: EASE }}>
        <AnimatePresence mode="wait" initial={false}>
          {done ? (
            <motion.p key="done" className="ls-copy ls-join-done" role="status" {...fade} transition={{ duration: 0.35, ease: EASE }}>
              You&apos;re in. Check your inbox.
            </motion.p>
          ) : (
            <motion.form key="form" onSubmit={submit} noValidate {...fade} transition={{ duration: 0.25, ease: EASE }}>
              <input
                type="text"
                name="company"
                tabIndex={-1}
                autoComplete="off"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className="ls-hp"
                aria-hidden="true"
              />
              <div className="ls-email">
                <input
                  id="join-email"
                  type="email"
                  className="ls-field"
                  placeholder="your@email.com"
                  autoComplete="email"
                  aria-label="Email address"
                  aria-invalid={error ? true : undefined}
                  aria-describedby={error ? "join-error" : undefined}
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError(null);
                  }}
                  disabled={submitting}
                />
                <button type="submit" className="ls-go ls-press" aria-label="Join" disabled={submitting}>
                  <Icon name="arrow-right" size={18} />
                </button>
              </div>
              {error && (
                <p id="join-error" role="alert" className="ls-row-line ls-join-error">
                  {error}
                </p>
              )}
            </motion.form>
          )}
        </AnimatePresence>
      </motion.div>
    </section>
  );
}
