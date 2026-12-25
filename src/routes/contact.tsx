import { createFileRoute } from "@tanstack/react-router";
import { Mail, MapPin, MessageCircle, Phone, Send } from "lucide-react";
import type { ReactNode } from "react";
import { ContactForm } from "@/components/contact-form";
import { SiteFooter } from "@/components/site-footer";
import { SocialLinks, TELEGRAM_URL, WHATSAPP_URL } from "@/components/social-links";
import { SITE } from "@/data/site";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/contact")({
  // "trip" opens the form with the trip built in the planner.
  validateSearch: (search: Record<string, unknown>): { topic?: "trip" } =>
    search["topic"] === "trip" ? { topic: "trip" } : {},
  staticData: { sitemap: true },
  head: () =>
    pageHead(
      "/contact",
      "Contact Us | GovtIndiaExam",
      "Contact GovtIndiaExam: send a message, find our address on the map, or reach us by email, WhatsApp or Telegram about government exam updates.",
    ),
  component: ContactPage,
});

const CARD = "rounded-2xl border border-border bg-card p-5 shadow-card sm:p-8";
const ROW = "grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3";

function Way({ icon, name, children }: { icon: ReactNode; name: string; children: ReactNode }) {
  return (
    <li className={ROW}>
      <span className="flex size-10 items-center justify-center rounded-lg bg-accent text-primary">
        {icon}
      </span>
      <span className="min-w-0">
        <span className="block text-xs text-muted-foreground">{name}</span>
        <span className="block text-sm font-semibold text-foreground">{children}</span>
      </span>
    </li>
  );
}

const A = "underline-offset-2 hover:text-primary hover:underline";

function ContactPage() {
  const { topic } = Route.useSearch();

  return (
    <>
      <main className="page-enter w-full flex-1 space-y-6 px-4 pt-8 sm:px-6 sm:pt-10 lg:px-10">
        <div className="border-l-4 border-primary pl-4">
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">Contact Us</h1>
          <p className="mt-1 text-sm text-muted-foreground sm:text-base">
            Found a wrong date, or have a question or suggestion? Write to us.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          <section aria-labelledby="contact-form" className={CARD}>
            <h2 id="contact-form" className="mb-5 text-lg font-bold tracking-tight text-foreground">
              Send us a message
            </h2>
            <ContactForm trip={topic === "trip"} />
          </section>

          <section aria-labelledby="contact-ways" className={`${CARD} space-y-6`}>
            <h2 id="contact-ways" className="text-lg font-bold tracking-tight text-foreground">
              Other ways to reach us
            </h2>
            <ul className="space-y-4">
              <Way icon={<MapPin className="size-5" />} name="Address">
                {SITE.address.map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </Way>
              <Way icon={<Mail className="size-5" />} name="Email">
                <a href={`mailto:${SITE.email}`} className={`${A} block truncate`}>
                  {SITE.email}
                </a>
              </Way>
              <Way icon={<Phone className="size-5" />} name="Phone">
                {SITE.phone}
              </Way>
              <Way icon={<MessageCircle className="size-5" />} name="WhatsApp">
                <a href={WHATSAPP_URL} target="_blank" rel="noreferrer" className={A}>
                  Join our channel
                </a>
              </Way>
              <Way icon={<Send className="size-5" />} name="Telegram">
                <a href={TELEGRAM_URL} target="_blank" rel="noreferrer" className={A}>
                  Join our channel
                </a>
              </Way>
            </ul>
            <SocialLinks />
          </section>
        </div>

        <section aria-labelledby="contact-map" className={CARD}>
          <h2 id="contact-map" className="text-lg font-bold tracking-tight text-foreground">
            Find us on the map
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">{SITE.address.slice(1).join(", ")}</p>
          <iframe
            title="GovtIndiaExam office on Google Maps"
            src={`https://www.google.com/maps?q=${encodeURIComponent(SITE.mapQuery)}&output=embed`}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="mt-4 aspect-[4/3] w-full rounded-xl border border-border sm:aspect-[21/9]"
          />
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
