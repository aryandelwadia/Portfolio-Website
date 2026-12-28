"use client";

import { useEffect, useRef, useState, type FormEvent, type RefObject } from "react";
import type { Signal } from "@/components/three/home/shared";
import { sendContactForm } from "@/lib/email";

/** Under 16px Safari on iPhones zooms into a field as soon as it is tapped. */
const field =
  "mt-1.5 w-full rounded-lg border border-white/25 bg-[#070b16]/75 px-3.5 py-2.5 text-[16px] text-white transition-colors md:text-[0.9375rem] pointer-coarse:text-[16px] placeholder:text-white/55 hover:border-white/45 focus:border-white focus:outline-2 focus:outline-offset-2 focus:outline-[var(--accent)]";

type State = { kind: "idle" | "sending" | "flying" | "sent" } | { kind: "error"; text: string };

type ContactFormProps = {
  signal: RefObject<Signal>;
  /** The dish on the hill is there to carry the message up. */
  flying: boolean;
};

/** Sends for real first; the pulse only leaves the dish once the message has gone. */
export function ContactForm({ signal, flying }: ContactFormProps) {
  const form = useRef<HTMLFormElement>(null);
  const [state, setState] = useState<State>({ kind: "idle" });

  // If the dish is never seen again (the visitor scrolled on), the note must not wait for it.
  useEffect(() => {
    if (state.kind !== "flying") return;
    const timer = window.setTimeout(() => setState({ kind: "sent" }), 9000);
    return () => window.clearTimeout(timer);
  }, [state.kind]);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form.current || state.kind === "sending") return;
    setState({ kind: "sending" });
    if (flying) {
      signal.current.phase = "aim";
      signal.current.time = 0;
    }
    const result = await sendContactForm(form.current);
    if (!result.ok) {
      signal.current.phase = "idle";
      setState({ kind: "error", text: result.error });
      return;
    }
    form.current.reset();
    if (!flying) {
      setState({ kind: "sent" });
      return;
    }
    signal.current.onDelivered = () => setState({ kind: "sent" });
    signal.current.phase = "fire";
    setState({ kind: "flying" });
  };

  const busy = state.kind === "sending";

  return (
    <form ref={form} onSubmit={onSubmit} className="pointer-events-auto mt-5 grid gap-3.5 text-sm md:mt-6 text-white/90">
      <div className="grid gap-3.5 sm:grid-cols-2 [@media(max-height:680px)]:grid-cols-2">
        <label>
          Your name
          <input name="user_name" type="text" autoComplete="name" className={field} />
        </label>
        <label>
          Email (required)
          <input name="user_email" type="email" autoComplete="email" required className={field} />
        </label>
      </div>
      <label>
        Message (required)
        <textarea name="user_message" rows={3} required className={`${field} block resize-none`} />
      </label>
      <div className="flex min-h-11 flex-wrap items-center gap-x-5 gap-y-2">
        <button
          type="submit"
          disabled={busy}
          data-cursor="Send"
          className="inline-flex h-11 items-center rounded-full bg-white px-6 text-sm font-semibold text-black transition-colors hover:bg-white/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] disabled:cursor-not-allowed disabled:bg-white/70"
        >
          {busy ? "Sending" : "Send message"}
        </button>
        <p aria-live="polite" className="max-w-[30ch] text-sm leading-snug">
          {state.kind === "flying" ? "On its way up." : null}
          {state.kind === "sent" ? "Message sent. I\u2019ll write back soon." : null}
          {state.kind === "error" ? <span className="text-[#ffb4a6]">{state.text}</span> : null}
        </p>
      </div>
    </form>
  );
}
