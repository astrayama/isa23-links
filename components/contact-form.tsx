"use client";

import { useId, useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { Icon } from "./live-sky/icons";

const contactSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100),
  email: z.string().trim().email("Invalid email address").max(255),
  purpose: z.string().min(1, "Please select a purpose"),
  message: z.string().trim().min(1, "Message is required").max(1000),
});

const PURPOSES = [
  { value: "inquiry", label: "General Inquiry" },
  { value: "access", label: "Access to a private link" },
  { value: "collab", label: "Collaboration Opportunity" },
  { value: "job", label: "Job Opportunity" },
  { value: "speaking", label: "Speaking Engagement" },
  { value: "tarot", label: "Tarot Reading Inquiry" },
  { value: "mentorship", label: "Mentorship Request" },
  { value: "other", label: "Other" },
];

/** The contact form, shown in the Contact sheet. `purpose` preselects the dropdown; `message` prefills the message. */
export function ContactForm({ purpose = "", message = "", onSent }: { purpose?: string; message?: string; onSent: () => void }) {
  const id = useId();
  const [form, setForm] = useState({ name: "", email: "", purpose, message, company: "" });
  const [submitting, setSubmitting] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = contactSchema.safeParse(form);
    if (!parsed.success) {
      // One glass toast instead of the browser's bubble, then take the person to that field.
      const issue = parsed.error.issues[0];
      toast.error(issue.message);
      document.getElementById(`${id}-${String(issue.path[0])}`)?.focus();
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...parsed.data, company: form.company }),
      });
      if (!res.ok) throw new Error("failed");
      toast.success("Message sent!", { description: "Thank you for reaching out — I'll get back to you soon." });
      setForm({ name: "", email: "", purpose: "", message: "", company: "" });
      onSent();
    } catch {
      toast.error("Something went wrong", { description: "Please try again in a moment." });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={submit} className="ls-form" noValidate>
      {/* honeypot */}
      <input
        type="text"
        name="company"
        tabIndex={-1}
        autoComplete="off"
        value={form.company}
        onChange={(e) => setForm({ ...form, company: e.target.value })}
        className="ls-hp"
        aria-hidden="true"
      />
      <label className="ls-form__field" htmlFor={`${id}-name`}>
        <span className="ls-field-label">Name</span>
        <input id={`${id}-name`} className="ls-field" placeholder="Your name" autoComplete="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
      </label>
      <label className="ls-form__field" htmlFor={`${id}-email`}>
        <span className="ls-field-label">Email</span>
        <input id={`${id}-email`} className="ls-field" type="email" placeholder="your@email.com" autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
      </label>
      <label className="ls-form__field" htmlFor={`${id}-purpose`}>
        <span className="ls-field-label">Purpose</span>
        <select id={`${id}-purpose`} className="ls-field" value={form.purpose} onChange={(e) => setForm({ ...form, purpose: e.target.value })} required>
          <option value="" disabled>
            Select a purpose
          </option>
          {PURPOSES.map((p) => (
            <option key={p.value} value={p.value}>
              {p.label}
            </option>
          ))}
        </select>
      </label>
      <label className="ls-form__field" htmlFor={`${id}-message`}>
        <span className="ls-field-label">Message</span>
        <textarea id={`${id}-message`} className="ls-field" placeholder="Your message..." value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} required />
      </label>
      <button type="submit" className="ls-btn-strong ls-press" disabled={submitting}>
        <Icon name="arrow-right" size={17} />
        {submitting ? "Sending..." : "Send message"}
      </button>
    </form>
  );
}
