"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { cn } from "@/lib/cn";

export const Modal = Dialog.Root;
export const ModalTrigger = Dialog.Trigger;

export function ModalContent({
  children,
  className,
  title,
}: {
  children: React.ReactNode;
  className?: string;
  title: string;
}) {
  return (
    <Dialog.Portal>
      <Dialog.Overlay className="fixed inset-0 z-[80] bg-[var(--ink)]/40 backdrop-blur-md" />
      <Dialog.Content
        aria-describedby={undefined}
        className={cn(
          "fixed left-1/2 top-1/2 z-[90] max-h-[90vh] w-[min(920px,92vw)] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-3xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6 shadow-[0_40px_120px_rgba(10,10,10,0.18)] focus:outline-none md:p-8",
          className,
        )}
      >
        <div className="mb-6 flex items-start justify-between gap-4">
          <Dialog.Title className="font-display text-2xl font-semibold tracking-tight text-[var(--ink)] md:text-3xl">
            {title}
          </Dialog.Title>
          <Dialog.Close
            aria-label="Close project details"
            className="grid size-10 place-items-center rounded-full border border-[var(--border)] text-[var(--muted)] transition hover:bg-[var(--panel)] hover:text-[var(--ink)]"
          >
            <X size={18} />
          </Dialog.Close>
        </div>
        {children}
      </Dialog.Content>
    </Dialog.Portal>
  );
}
