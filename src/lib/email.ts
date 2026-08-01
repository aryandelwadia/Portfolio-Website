import emailjs from "@emailjs/browser";

export type ContactFormResult =
  | { ok: true }
  | { ok: false; error: string };

export function isEmailConfigured() {
  return Boolean(
    process.env.NEXT_PUBLIC_SERVICE_ID &&
      process.env.NEXT_PUBLIC_TEMPLATE_ID &&
      process.env.NEXT_PUBLIC_PUBLIC_KEY,
  );
}

export async function sendContactForm(form: HTMLFormElement): Promise<ContactFormResult> {
  const formData = new FormData(form);
  const email = String(formData.get("user_email") || "").trim();
  const message = String(formData.get("user_message") || "").trim();

  if (!email || !message) {
    return { ok: false, error: "Add your email and message before sending." };
  }

  if (!isEmailConfigured()) {
    return { ok: false, error: "Email service is not configured yet." };
  }

  try {
    await emailjs.sendForm(
      process.env.NEXT_PUBLIC_SERVICE_ID!,
      process.env.NEXT_PUBLIC_TEMPLATE_ID!,
      form,
      { publicKey: process.env.NEXT_PUBLIC_PUBLIC_KEY! },
    );
    return { ok: true };
  } catch (error) {
    console.error(error);
    return { ok: false, error: "Message failed to send. Please try again." };
  }
}
