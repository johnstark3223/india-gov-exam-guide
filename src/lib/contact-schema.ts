import { z } from "zod";

export const CONTACT_SUBJECTS = ["General question", "Wrong date or correction", "Exam trip request", "Suggestion"] as const;

export const contactSchema = z.object({
  name: z.string().trim().min(1, "Enter your name").max(100),
  email: z.string().trim().email("Enter a valid email").max(255),
  phone: z.string().trim().max(20).regex(/^[0-9+ -]*$/, "Use digits only"),
  subject: z.string().trim().min(1).max(60),
  message: z.string().trim().min(1, "Write your message").max(3000),
  /** Hidden field a person leaves empty. */
  trap: z.string().max(200),
});

export type ContactInput = z.infer<typeof contactSchema>;
