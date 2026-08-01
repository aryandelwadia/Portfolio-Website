"use client";

import { FormEvent, useRef, useState } from "react";
import { Send } from "lucide-react";
import { MagneticButton, MagneticShell } from "@/components/common/MagneticButton";
import { socials } from "@/constants/portfolio";
import { sendContactForm } from "@/lib/email";

/**
 * Contact content for the pinned 100vh black stage.
 * Each `data-pin-item` enters one-by-one while the panel is sticky.
 */
export function ContactSection() {
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const form = useRef<HTMLFormElement | null>(null);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setSuccess(false);
    if (!form.current) return;

    setSending(true);
    const result = await sendContactForm(form.current);
    setSending(false);

    if (result.ok) {
      setSuccess(true);
      form.current.reset();
      return;
    }

    setError(result.error);
  };

  return (
    <section id="contact" className="scroll-mt-28 py-16 md:py-20">
      <div className="mx-auto flex w-full max-w-6xl flex-col justify-center px-6">
        <div className="grid gap-10 lg:grid-cols-[0.88fr_1.12fr] lg:items-start">
          <div className="space-y-8">
            <div data-pin-item>
              <div className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.22em] text-[var(--muted-soft)]">
                <span className="accent-dot" />
                Contact
              </div>
              <h2 className="mt-4 max-w-3xl font-display text-3xl font-semibold leading-[1.05] tracking-tight text-[var(--ink)] md:text-5xl">
                Close the tabs.
                <br />
                Open the conversation.
              </h2>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-[var(--muted)]">
                Reach out for internships, developer roles, project collaboration, or a focused
                conversation about software.
              </p>
            </div>

            <div data-pin-item className="flex flex-wrap gap-3">
              {socials.map((social) => (
                <MagneticButton
                  key={social.label}
                  href={social.href}
                  label={social.label}
                  variant="ghost"
                  showArrow={false}
                  target="_blank"
                  rel="noopener noreferrer"
                  cursorLabel={social.label}
                  className="px-4 py-2 text-[var(--muted)] hover:text-[var(--ink)]"
                  icon={
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={social.image}
                      alt=""
                      width={17}
                      height={17}
                      className="size-[17px] object-contain"
                      loading="lazy"
                      decoding="async"
                    />
                  }
                />
              ))}
            </div>
          </div>

          <form
            ref={form}
            onSubmit={onSubmit}
            data-pin-item
            className="paper-card rounded-2xl p-5 md:p-6"
          >
            <div className="grid gap-4">
              <label className="grid gap-2">
                <span className="text-xs font-medium uppercase tracking-[0.16em] text-[var(--muted-soft)]">
                  Your name
                </span>
                <input
                  name="user_name"
                  type="text"
                  placeholder="Name"
                  className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-[var(--ink)] outline-none transition placeholder:text-[var(--muted-soft)] focus:border-[var(--accent)]"
                />
              </label>
              <label className="grid gap-2">
                <span className="text-xs font-medium uppercase tracking-[0.16em] text-[var(--muted-soft)]">
                  Email address
                </span>
                <input
                  name="user_email"
                  type="email"
                  required
                  placeholder="you@example.com"
                  className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-[var(--ink)] outline-none transition placeholder:text-[var(--muted-soft)] focus:border-[var(--accent)]"
                />
              </label>
              <label className="grid gap-2">
                <span className="text-xs font-medium uppercase tracking-[0.16em] text-[var(--muted-soft)]">
                  Message
                </span>
                <textarea
                  name="user_message"
                  rows={6}
                  required
                  placeholder="Share the context, role, project, or idea."
                  className="resize-none rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-[var(--ink)] outline-none transition placeholder:text-[var(--muted-soft)] focus:border-[var(--accent)]"
                />
              </label>
            </div>
            <MagneticShell className="mt-5 block w-full">
              <button
                type="submit"
                disabled={sending}
                className="group inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--ink)] px-6 py-3.5 text-sm font-medium text-[var(--bg)] transition-all duration-300 hover:bg-[var(--accent)] hover:!text-white active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
                data-cursor="Send"
              >
                {sending ? "Sending" : "Send Message"}
                <Send
                  size={16}
                  className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </button>
            </MagneticShell>
            <div className="mt-4 min-h-6 text-sm font-medium" aria-live="polite">
              {success && <span className="text-[var(--accent)]">Message sent successfully.</span>}
              {error && <span className="text-red-600">{error}</span>}
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
