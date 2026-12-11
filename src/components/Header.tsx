"use client";
import { useEffect, useState } from "react";
import Link from "next/link";

export type NavItem = { label: string; href: string };

export function Header({ nav, logo }: { nav: NavItem[]; logo: string }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  const close = () => setOpen(false);
  return (
    <header className={`top${scrolled ? " scrolled" : ""}`}>
      <nav className="nav" aria-label="Principal">
        <Link className="logo" href="/" aria-label="Prep4Sales, inicio" onClick={close}>
          <img src={logo} alt="Prep4Sales" width={150} height={34} />
        </Link>
        <ul>
          {nav.map((n) => (
            <li key={n.label}><a href={n.href}>{n.label}</a></li>
          ))}
        </ul>
        <Link className="btn btn-cta btn-sm btn-desk" href="/#para-ti" data-cta="header">Elige tu producto</Link>
        <button className="menu-btn" aria-label={open ? "Cerrar menú" : "Abrir menú"} aria-expanded={open} aria-controls="drawer" onClick={() => setOpen((o) => !o)}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
        </button>
      </nav>
      <div className={`drawer${open ? " open" : ""}`} id="drawer">
        {nav.map((n) => (
          <a key={n.label} href={n.href} onClick={close}>{n.label}</a>
        ))}
        <Link className="btn btn-cta" href="/#para-ti" onClick={close}>Elige tu producto</Link>
      </div>
    </header>
  );
}
