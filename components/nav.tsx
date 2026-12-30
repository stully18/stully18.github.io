"use client";

import { Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { ButtonLink } from "@/components/ui/button-link";
import { navItems, site } from "@/lib/content";

const DESKTOP_QUERY = "(min-width: 48rem)";

export function Nav() {
  const [open, setOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    const root = document.documentElement;
    const toggle = toggleRef.current;
    const background = document.querySelectorAll<HTMLElement>("main, footer");
    root.style.overflow = "hidden";
    background.forEach((element) => (element.inert = true));

    const desktop = window.matchMedia(DESKTOP_QUERY);
    const onResize = () => desktop.matches && setOpen(false);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        return;
      }
      if (event.key !== "Tab" || !headerRef.current) return;
      const focusable = [...headerRef.current.querySelectorAll<HTMLElement>("a[href], button")].filter(
        (element) => element.getClientRects().length > 0,
      );
      const index = focusable.indexOf(document.activeElement as HTMLElement);
      const step = event.shiftKey ? -1 : 1;
      const next = index === -1 ? 0 : (index + step + focusable.length) % focusable.length;
      event.preventDefault();
      focusable[next]?.focus();
    };

    // Back, Forward and hash changes move the page, so the menu must not stay over it.
    const onNavigate = () => setOpen(false);

    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("popstate", onNavigate);
    window.addEventListener("hashchange", onNavigate);
    desktop.addEventListener("change", onResize);
    onResize();

    return () => {
      root.style.overflow = "";
      background.forEach((element) => (element.inert = false));
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("popstate", onNavigate);
      window.removeEventListener("hashchange", onNavigate);
      desktop.removeEventListener("change", onResize);
      toggle?.focus({ preventScroll: true });
    };
  }, [open]);

  const close = () => {
    // Unlock before the browser follows the anchor.
    document.documentElement.style.overflow = "";
    setOpen(false);
  };

  return (
    <header ref={headerRef} className="fixed inset-x-0 top-0 z-50">
      {/* The blur sits on the bar only: on the header it would trap the full-screen menu. */}
      <div className="border-b border-line/70 bg-bg/85 backdrop-blur-md">
        <nav aria-label="Main" className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-5 md:px-8">
          <a
            href="#home"
            onClick={close}
            className="mr-auto flex min-h-11 items-center font-display text-lg font-semibold tracking-tight"
          >
            {site.name}
          </a>
          <ul className="mr-3 hidden items-center md:flex">
            {navItems.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  className="flex min-h-11 items-center px-3 text-sm text-muted transition-colors hover:text-text"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
          <ButtonLink href={site.resume} variant="outline" className="px-4 text-sm">
            Resume
          </ButtonLink>
          <button
            ref={toggleRef}
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className="-mr-2 grid size-11 place-items-center rounded-lg md:hidden"
          >
            {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </button>
        </nav>
      </div>
      <div
        id="mobile-menu"
        hidden={!open}
        className="h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain bg-bg px-5 py-6 md:hidden"
      >
        <ul>
          {navItems.map((item) => (
            <li key={item.href} className="border-b border-line">
              <a
                href={item.href}
                onClick={close}
                className="flex min-h-16 items-center font-display text-3xl font-semibold tracking-tight hover:text-accent"
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </header>
  );
}
