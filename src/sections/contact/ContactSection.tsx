"use client";

import Image from "next/image";
import Link from "next/link";
import { FormEvent, useRef, useState } from "react";
import { Send } from "lucide-react";
import { FadeIn } from "@/components/animations/FadeIn";
import { SectionHeading } from "@/components/common/SectionHeading";
import { socials } from "@/constants/portfolio";
import { sendContactForm } from "@/lib/email";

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
    <section id="contact" className="mx-auto max-w-6xl scroll-mt-28 px-6 py-20 md:py-32">
      <FadeIn>
        <div className="paper-card relative overflow-hidden rounded-[2rem] px-6 py-10 md:px-10 md:py-16">
          <div className="pointer-events-none absolute inset-0 opacity-70 [background:radial-gradient(500px_circle_at_80%_0%,rgba(37,99,235,0.08),transparent_60%)]" />
          <div className="relative grid gap-10 lg:grid-cols-[0.88fr_1.12fr] lg:items-start">
            <div>
              <SectionHeading
                eyebrow="Contact"
                title={
                  <>
                    Close the tabs.
                    <br />
                    Open the conversation.
                  </>
                }
                description="Reach out for internships, developer roles, project collaboration, or a focused conversation about software and motorsport."
              />
              <div className="mt-8 flex flex-wrap gap-3">
                {socials.map((social) => (
                  <Link
                    key={social.label}
                    href={social.href}
                    className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-white px-4 py-2 text-sm font-medium text-[var(--muted)] transition hover:border-[var(--ink)]/20 hover:text-[var(--ink)]"
                    data-cursor={social.label}
                  >
                    <Image src={social.image} alt="" width={17} height={17} className="rounded-sm" />
                    {social.label}
                  </Link>
                ))}
              </div>
            </div>

            <form
              ref={form}
              onSubmit={onSubmit}
              className="rounded-2xl border border-[var(--border)] bg-white p-5 md:p-6"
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
              <button
                type="submit"
                disabled={sending}
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--ink)] px-6 py-3 text-sm font-medium !text-white transition hover:bg-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-60"
                data-cursor="Send"
              >
                {sending ? "Sending" : "Send Message"}
                <Send size={16} />
              </button>
              <div className="mt-4 min-h-6 text-sm font-medium" aria-live="polite">
                {success && <span className="text-[var(--accent)]">Message sent successfully.</span>}
                {error && <span className="text-red-600">{error}</span>}
              </div>
            </form>
          </div>
        </div>
      </FadeIn>
    </section>
  );
}
