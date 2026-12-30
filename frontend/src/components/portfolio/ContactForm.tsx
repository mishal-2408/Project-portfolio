"use client";

import { useState, type FormEvent } from "react";
import { AlertCircle, Check, CheckCircle2, Copy, Mail, Send } from "lucide-react";
import { TechLogoIcon } from "@/components/portfolio/TechLogo";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import type { ProfileData } from "@/types/portfolio";

interface FormErrors {
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
}

interface ContactFormProps {
  profile?: ProfileData | null;
}

export function ContactForm({ profile }: ContactFormProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // Hidden honeypot anti-spam field
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedMsg, setSubmittedMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const publicEmail = profile?.email ?? "";

  const validate = (): FormErrors => {
    const next: FormErrors = {};
    if (name.trim().length < 2) next.name = "Please enter your name (at least 2 characters).";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = "Please enter a valid email address.";
    }
    if (subject.trim().length < 3) next.subject = "Please enter a short subject.";
    if (message.trim().length < 15) {
      next.message = "Please enter a message of at least 15 characters.";
    }
    return next;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitError(null);
    setSubmittedMsg(null);

    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      const response = await fetch("/api/public/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          subject: subject.trim(),
          message: message.trim(),
          website,
        }),
      });

      const json = (await response.json().catch(() => null)) as
        | { data?: { received?: boolean }; error?: { message?: string } }
        | null;

      if (!response.ok) {
        setSubmitError(
          json?.error?.message ??
            "Could not send your message right now. Please try again later.",
        );
        return;
      }

      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
      setWebsite("");
      setSubmittedMsg(
        "Your message has been received and stored privately. Thank you for reaching out!",
      );
    } catch {
      setSubmitError(
        "Network error while sending your message. Please verify connectivity or email directly.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const copyEmail = async () => {
    if (!publicEmail) return;
    try {
      await navigator.clipboard.writeText(publicEmail);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-soft-white/15 bg-navy/70 px-3.5 py-2.5 text-sm text-soft-white placeholder:text-silver/45 transition-colors focus:border-sky-accent/70 focus:outline-none";

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="space-y-4 lg:col-span-5">
        <Card accent="sky" className="space-y-4">
          <h2 className="text-base font-semibold text-soft-white">
            Direct Contact
          </h2>
          <p className="text-sm leading-relaxed text-silver">
            Open to discussing internships, collaborations, full-stack builds,
            and AI/ML projects.
          </p>

          {publicEmail && (
            <div className="space-y-2 rounded-xl border border-soft-white/10 bg-navy/60 p-3.5">
              <p className="text-[11px] font-medium tracking-wide text-silver/70 uppercase">
                Public Email
              </p>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <a
                  href={`mailto:${publicEmail}`}
                  className="inline-flex items-center gap-2 text-sm font-medium text-sky-accent hover:underline"
                >
                  <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {publicEmail}
                </a>
                <button
                  type="button"
                  onClick={() => void copyEmail()}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-soft-white/15 bg-slate-panel px-2.5 py-1 text-xs text-silver transition-colors hover:border-sky-accent/50 hover:text-soft-white"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-sky-accent" aria-hidden="true" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      Copy
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {profile && profile.socials.length > 0 && (
            <div className="space-y-2 border-t border-soft-white/10 pt-4">
              <p className="text-xs font-medium text-silver/75">Social Profiles</p>
              <div className="flex flex-wrap gap-2">
                {profile.socials.map((social) => (
                  <a
                    key={social.id}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-soft-white/15 bg-navy/60 px-3 py-2 text-xs font-medium text-soft-white transition-colors hover:border-sky-accent/50"
                  >
                    <TechLogoIcon iconSlug={social.icon} size={14} />
                    {social.label}
                  </a>
                ))}
              </div>
            </div>
          )}
        </Card>
      </div>

      <Card className="lg:col-span-7">
        <form onSubmit={(e) => void handleSubmit(e)} noValidate className="space-y-4">
          {/* Hidden honeypot anti-spam trap */}
          <div className="sr-only" aria-hidden="true">
            <label htmlFor="contact-website">Leave this field empty</label>
            <input
              id="contact-website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="contact-name"
                className="text-xs font-medium text-soft-white"
              >
                Name
              </label>
              <input
                id="contact-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                autoComplete="name"
                aria-invalid={Boolean(errors.name)}
                className={inputClass}
              />
              {errors.name && (
                <p className="flex items-center gap-1 text-xs text-amber-highlight">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  {errors.name}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="contact-email"
                className="text-xs font-medium text-soft-white"
              >
                Email
              </label>
              <input
                id="contact-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                aria-invalid={Boolean(errors.email)}
                className={inputClass}
              />
              {errors.email && (
                <p className="flex items-center gap-1 text-xs text-amber-highlight">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  {errors.email}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="contact-subject"
              className="text-xs font-medium text-soft-white"
            >
              Subject
            </label>
            <input
              id="contact-subject"
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Internship opportunity, collaboration, or question"
              aria-invalid={Boolean(errors.subject)}
              className={inputClass}
            />
            {errors.subject && (
              <p className="flex items-center gap-1 text-xs text-amber-highlight">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {errors.subject}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="contact-message"
              className="text-xs font-medium text-soft-white"
            >
              Message
            </label>
            <textarea
              id="contact-message"
              rows={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write your message..."
              aria-invalid={Boolean(errors.message)}
              className={inputClass}
            />
            {errors.message && (
              <p className="flex items-center gap-1 text-xs text-amber-highlight">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {errors.message}
              </p>
            )}
          </div>

          {submitError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-amber-highlight/35 bg-amber-highlight/10 px-4 py-3 text-xs leading-relaxed text-amber-highlight"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{submitError}</span>
            </div>
          )}

          {submittedMsg && (
            <div
              role="status"
              aria-live="polite"
              className="flex items-start gap-2 rounded-xl border border-sky-accent/35 bg-sky-accent/10 px-4 py-3 text-xs leading-relaxed text-sky-accent"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{submittedMsg}</span>
            </div>
          )}

          <Button type="submit" variant="primary" size="lg" disabled={submitting}>
            <Send className="h-4 w-4" aria-hidden="true" />
            {submitting ? "Sending..." : "Send Message"}
          </Button>
        </form>
      </Card>
    </div>
  );
}
