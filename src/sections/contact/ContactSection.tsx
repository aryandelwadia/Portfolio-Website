"use client";

import { FormEvent, useRef, useState } from "react";
import { siteConfig } from "@/constants/portfolio";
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
    <section
      id="contact"
      className="mx-auto flex min-h-[100vh] w-full max-w-7xl scroll-mt-28 flex-col justify-center px-6 py-16 md:py-20"
    >
      <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,40rem)_1fr] lg:gap-16 xl:grid-cols-[minmax(0,44rem)_1fr]">
        <div className="order-2 lg:order-1">
          <form
            ref={form}
            onSubmit={onSubmit}
            className="rounded-[2rem] bg-white p-6 text-neutral-900 shadow-[0_24px_80px_rgba(0,0,0,0.35)] sm:p-8"
          >
            <p className="font-display text-sm font-semibold tracking-tight">{siteConfig.brand}</p>
            <h3 className="mt-6 font-display text-3xl font-semibold leading-[1.1] tracking-tight sm:text-4xl">
              Have a project <span className="font-medium text-neutral-500">in mind?</span>
            </h3>

            <div className="mt-8 grid gap-4">
              <label className="grid gap-2">
                <span className="text-xs font-medium text-neutral-500">Your name</span>
                <input
                  name="user_name"
                  type="text"
                  autoComplete="name"
                  className="rounded-2xl bg-neutral-100 px-4 py-3.5 text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:ring-2 focus:ring-neutral-900/10"
                />
              </label>
              <label className="grid gap-2">
                <span className="text-xs font-medium text-neutral-500">E-mail*</span>
                <input
                  name="user_email"
                  type="email"
                  autoComplete="email"
                  required
                  className="rounded-2xl bg-neutral-100 px-4 py-3.5 text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:ring-2 focus:ring-neutral-900/10"
                />
              </label>
              <label className="grid gap-2">
                <span className="text-xs font-medium text-neutral-500">Message*</span>
                <textarea
                  name="user_message"
                  rows={5}
                  required
                  className="resize-none rounded-2xl bg-neutral-100 px-4 py-3.5 text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:ring-2 focus:ring-neutral-900/10"
                />
              </label>
            </div>

            <button
              type="submit"
              disabled={sending}
              className="mt-6 inline-flex w-full items-center justify-center rounded-full bg-neutral-950 px-6 py-3.5 text-sm font-medium text-white transition hover:bg-neutral-800 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
              data-cursor="Send"
            >
              {sending ? "Sending" : "Send Message"}
            </button>

            <div className="mt-4 min-h-6 text-sm font-medium" aria-live="polite">
              {success && <span className="text-emerald-600">Message sent successfully.</span>}
              {error && <span className="text-red-600">{error}</span>}
            </div>
          </form>
        </div>

        <div className="order-1 lg:order-2">
          <h2 className="font-display text-[clamp(4rem,14vw,9rem)] font-bold leading-[0.9] tracking-[-0.06em] text-[var(--ink)]">
            Contact.
          </h2>
          <p className="mt-6 max-w-md text-base leading-relaxed text-[var(--muted)] md:text-lg">
            Open to developer roles and collaboration. If you have an opening, a
            project, or just want to talk software — write me.
          </p>
          <a
            href={`mailto:${siteConfig.email}`}
            className="mt-5 inline-block text-sm text-[var(--accent-soft)] transition hover:text-white"
          >
            {siteConfig.email}
          </a>
        </div>
      </div>
    </section>
  );
}
