import { Link } from "@tanstack/react-router";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import type { ReactNode } from "react";
import logo from "@/assets/govtexam-logo.png.asset.json";
import { SocialLinks, WHATSAPP_URL } from "@/components/social-links";
import { SITE } from "@/data/site";

const LINK = "text-sm text-footer-muted transition-colors hover:text-footer-foreground";

function Column({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <h2 className="text-xs font-bold uppercase tracking-wider text-footer-foreground">{title}</h2>
      <ul className="mt-4 space-y-2.5">{children}</ul>
    </div>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-16 bg-footer text-footer-foreground">
      <div className="w-full px-4 py-12 sm:px-6 lg:px-10">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.4fr)_repeat(3,minmax(0,1fr))_minmax(0,1.3fr)]">
          <div className="space-y-4 sm:col-span-2 lg:col-span-1">
            <Link
              to="/"
              aria-label="GovtIndiaExam home"
              className="inline-flex rounded-xl bg-card px-3 py-2"
            >
              <img src={logo.url} alt="GovtIndiaExam" width={83} height={44} loading="lazy" className="h-10 w-auto" />
            </Link>
            <p className="max-w-xs text-sm text-footer-muted">
              Government exam forms, admit cards, answer keys and results, with free tools for every
              aspirant.
            </p>
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-lg bg-card px-4 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-accent"
            >
              <MessageCircle className="size-4" />
              Join on WhatsApp
            </a>
          </div>

          <Column title="Exam updates">
            <li><Link to="/" className={LINK}>Online Forms</Link></li>
            <li><Link to="/" search={{ tab: "admit" }} className={LINK}>Admit Cards</Link></li>
            <li><Link to="/" search={{ tab: "key" }} className={LINK}>Answer Keys</Link></li>
            <li><Link to="/" search={{ tab: "result" }} className={LINK}>Results</Link></li>
          </Column>

          <Column title="Tools">
            <li><Link to="/marks-calculator" className={LINK}>Marks Calculator</Link></li>
            <li><Link to="/exam-trip-planner" className={LINK}>Exam Trip Planner</Link></li>
          </Column>

          <Column title="Company">
            <li><Link to="/about" className={LINK}>About Us</Link></li>
            <li><Link to="/contact" className={LINK}>Contact Us</Link></li>
            <li><Link to="/disclaimer" className={LINK}>Disclaimer</Link></li>
            <li><Link to="/privacy-policy" className={LINK}>Privacy Policy</Link></li>
          </Column>

          <Column title="Reach us">
            <li className="grid grid-cols-[auto_minmax(0,1fr)] gap-2.5 text-sm text-footer-muted">
              <MapPin className="mt-0.5 size-4 shrink-0" />
              <span>{SITE.address.slice(1).join(", ")}</span>
            </li>
            <li className="grid grid-cols-[auto_minmax(0,1fr)] gap-2.5">
              <Mail className="mt-0.5 size-4 shrink-0 text-footer-muted" />
              <a href={`mailto:${SITE.email}`} className={`${LINK} truncate`}>{SITE.email}</a>
            </li>
            <li className="grid grid-cols-[auto_minmax(0,1fr)] gap-2.5 text-sm text-footer-muted">
              <Phone className="mt-0.5 size-4 shrink-0" />
              <span>{SITE.phone}</span>
            </li>
          </Column>
        </div>

        <div className="mt-10 grid gap-4 border-t border-footer-muted/30 pt-6 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
          <p className="text-xs text-footer-muted">
            © 2026 GovtIndiaExam. Not a government website. Always confirm with the official notice.
          </p>
          <SocialLinks />
        </div>
      </div>
    </footer>
  );
}
