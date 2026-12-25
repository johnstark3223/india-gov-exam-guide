import { Link } from "@tanstack/react-router";
import { Calculator, Menu, Route } from "lucide-react";
import logo from "@/assets/govtexam-logo.png.asset.json";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export const NAV = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About Us" },
  { to: "/contact", label: "Contact Us" },
  { to: "/marks-calculator", label: "Marks Calculator" },
  { to: "/exam-trip-planner", label: "Trip Planner" },
] as const;

export function Brand() {
  return (
    <Link to="/" className="flex shrink-0 items-center" aria-label="GovtIndiaExam home">
      <img src={logo.url} alt="GovtIndiaExam" width={83} height={44} className="h-11 w-auto" />
    </Link>
  );
}

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-card/95 shadow-card backdrop-blur-sm">
      <div className="grid h-16 w-full grid-cols-[auto_minmax(0,1fr)] items-center gap-3 px-4 sm:px-6 lg:px-10">
        <Brand />
        <div className="flex items-center justify-end gap-2 lg:gap-3">
          <nav
            className="hidden items-center gap-0.5 rounded-full border border-border bg-background p-1 xl:flex"
            aria-label="Main"
          >
            {NAV.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                activeOptions={{ exact: true, includeSearch: false }}
                className="flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-semibold text-muted-foreground transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring data-[status=active]:bg-primary data-[status=active]:text-primary-foreground"
              >
                {n.to === "/marks-calculator" && <Calculator className="size-4" />}
                {n.to === "/exam-trip-planner" && <Route className="size-4" />}
                {n.label}
              </Link>
            ))}
          </nav>
          <span className="hidden h-6 w-px bg-border xl:block" aria-hidden />
          <nav className="flex items-center gap-2" aria-label="Account">
            <Button asChild variant="ghost" size="sm">
              <Link to="/login">Login</Link>
            </Button>
            <Button asChild size="sm" className="rounded-full px-4">
              <Link to="/register">Register</Link>
            </Button>
          </nav>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="icon" className="xl:hidden" aria-label="Menu">
                <Menu className="size-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52">
              {NAV.map((n) => (
                <DropdownMenuItem key={n.to} asChild>
                  <Link to={n.to}>{n.label}</Link>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
