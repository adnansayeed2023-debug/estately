"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Bell, ChevronDown, GitCompareArrows, Heart, LayoutDashboard, LogOut, Menu, Moon, Plus, Sun, User, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import Logo from "./Logo";
import { btn } from "./ui";
import { useStore } from "@/lib/store";

const links = [
  { href: "/", label: "Home" },
  { href: "/properties?mode=buy", label: "Buy" },
  { href: "/properties?mode=rent", label: "Rent" },
  { href: "/sell", label: "Sell" },
  { href: "/agents", label: "Agents" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export const dashFor = (role?: string) => (role === "admin" ? "/admin" : role === "agent" ? "/agent" : "/dashboard");

export default function Navbar() {
  const path = usePathname();
  const router = useRouter();
  const { user, state, toggleTheme, logout, toast, ready } = useStore();
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSearch(window.location.search);
    setOpen(false);
    setMenu(false);
  }, [path]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    const onPop = () => setSearch(window.location.search);
    window.addEventListener("popstate", onPop);
    const t = setInterval(() => setSearch(window.location.search), 600);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("popstate", onPop);
      clearInterval(t);
    };
  }, []);
  useEffect(() => {
    if (!menu) return;
    const close = (e: MouseEvent) => menuRef.current && !menuRef.current.contains(e.target as Node) && setMenu(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [menu]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  const isActive = (href: string) => {
    if (href === "/") return path === "/";
    if (href.startsWith("/properties")) {
      const mode = new URLSearchParams(search).get("mode");
      return path.startsWith("/properties") && !!mode && href.endsWith(`mode=${mode}`);
    }
    return path.startsWith(href);
  };
  const unread = state.notifications.filter((n) => !n.read).length;
  const dark = state.prefs.theme === "dark";

  const doLogout = () => {
    logout();
    toast("info", "You have been logged out");
    router.push("/");
  };

  return (
    <header className={`sticky top-0 z-50 border-b transition-all ${scrolled ? "border-line bg-bg/85 shadow-soft backdrop-blur-xl" : "border-transparent bg-bg"}`}>
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Logo />
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
          {links.map((l) => (
            <Link key={l.label} href={l.href} className={`relative rounded-full px-3.5 py-2 text-sm font-semibold transition ${isActive(l.href) ? "text-brand-700 dark:text-brand-400" : "text-ink-soft hover:text-ink"}`} aria-current={isActive(l.href) ? "page" : undefined}>
              {isActive(l.href) && <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-full bg-brand-50 dark:bg-brand-900/30" transition={{ type: "spring", stiffness: 380, damping: 30 }} />}
              <span className="relative">{l.label}</span>
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <button onClick={toggleTheme} className={`${btn.icon} max-sm:!hidden`} aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}>
            {dark ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <Link href="/favorites" className={`${btn.icon} relative max-sm:!hidden`} aria-label={`Favourites (${state.favorites.length})`}>
            <Heart size={18} />
            {ready && state.favorites.length > 0 && <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-gold-500 px-1 text-[10px] font-bold text-navy">{state.favorites.length}</span>}
          </Link>
          {ready && user ? (
            <div className="relative" ref={menuRef}>
              <button onClick={() => setMenu((m) => !m)} className="flex items-center gap-2 rounded-full border border-line bg-surface p-1 pr-3 transition hover:border-brand-500" aria-expanded={menu} aria-haspopup="menu">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={user.avatar} alt="" className="h-8 w-8 rounded-full" />
                <span className="hidden max-w-[110px] truncate text-sm font-semibold md:block">{user.name.split(" ")[0]}</span>
                {unread > 0 && <span className="h-2 w-2 rounded-full bg-rose-500" aria-label={`${unread} unread notifications`} />}
                <ChevronDown size={14} className="text-muted" />
              </button>
              <AnimatePresence>
                {menu && (
                  <motion.div role="menu" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} className="card absolute right-0 top-12 w-64 p-2 shadow-lift">
                    <div className="px-3 py-2">
                      <p className="truncate text-sm font-bold">{user.name}</p>
                      <p className="truncate text-xs text-muted">{user.email}</p>
                      <span className="mt-1 inline-block rounded-full bg-brand-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-brand-700 dark:bg-brand-900/40 dark:text-brand-400">{user.role} · demo</span>
                    </div>
                    <MenuLink href={dashFor(user.role)} icon={<LayoutDashboard size={16} />}>Dashboard</MenuLink>
                    {user.role !== "user" && <MenuLink href="/dashboard" icon={<User size={16} />}>My buyer account</MenuLink>}
                    <MenuLink href="/dashboard?tab=notifications" icon={<Bell size={16} />}>Notifications {unread > 0 && <span className="ml-auto rounded-full bg-rose-500 px-1.5 text-[10px] font-bold text-white">{unread}</span>}</MenuLink>
                    <MenuLink href="/compare" icon={<GitCompareArrows size={16} />}>Compare ({state.compare.length})</MenuLink>
                    <button onClick={doLogout} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10" role="menuitem">
                      <LogOut size={16} /> Log out
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <Link href="/login" className="hidden rounded-full px-4 py-2 text-sm font-semibold text-ink-soft transition hover:text-brand-700 md:block">
              Login / Sign Up
            </Link>
          )}
          <Link href="/sell" className={`${btn.primary} !px-5 !py-2.5 max-md:!hidden`}>
            <Plus size={16} /> List Your Property
          </Link>
          <button onClick={() => setOpen(true)} className={`${btn.icon} lg:hidden`} aria-label="Open menu" aria-expanded={open}>
            <Menu size={20} />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div className="fixed inset-0 z-[90] lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <button className="absolute inset-0 bg-navy/50 backdrop-blur-sm" onClick={() => setOpen(false)} aria-label="Close menu" />
            <motion.aside initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", stiffness: 320, damping: 34 }} className="absolute right-0 top-0 flex h-full w-[86%] max-w-sm flex-col bg-bg p-5 shadow-2xl" aria-label="Mobile navigation">
              <div className="flex items-center justify-between">
                <Logo />
                <button onClick={() => setOpen(false)} className={btn.icon} aria-label="Close menu"><X size={20} /></button>
              </div>
              <nav className="mt-6 flex flex-col gap-1">
                {links.map((l) => (
                  <Link key={l.label} href={l.href} onClick={() => setOpen(false)} className={`rounded-2xl px-4 py-3 text-base font-semibold ${isActive(l.href) ? "bg-brand-50 text-brand-700 dark:bg-brand-900/30 dark:text-brand-400" : "text-ink-soft"}`}>
                    {l.label}
                  </Link>
                ))}
                <Link href="/favorites" onClick={() => setOpen(false)} className="flex items-center justify-between rounded-2xl px-4 py-3 text-base font-semibold text-ink-soft">
                  Favourites <span className="rounded-full bg-gold-100 px-2 text-xs text-gold-700">{state.favorites.length}</span>
                </Link>
                <Link href="/compare" onClick={() => setOpen(false)} className="flex items-center justify-between rounded-2xl px-4 py-3 text-base font-semibold text-ink-soft">
                  Compare <span className="rounded-full bg-brand-50 px-2 text-xs text-brand-700">{state.compare.length}</span>
                </Link>
              </nav>
              <div className="mt-auto space-y-3">
                <button onClick={toggleTheme} className={`${btn.ghost} w-full`}>{dark ? <Sun size={16} /> : <Moon size={16} />} {dark ? "Light mode" : "Dark mode"}</button>
                {user ? (
                  <>
                    <Link href={dashFor(user.role)} onClick={() => setOpen(false)} className={`${btn.ghost} w-full`}><LayoutDashboard size={16} /> Dashboard</Link>
                    <button onClick={doLogout} className={`${btn.ghost} w-full !text-rose-600`}><LogOut size={16} /> Log out</button>
                  </>
                ) : (
                  <Link href="/login" onClick={() => setOpen(false)} className={`${btn.ghost} w-full`}>Login / Sign Up</Link>
                )}
                <Link href="/sell" onClick={() => setOpen(false)} className={`${btn.primary} w-full`}><Plus size={16} /> List Your Property</Link>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

function MenuLink({ href, icon, children }: { href: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <Link href={href} role="menuitem" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-ink-soft transition hover:bg-surface-3 hover:text-ink">
      {icon} {children}
    </Link>
  );
}
