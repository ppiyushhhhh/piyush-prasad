import { useState, useEffect } from "react";
import { useRouterState } from "@tanstack/react-router";
import { GITHUB } from "@/lib/site";
import { Github, FileText, Menu, X, Search } from "lucide-react";
import { isStaging } from "@/lib/staging.guard";
import brandLogo from "@/assets/piyush-logo.png";

interface NavItem {
  id: string;
  label: string;
  href: string;
  isExternalPage?: boolean;
}

const SECTION_IDS = ["hero", "projects", "experience", "skills", "certifications", "contact"];

const NAV_ITEMS: NavItem[] = [
  { id: "hero", label: "Home", href: "/#hero" },
  { id: "projects", label: "Projects", href: "/#projects" },
  { id: "experience", label: "Experience", href: "/#experience" },
  { id: "skills", label: "Skills", href: "/#skills" },
  { id: "certifications", label: "Certifications", href: "/#certifications" },
  { id: "contact", label: "Contact", href: "/#contact" },
];

export function Navigation() {
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState("hero");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isHome = pathname === "/" || pathname === "";
  const isGithub = pathname === "/github";
  const isProjects = pathname.startsWith("/projects");

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Initial hash sync on home page mount / hash change
  useEffect(() => {
    if (!isHome || typeof window === "undefined") return;

    const scrollToHash = () => {
      const hash = window.location.hash.replace(/^#/, "");
      if (hash && SECTION_IDS.includes(hash)) {
        setActiveSection(hash);
        const el = document.getElementById(hash);
        if (el) {
          const headerOffset = 80;
          const elementPosition = el.getBoundingClientRect().top + window.scrollY;
          const offsetPosition = Math.max(0, elementPosition - headerOffset);
          window.scrollTo({
            top: offsetPosition,
            behavior: "smooth",
          });
        }
      }
    };

    const timer = setTimeout(scrollToHash, 60);
    window.addEventListener("hashchange", scrollToHash);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("hashchange", scrollToHash);
    };
  }, [isHome]);

  useEffect(() => {
    if (!isHome) {
      if (isProjects) {
        setActiveSection("projects");
      } else if (isGithub) {
        setActiveSection("github");
      }
      return;
    }

    const handleScrollSpy = () => {
      // Near top: Hero
      if (window.scrollY < 80) {
        setActiveSection("hero");
        return;
      }

      // Bottom of page: Contact
      const scrollBottom = window.innerHeight + window.scrollY;
      const totalHeight = document.documentElement.scrollHeight;
      if (scrollBottom >= totalHeight - 60) {
        setActiveSection("contact");
        return;
      }

      // Focal reading line: 35% down the viewport (where visitor attention rests)
      const focalPoint = Math.min(320, window.innerHeight * 0.35);

      // 1. Primary check: Which section currently spans across the focal line?
      for (const id of SECTION_IDS) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= focalPoint && rect.bottom > focalPoint) {
          setActiveSection(id);
          return;
        }
      }

      // 2. Interstitial / reading zone fallback (e.g. browsing blog cards or rapid scrolling):
      // Highlight the section whose header most recently crossed the reading focal point
      let lastPassed = SECTION_IDS[0];
      for (const id of SECTION_IDS) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= focalPoint) {
          lastPassed = id;
        }
      }
      setActiveSection(lastPassed);
    };

    handleScrollSpy();
    window.addEventListener("scroll", handleScrollSpy, { passive: true });
    window.addEventListener("resize", handleScrollSpy, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScrollSpy);
      window.removeEventListener("resize", handleScrollSpy);
    };
  }, [isHome, isGithub, isProjects]);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, item: NavItem) => {
    if (mobileMenuOpen) {
      setMobileMenuOpen(false);
    }

    if (item.isExternalPage) return;

    if (isHome) {
      e.preventDefault();
      setActiveSection(item.id);

      const el = document.getElementById(item.id);
      if (el) {
        const headerOffset = 80;
        const elementPosition = el.getBoundingClientRect().top + window.scrollY;
        const offsetPosition = Math.max(0, elementPosition - headerOffset);

        window.scrollTo({
          top: offsetPosition,
          behavior: "smooth",
        });

        if (window.history.pushState) {
          window.history.pushState(null, "", `#${item.id}`);
        }
      }
    }
  };

  // Close mobile menu on resize to desktop
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024 && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [mobileMenuOpen]);

  // Lock body scroll & support Escape dismissal when mobile menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = "hidden";
      const onKeyDown = (e: KeyboardEvent) => {
        if (e.key === "Escape") setMobileMenuOpen(false);
      };
      window.addEventListener("keydown", onKeyDown);
      return () => {
        document.body.style.overflow = "";
        window.removeEventListener("keydown", onKeyDown);
      };
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen]);

  const getItemHref = (item: NavItem) => {
    if (item.isExternalPage) {
      return item.href;
    }
    if (isHome) {
      return `#${item.id}`;
    }
    if (item.id === "projects" && isProjects && pathname !== "/projects") {
      return "/projects";
    }
    return item.href;
  };

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
          scrolled || mobileMenuOpen
            ? "border-b border-border bg-background/95 backdrop-blur-md"
            : "border-b border-transparent bg-transparent"
        }`}
      >
        <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-3 px-4 py-3 sm:px-6 md:px-10">
          {/* Identity: Personal Logo + Name + Optional Staging Badge */}
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <a
              href={isHome ? "#hero" : "/#hero"}
              className="group flex min-w-0 items-center gap-2.5 sm:gap-3 transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 rounded-[6px]"
              aria-label="Piyush Prasad — Cloud & DevOps Engineer home"
            >
              <div className="flex h-10 shrink-0 items-center justify-center rounded-[8px] border border-border bg-surface px-2.5 shadow-2xs transition-colors group-hover:border-accent">
                <img
                  src={brandLogo}
                  alt="Piyush Prasad"
                  className="h-6 w-auto object-contain"
                  onError={(e) => {
                    const target = e.currentTarget;
                    target.style.display = "none";
                    if (target.parentElement) {
                      target.parentElement.innerHTML =
                        '<span class="mono font-bold text-accent text-xs">PP</span>';
                    }
                  }}
                />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-sm font-bold tracking-tight text-text leading-tight">
                  Piyush Prasad
                </span>
                <span className="text-xs text-text-muted leading-tight">Cloud &amp; DevOps</span>
              </div>
            </a>

            {isStaging && (
              <div
                className="mono inline-flex items-center gap-1.5 border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 text-xs font-bold tracking-widest text-amber-700 select-none shadow-2xs"
                title="Staging Test Environment (Local / test.piyushprasad.in)"
                role="status"
                aria-label="Staging environment active"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse" />
                <span>STAGING</span>
              </div>
            )}
          </div>

          {/* Desktop Navigation: Logo | Projects | Experience | Skills | Certifications | Contact | GitHub | View Résumé */}
          <nav className="hidden items-center gap-5 xl:gap-6 lg:flex" aria-label="Main Navigation">
            {NAV_ITEMS.map((item) => {
              const isActive = isProjects
                ? item.id === "projects"
                : isGithub
                  ? item.id === "github"
                  : isHome && activeSection === item.id;

              return (
                <a
                  key={item.id}
                  href={getItemHref(item)}
                  onClick={(e) => handleNavClick(e, item)}
                  aria-current={isActive ? "page" : undefined}
                  className={`relative whitespace-nowrap py-1 text-sm font-medium transition-colors rounded-[6px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 ${
                    isActive ? "text-accent font-semibold" : "text-text-muted hover:text-text"
                  }`}
                >
                  {item.label}
                  <span
                    aria-hidden="true"
                    className={`absolute -bottom-0.5 left-0 h-[2px] rounded-full bg-accent transition-all duration-200 ${
                      isActive ? "w-full" : "w-0"
                    }`}
                  />
                </a>
              );
            })}

            {/* GitHub Profile Icon Link */}
            <a
              href="https://github.com/ppiyushhhhh?tab=repositories"
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[6px] border border-border bg-surface text-text/80 transition-colors hover:border-accent hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
              aria-label="Explore All Projects on GitHub"
              title="Explore All Projects on GitHub"
            >
              <Github className="h-4 w-4" />
            </a>

            {/* Resume Button */}
            <a
              href="/api/resume"
              target="_blank"
              rel="noreferrer"
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[6px] border border-accent bg-accent px-3.5 py-2 text-sm font-semibold text-text-on-accent transition-colors hover:bg-accent-hover hover:border-accent-hover shadow-2xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
            >
              <FileText className="h-3.5 w-3.5" />
              <span>View Résumé</span>
            </a>
          </nav>

          {/* Mobile Menu Actions: Résumé button + Hamburger menu (Search moved inside menu) */}
          <div className="flex shrink-0 items-center gap-2 lg:hidden">
            <a
              href="/api/resume"
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-[6px] border border-border bg-surface px-3 py-2 text-sm font-semibold text-text transition-colors hover:border-accent hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
            >
              <FileText className="h-3.5 w-3.5 text-accent" />
              <span>Résumé</span>
            </a>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="inline-flex h-11 w-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-[6px] border border-border bg-surface text-text transition-colors hover:border-accent hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 cursor-pointer"
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Full-width Mobile Navigation Drawer (scrollable on short screens) */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 top-[65px] z-40 flex flex-col overflow-y-auto overscroll-contain bg-background px-6 py-8 lg:hidden animate-in fade-in slide-in-from-top-4 duration-200"
          style={{ height: "calc(100dvh - 65px)" }}
        >
          <div className="flex flex-col gap-2">
            {isStaging && (
              <div className="mb-2 flex items-center justify-between border border-amber-500/30 bg-amber-500/10 px-3 py-1.5">
                <span className="mono text-xs font-bold tracking-widest text-amber-700">
                  STAGING ENVIRONMENT
                </span>
                <span className="mono text-xs text-amber-600">TEST BUILD</span>
              </div>
            )}
            <span className="mono mb-2 text-xs text-text-muted tracking-widest">NAVIGATION</span>

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                window.dispatchEvent(new CustomEvent("open-command-palette"));
              }}
              className="mb-3 flex min-h-[44px] w-full items-center justify-between rounded-[8px] border border-border bg-surface px-4 py-2.5 text-sm font-medium text-text transition-colors hover:border-accent hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <span className="flex items-center gap-2.5">
                <Search className="h-4 w-4 text-accent" />
                <span>Search projects, skills &amp; docs</span>
              </span>
              <span className="mono text-xs text-text-muted">⌘K</span>
            </button>

            {NAV_ITEMS.map((item) => {
              const isActive = isProjects
                ? item.id === "projects"
                : isGithub
                  ? item.id === "github"
                  : isHome && activeSection === item.id;

              return (
                <a
                  key={item.id}
                  href={getItemHref(item)}
                  onClick={(e) => handleNavClick(e, item)}
                  className={`flex items-center justify-between border-b border-border py-3.5 text-base font-medium transition-colors ${
                    isActive ? "text-accent font-semibold" : "text-text hover:text-accent"
                  }`}
                >
                  <span>{item.label}</span>
                  <span className="mono text-xs text-text-muted">{isActive ? "ACTIVE" : `→`}</span>
                </a>
              );
            })}
          </div>

          <div className="mt-auto space-y-4 pt-6 border-t border-border">
            <div className="grid grid-cols-2 gap-3">
              <a
                href={GITHUB}
                target="_blank"
                rel="noreferrer"
                className="mono flex items-center justify-center gap-2 border border-border bg-surface py-3 text-sm text-text font-semibold hover:border-accent hover:text-accent"
              >
                <Github className="h-4 w-4" />
                GITHUB
              </a>
              <a
                href="/api/resume"
                target="_blank"
                rel="noreferrer"
                onClick={() => setMobileMenuOpen(false)}
                className="mono flex items-center justify-center gap-2 bg-accent py-3 text-sm text-text-on-accent font-semibold transition-opacity hover:bg-accent-hover shadow-xs"
              >
                <FileText className="h-4 w-4" />
                VIEW RÉSUMÉ
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
