"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { nav } from "@/content/site";

export function Header() {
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
          <img src="/brand/prep4sales-on-dark.png" alt="Prep4Sales" width={150} height={34} />
        </Link>
        <ul>
          {nav.map((n) => (
            <li key={n.href}><Link href={n.href}>{n.label}</Link></li>
          ))}
        </ul>
        <Link className="btn btn-cta btn-sm btn-desk" href="/#para-ti" data-cta="header">Elige tu producto</Link>
        <button className="menu-btn" aria-label={open ? "Cerrar menú" : "Abrir menú"} aria-expanded={open} aria-controls="drawer" onClick={() => setOpen((o) => !o)}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
        </button>
      </nav>
      <div className={`drawer${open ? " open" : ""}`} id="drawer">
        {nav.map((n) => (
          <Link key={n.href} href={n.href} onClick={close}>{n.label}</Link>
        ))}
        <Link className="btn btn-cta" href="/#para-ti" onClick={close}>Elige tu producto</Link>
      </div>
    </header>
  );
}
