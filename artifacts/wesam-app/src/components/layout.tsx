import { Link, useLocation } from "wouter";
import wesamLogo from "@assets/1780143513494_1780143677862.png";
import { ReactNode, useState } from "react";
import { Menu, X } from "lucide-react";

const NAV_LINKS = [
  { href: "/cars", label: "السيارات" },
  { href: "/branches", label: "الفروع" },
  { href: "/customers", label: "العملاء" },
  { href: "/training", label: "ألعاب" },
  { href: "/admin", label: "الإدارة" },
];

export function Layout({ children }: { children: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [location] = useLocation();

  return (
    <div dir="rtl" className="min-h-screen bg-background text-foreground flex flex-col font-sans">
      <header className="sticky top-0 z-50 w-full border-b bg-primary shadow-sm">
        <div className="container mx-auto flex h-[72px] items-center px-4">
          <Link href="/" className="flex items-center" data-testid="link-home-logo">
            <img src={wesamLogo} alt="Wesam Logo" className="h-14 w-14 object-cover rounded-xl" />
          </Link>
          <div className="flex-1" />

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-1 text-sm font-medium text-primary-foreground/90">
            {NAV_LINKS.map((link) => {
              const isActive = location === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-3 py-1.5 rounded-md transition-colors ${
                    isActive
                      ? "bg-primary-foreground/15 text-primary-foreground"
                      : "hover:text-secondary hover:bg-primary-foreground/10"
                  }`}
                  data-testid={`nav-${link.href.slice(1)}`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Mobile menu button */}
          <button
            className="md:hidden text-primary-foreground p-2 rounded-md hover:bg-primary-foreground/10 transition-colors"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="القائمة"
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile nav dropdown */}
        {mobileOpen && (
          <div className="md:hidden border-t border-primary-foreground/10 bg-primary">
            <nav className="container mx-auto px-4 py-3 flex flex-col gap-1">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="text-primary-foreground/90 hover:text-secondary py-2 px-3 rounded-md hover:bg-primary-foreground/10 transition-colors text-sm font-medium"
                  onClick={() => setMobileOpen(false)}
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>
        )}
      </header>

      <main className="flex-1 container mx-auto p-4 md:p-8">
        {children}
      </main>
    </div>
  );
}
