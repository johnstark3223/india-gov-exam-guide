import { createServerFn } from "@tanstack/react-start";
import { contactSchema } from "./contact-schema";

/** Saves a Contact Us message, then emails the project's owner about it. */
export const submitContact = createServerFn({ method: "POST" })
  .inputValidator((d) => contactSchema.parse(d))
  .handler(async ({ data }) => {
    const { name, email, phone, subject, message, trap } = data;
    const id = crypto.randomUUID();
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin
      .from("contact_submissions")
      .insert({ id, name, email, phone: phone || null, subject, message });
    if (error) {
      console.error("contact form insert failed", error.message);
      return { ok: false };
    }
    if (trap) return { ok: true }; // a bot: stored, not emailed
    const { notifyOwner } = await import("@lovable.dev/email-js");
    await notifyOwner(
      {
        subject: "New Contact Us message on GovtIndiaExam",
        text: `Subject: ${subject}\nName: ${name}\nEmail: ${email}\nPhone: ${phone || "not given"}\n\n${message}`,
        replyTo: email,
      },
      { apiKey: process.env["LOVABLE_API_KEY"], idempotencyKey: `contact-${id}` },
    );
    return { ok: true };
  });
