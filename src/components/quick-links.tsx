import {
  ArrowUpRight,
  FileImage,
  FileSpreadsheet,
  Files,
  ImageDown,
  Minimize2,
  Scaling,
} from "lucide-react";
import type { ReactNode } from "react";

// Free outside tools people need while filling forms. Open in a new tab.
const TOOLS: { name: string; use: string; href: string; icon: ReactNode }[] = [
  {
    name: "Photo & Signature Resize",
    use: "Fit the form's size",
    href: "https://www.iloveimg.com/resize-image",
    icon: <Scaling className="size-5" />,
  },
  {
    name: "Image Compressor",
    use: "Bring photos under the KB limit",
    href: "https://www.iloveimg.com/compress-image",
    icon: <ImageDown className="size-5" />,
  },
  {
    name: "JPG to PDF",
    use: "Turn scans into one PDF",
    href: "https://www.ilovepdf.com/jpg_to_pdf",
    icon: <FileImage className="size-5" />,
  },
  {
    name: "Compress PDF",
    use: "Make certificates smaller",
    href: "https://www.ilovepdf.com/compress_pdf",
    icon: <Minimize2 className="size-5" />,
  },
  {
    name: "Merge PDF",
    use: "Join documents together",
    href: "https://www.ilovepdf.com/merge_pdf",
    icon: <Files className="size-5" />,
  },
  {
    name: "PDF to Excel",
    use: "Open result lists as a sheet",
    href: "https://www.ilovepdf.com/pdf_to_excel",
    icon: <FileSpreadsheet className="size-5" />,
  },
];

export function FreeTools() {
  return (
    <section aria-labelledby="free-tools-title">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="free-tools-title" className="text-lg font-bold tracking-tight text-foreground">
          Free tools for filling forms
        </h2>
        <p className="hidden text-sm text-muted-foreground sm:block">Open in a new tab</p>
      </div>
      <ul className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        {TOOLS.map((t) => (
          <li key={t.name}>
            <a
              href={t.href}
              target="_blank"
              rel="noreferrer"
              className="group flex h-full flex-col rounded-xl border border-border bg-card p-4 shadow-card transition-colors hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <span className="flex items-center justify-between">
                <span className="flex size-10 items-center justify-center rounded-lg bg-accent text-primary">
                  {t.icon}
                </span>
                <ArrowUpRight className="size-4 text-muted-foreground transition-colors group-hover:text-primary" />
              </span>
              <span className="mt-3 text-sm font-semibold leading-snug text-foreground">
                {t.name}
              </span>
              <span className="mt-0.5 text-xs text-muted-foreground">{t.use}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
