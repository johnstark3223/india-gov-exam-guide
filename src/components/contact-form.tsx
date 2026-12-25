import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { submitContact } from "@/lib/contact.functions";
import { CONTACT_SUBJECTS, contactSchema, type ContactInput } from "@/lib/contact-schema";
import { TRIP_REQUEST_KEY } from "@/lib/trip-storage";

const EMPTY: ContactInput = {
  name: "",
  email: "",
  phone: "",
  subject: CONTACT_SUBJECTS[0],
  message: "",
  trap: "",
};

export function ContactForm({ trip }: { trip: boolean }) {
  const [form, setForm] = useState<ContactInput>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof ContactInput, string>>>({});
  const send = useServerFn(submitContact);
  const mutation = useMutation({ mutationFn: (data: ContactInput) => send({ data }) });
  const set = (patch: Partial<ContactInput>) => setForm((f) => ({ ...f, ...patch }));

  // Opened from the trip planner: start the message with the trip the visitor built.
  useEffect(() => {
    if (!trip) return;
    let summary = "";
    try {
      summary = window.sessionStorage.getItem(TRIP_REQUEST_KEY) ?? "";
    } catch {
      summary = "";
    }
    setForm((f) => ({ ...f, subject: "Exam trip request", message: f.message || summary }));
  }, [trip]);

  if (mutation.data?.ok) {
    return (
      <div role="status" className="rounded-xl border border-border bg-success-soft p-6 text-center">
        <CheckCircle2 className="mx-auto size-8 text-success" />
        <p className="mt-3 text-base font-bold text-foreground">Message sent</p>
        <p className="mt-1 text-sm text-muted-foreground">Thank you. We have your message.</p>
        <Button
          variant="outline"
          className="mt-4"
          onClick={() => {
            setForm(EMPTY);
            mutation.reset();
          }}
        >
          Send another message
        </Button>
      </div>
    );
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = contactSchema.safeParse(form);
    if (!parsed.success) {
      const next: Partial<Record<keyof ContactInput, string>> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof ContactInput;
        next[key] ??= issue.message;
      }
      setErrors(next);
      return;
    }
    setErrors({});
    mutation.mutate(parsed.data);
  }

  const failed = mutation.isError || mutation.data?.ok === false;

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="c-name">Your name</Label>
          <Input id="c-name" autoComplete="name" maxLength={100} value={form.name} onChange={(e) => set({ name: e.target.value })} aria-invalid={Boolean(errors.name)} className="bg-background" />
          {errors.name && <p className="text-xs font-medium text-destructive">{errors.name}</p>}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="c-email">Email</Label>
          <Input id="c-email" type="email" autoComplete="email" maxLength={255} value={form.email} onChange={(e) => set({ email: e.target.value })} aria-invalid={Boolean(errors.email)} className="bg-background" />
          {errors.email && <p className="text-xs font-medium text-destructive">{errors.email}</p>}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="c-phone">Phone (optional)</Label>
          <Input id="c-phone" type="tel" autoComplete="tel" maxLength={20} value={form.phone} onChange={(e) => set({ phone: e.target.value })} aria-invalid={Boolean(errors.phone)} className="bg-background" />
          {errors.phone && <p className="text-xs font-medium text-destructive">{errors.phone}</p>}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="c-subject">Subject</Label>
          <Select value={form.subject} onValueChange={(subject) => set({ subject })}>
            <SelectTrigger id="c-subject" className="bg-background">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {CONTACT_SUBJECTS.map((s) => (
                <SelectItem key={s} value={s}>
                  {s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="c-message">Message</Label>
        <Textarea id="c-message" rows={6} maxLength={3000} value={form.message} onChange={(e) => set({ message: e.target.value })} aria-invalid={Boolean(errors.message)} className="bg-background" />
        {errors.message && <p className="text-xs font-medium text-destructive">{errors.message}</p>}
      </div>
      {/* Hidden from people; bots fill it. */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        value={form.trap}
        onChange={(e) => set({ trap: e.target.value })}
        className="hidden"
      />
      {failed && (
        <p role="alert" className="text-sm font-medium text-destructive">
          Your message was not sent. Please try again.
        </p>
      )}
      <Button type="submit" size="lg" disabled={mutation.isPending}>
        {mutation.isPending ? <Loader2 className="animate-spin" /> : <Send />}
        Send message
      </Button>
    </form>
  );
}
