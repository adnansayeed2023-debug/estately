"use client";

// ESTATELY demo state. Everything lives in this browser's localStorage under one key.
// Swap these actions for API calls (Supabase, Prisma, etc.) to make it production-ready.

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { AGENTS, PROPERTIES, type Agent, type Property } from "./data";

export type Role = "user" | "agent" | "admin";

export interface Account {
  name: string;
  email: string;
  password: string; // demo only, stored in this browser
  phone: string;
  role: Role;
  joined: string;
  status: "active" | "suspended";
  avatar: string; // /art/... path
  agentId?: string;
  bio?: string;
}

export interface Appointment {
  id: string;
  propertyId: string;
  date: string; // YYYY-MM-DD
  time: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  kind: "In person" | "Video tour";
  status: "pending" | "confirmed" | "completed" | "cancelled";
  createdAt: string;
  userEmail?: string;
}

export interface Inquiry {
  id: string;
  kind: "property" | "agent" | "contact" | "sell";
  propertyId?: string;
  agentId?: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  status: "new" | "replied" | "closed";
  createdAt: string;
  userEmail?: string;
}

export interface Notice { id: string; title: string; body: string; at: string; read: boolean; href?: string }
export interface Activity { id: string; text: string; at: string; kind: "listing" | "appointment" | "inquiry" | "user" | "agent" | "sale" }
export interface SavedSearch { id: string; label: string; query: string; createdAt: string; alerts: boolean }
export type AgentRecord = Agent & { active: boolean; custom?: boolean };

interface AppState {
  accounts: Account[];
  session: string | null;
  favorites: string[];
  compare: string[];
  recent: string[];
  savedSearches: SavedSearch[];
  appointments: Appointment[];
  inquiries: Inquiry[];
  notifications: Notice[];
  activity: Activity[];
  customProperties: Property[];
  edits: Record<string, Partial<Property>>;
  deleted: string[];
  agentEdits: Record<string, Partial<AgentRecord>>;
  customAgents: AgentRecord[];
  newsletter: string[];
  prefs: { theme: "light" | "dark"; view: "grid" | "list"; emailAlerts: boolean; smsAlerts: boolean };
}

const KEY = "estately-state-v1";
const now = () => new Date().toISOString();
const ago = (d: number, h = 0) => new Date(Date.now() - d * 86400000 - h * 3600000).toISOString();
const ahead = (d: number) => new Date(Date.now() + d * 86400000).toISOString().slice(0, 10);
export const uid = () => Math.random().toString(36).slice(2, 10);

export const DEMO = {
  user: { email: "user@estately.demo", password: "demo1234" },
  agent: { email: "agent@estately.demo", password: "demo1234" },
  admin: { email: "admin@estately.demo", password: "demo1234" },
};

function initialState(): AppState {
  return {
    accounts: [
      { name: "Ayaan Chowdhury", email: DEMO.user.email, password: DEMO.user.password, phone: "+880 1700-000201", role: "user", joined: ago(48), status: "active", avatar: "/art/people/u1.svg", bio: "Looking for a family home in Dhaka or a holiday villa in Sylhet." },
      { name: "Nadia Rahman", email: DEMO.agent.email, password: DEMO.agent.password, phone: "+880 1700-000101", role: "agent", joined: ago(900), status: "active", avatar: "/art/agents/nadia-rahman.svg", agentId: "a1" },
      { name: "Estately Admin", email: DEMO.admin.email, password: DEMO.admin.password, phone: "+880 1700-000100", role: "admin", joined: ago(1200), status: "active", avatar: "/art/people/u4.svg" },
      { name: "Emily Carter", email: "emily.c@example.com", password: "x", phone: "+44 20 7946 0201", role: "user", joined: ago(20), status: "active", avatar: "/art/people/u2.svg" },
      { name: "Kwame Mensah", email: "kwame.m@example.com", password: "x", phone: "+971 50 000 0201", role: "user", joined: ago(75), status: "active", avatar: "/art/people/u3.svg" },
      { name: "Sumaiya Chowdhury", email: "sumaiya.c@example.com", password: "x", phone: "+880 1700-000202", role: "user", joined: ago(9), status: "active", avatar: "/art/people/u5.svg" },
      { name: "Liam O'Connor", email: "liam.o@example.com", password: "x", phone: "+1 (212) 555-0201", role: "user", joined: ago(3), status: "suspended", avatar: "/art/people/u6.svg" },
    ],
    session: null,
    favorites: ["palm-signature-villa", "sylhet-tea-garden-villa", "kensington-garden-townhouse"],
    compare: [],
    recent: ["bashundhara-modern-family-house", "gulshan-lakeview-penthouse", "marina-waterfront-loft"],
    savedSearches: [
      { id: "s1", label: "Villas in Dubai under $10M", query: "mode=buy&type=Villa&city=dubai&max=10000000", createdAt: ago(5), alerts: true },
      { id: "s2", label: "3+ bed rentals in Dhaka", query: "mode=rent&city=dhaka&beds=3", createdAt: ago(12), alerts: false },
    ],
    appointments: [
      { id: "ap1", propertyId: "p3", date: ahead(2), time: "11:00 AM", name: "Ayaan Chowdhury", email: DEMO.user.email, phone: "+880 1700-000201", message: "We'd like to see the garden and the top floor.", kind: "In person", status: "confirmed", createdAt: ago(2), userEmail: DEMO.user.email },
      { id: "ap2", propertyId: "p6", date: ahead(6), time: "3:00 PM", name: "Ayaan Chowdhury", email: DEMO.user.email, phone: "+880 1700-000201", message: "", kind: "Video tour", status: "pending", createdAt: ago(1), userEmail: DEMO.user.email },
      { id: "ap3", propertyId: "p1", date: ahead(1), time: "5:00 PM", name: "Rafiq Hasan", email: "rafiq.h@example.com", phone: "+880 1700-000203", message: "Is the terrace private?", kind: "In person", status: "pending", createdAt: ago(0, 5) },
      { id: "ap4", propertyId: "p10", date: ahead(3), time: "10:00 AM", name: "Kwame Mensah", email: "kwame.m@example.com", phone: "+971 50 000 0201", message: "", kind: "In person", status: "confirmed", createdAt: ago(3) },
      { id: "ap5", propertyId: "p15", date: ago(4).slice(0, 10), time: "6:00 PM", name: "Emily Carter", email: "emily.c@example.com", phone: "+44 20 7946 0201", message: "", kind: "In person", status: "completed", createdAt: ago(9) },
      { id: "ap6", propertyId: "p2", date: ahead(4), time: "1:00 PM", name: "Hannah Becker", email: "hannah.b@example.com", phone: "+49 30 000 0201", message: "Relocating in January.", kind: "Video tour", status: "pending", createdAt: ago(0, 9) },
    ],
    inquiries: [
      { id: "iq1", kind: "property", propertyId: "p1", agentId: "a1", name: "Rafiq Hasan", email: "rafiq.h@example.com", phone: "+880 1700-000203", message: "What are the monthly service charges for the penthouse?", status: "new", createdAt: ago(0, 3) },
      { id: "iq2", kind: "property", propertyId: "p10", agentId: "a3", name: "Kwame Mensah", email: "kwame.m@example.com", phone: "+971 50 000 0201", message: "Is the seller open to offers around $8.5M?", status: "replied", createdAt: ago(2) },
      { id: "iq3", kind: "sell", agentId: "a2", name: "Jahid Islam", email: "jahid.i@example.com", phone: "+880 1700-000204", message: "I'd like to list a 3-storey building in Uttara for sale.", status: "new", createdAt: ago(1) },
      { id: "iq4", kind: "property", propertyId: "p3", agentId: "a1", name: "Ayaan Chowdhury", email: DEMO.user.email, phone: "+880 1700-000201", message: "Is the price negotiable for a quick close?", status: "replied", createdAt: ago(4), userEmail: DEMO.user.email },
      { id: "iq5", kind: "contact", name: "Olivia Grant", email: "olivia.g@example.com", phone: "+44 20 7946 0202", message: "Do you handle property management for overseas landlords?", status: "closed", createdAt: ago(6) },
    ],
    notifications: [
      { id: "n1", title: "Viewing confirmed", body: "Your visit to Bashundhara Modern Family House is confirmed for 11:00 AM.", at: ago(0, 6), read: false, href: "/dashboard?tab=appointments" },
      { id: "n2", title: "Price update on a favourite", body: "Tea Garden Retreat Villa has new photos and a revised description.", at: ago(1), read: false, href: "/properties/sylhet-tea-garden-villa" },
      { id: "n3", title: "3 new matches for your saved search", body: "“Villas in Dubai under $10M” has new listings.", at: ago(2), read: true, href: "/properties?mode=buy&type=Villa&city=dubai" },
      { id: "n4", title: "Nadia replied to your enquiry", body: "“There is some flexibility for a quick close. Let's discuss at the viewing.”", at: ago(3), read: true, href: "/dashboard?tab=inquiries" },
    ],
    activity: [
      { id: "ac1", text: "New viewing request for Gulshan Lakeview Penthouse", at: ago(0, 5), kind: "appointment" },
      { id: "ac2", text: "Enquiry received on Gulshan Lakeview Penthouse", at: ago(0, 3), kind: "inquiry" },
      { id: "ac3", text: "Palm Signature Waterfront Villa was listed by Omar Al Mansoori", at: ago(1), kind: "listing" },
      { id: "ac4", text: "Sumaiya Chowdhury created an account", at: ago(9), kind: "user" },
      { id: "ac5", text: "Jumeirah Golf Estates Villa marked as sold", at: ago(12), kind: "sale" },
    ],
    customProperties: [],
    edits: {},
    deleted: [],
    agentEdits: {},
    customAgents: [],
    newsletter: [],
    prefs: { theme: "light", view: "grid", emailAlerts: true, smsAlerts: false },
  };
}

export type ToastKind = "success" | "error" | "info";
interface Toast { id: string; kind: ToastKind; title: string; body?: string }

type NewAppointment = Omit<Appointment, "id" | "status" | "createdAt" | "userEmail">;
type NewInquiry = Omit<Inquiry, "id" | "status" | "createdAt" | "userEmail">;

interface Ctx {
  ready: boolean;
  state: AppState;
  user: Account | null;
  properties: Property[]; // all non-deleted (any status)
  activeProperties: Property[];
  agents: AgentRecord[];
  findProperty: (slugOrId: string) => Property | undefined;
  findAgent: (slugOrId: string) => AgentRecord | undefined;
  toasts: Toast[];
  toast: (kind: ToastKind, title: string, body?: string) => void;
  dismissToast: (id: string) => void;
  login: (email: string, password: string) => { ok: boolean; error?: string; role?: Role };
  register: (a: { name: string; email: string; password: string; phone: string; role: Role }) => { ok: boolean; error?: string };
  logout: () => void;
  updateProfile: (p: Partial<Pick<Account, "name" | "phone" | "bio" | "avatar">>) => void;
  changePassword: (current: string, next: string) => { ok: boolean; error?: string };
  setPrefs: (p: Partial<AppState["prefs"]>) => void;
  toggleTheme: () => void;
  toggleFavorite: (slug: string) => void;
  isFavorite: (slug: string) => boolean;
  toggleCompare: (slug: string) => void;
  clearCompare: () => void;
  trackView: (slug: string) => void;
  clearRecent: () => void;
  saveSearch: (label: string, query: string) => void;
  removeSearch: (id: string) => void;
  toggleSearchAlerts: (id: string) => void;
  addAppointment: (a: NewAppointment) => Appointment;
  setAppointmentStatus: (id: string, status: Appointment["status"]) => void;
  rescheduleAppointment: (id: string, date: string, time: string) => void;
  addInquiry: (i: NewInquiry) => void;
  setInquiryStatus: (id: string, status: Inquiry["status"]) => void;
  markAllRead: () => void;
  markRead: (id: string) => void;
  saveProperty: (p: Partial<Property> & { id?: string }) => Property;
  deleteProperty: (id: string) => void;
  setPropertyStatus: (id: string, status: Property["status"]) => void;
  toggleFeatured: (id: string) => void;
  saveAgent: (a: Partial<AgentRecord> & { id?: string }) => void;
  setAccount: (email: string, p: Partial<Pick<Account, "role" | "status">>) => void;
  subscribe: (email: string) => boolean;
  resetDemo: () => void;
}

const StoreContext = createContext<Ctx | null>(null);

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "").slice(0, 60);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(initialState);
  const [ready, setReady] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const loaded = useRef(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<AppState>;
        const base = initialState();
        setState({ ...base, ...parsed, prefs: { ...base.prefs, ...(parsed.prefs ?? {}) } });
      } else if (window.matchMedia?.("(prefers-color-scheme: dark)").matches) {
        setState((s) => ({ ...s, prefs: { ...s.prefs, theme: "dark" } }));
      }
    } catch {
      /* ignore corrupt storage */
    }
    loaded.current = true;
    setReady(true);
  }, []);

  useEffect(() => {
    if (!loaded.current) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* storage may be unavailable */
    }
    document.documentElement.classList.toggle("dark", state.prefs.theme === "dark");
  }, [state]);

  const toast = useCallback((kind: ToastKind, title: string, body?: string) => {
    const id = uid();
    setToasts((t) => [...t.slice(-3), { id, kind, title, body }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4200);
  }, []);
  const dismissToast = useCallback((id: string) => setToasts((t) => t.filter((x) => x.id !== id)), []);

  const properties = useMemo(() => {
    const base = PROPERTIES.filter((p) => !state.deleted.includes(p.id)).map((p) => ({ ...p, ...(state.edits[p.id] ?? {}) }));
    return [...state.customProperties.filter((p) => !state.deleted.includes(p.id)), ...base];
  }, [state.customProperties, state.edits, state.deleted]);
  const activeProperties = useMemo(() => properties.filter((p) => p.status === "active"), [properties]);
  const agents = useMemo<AgentRecord[]>(
    () => [...AGENTS.map((a) => ({ ...a, active: true, ...(state.agentEdits[a.id] ?? {}) })), ...state.customAgents.map((a) => ({ ...a, ...(state.agentEdits[a.id] ?? {}) }))],
    [state.agentEdits, state.customAgents],
  );

  const user = state.session ? state.accounts.find((a) => a.email === state.session) ?? null : null;

  const value = useMemo<Ctx>(() => {
    const log = (s: AppState, text: string, kind: Activity["kind"]): AppState => ({ ...s, activity: [{ id: uid(), text, at: now(), kind }, ...s.activity].slice(0, 40) });
    const notify = (s: AppState, title: string, body: string, href?: string): AppState => ({ ...s, notifications: [{ id: uid(), title, body, at: now(), read: false, href }, ...s.notifications].slice(0, 40) });
    const findProperty = (k: string) => properties.find((p) => p.slug === k || p.id === k);
    const findAgent = (k: string) => agents.find((a) => a.slug === k || a.id === k);

    return {
      ready, state, user, properties, activeProperties, agents, findProperty, findAgent, toasts, toast, dismissToast,
      login: (email, password) => {
        const acc = state.accounts.find((a) => a.email.toLowerCase() === email.trim().toLowerCase());
        if (!acc || acc.password !== password) return { ok: false, error: "Email or password is incorrect." };
        if (acc.status === "suspended") return { ok: false, error: "This account is suspended. Please contact support." };
        setState((s) => ({ ...s, session: acc.email }));
        return { ok: true, role: acc.role };
      },
      register: ({ name, email, password, phone, role }) => {
        if (state.accounts.some((a) => a.email.toLowerCase() === email.trim().toLowerCase())) return { ok: false, error: "An account with this email already exists." };
        const acc: Account = { name, email: email.trim(), password, phone, role, joined: now(), status: "active", avatar: `/art/people/u${1 + Math.floor(Math.random() * 6)}.svg` };
        setState((s) => notify(log({ ...s, accounts: [...s.accounts, acc], session: acc.email }, `${name} created an account`, "user"), "Welcome to ESTATELY", "Save favourites, book viewings and get alerts for new matches."));
        return { ok: true };
      },
      logout: () => setState((s) => ({ ...s, session: null })),
      updateProfile: (p) => setState((s) => ({ ...s, accounts: s.accounts.map((a) => (a.email === s.session ? { ...a, ...p } : a)) })),
      changePassword: (current, next) => {
        if (!user) return { ok: false, error: "Please log in." };
        if (user.password !== current) return { ok: false, error: "Current password is incorrect." };
        setState((s) => ({ ...s, accounts: s.accounts.map((a) => (a.email === s.session ? { ...a, password: next } : a)) }));
        return { ok: true };
      },
      setPrefs: (p) => setState((s) => ({ ...s, prefs: { ...s.prefs, ...p } })),
      toggleTheme: () => setState((s) => ({ ...s, prefs: { ...s.prefs, theme: s.prefs.theme === "dark" ? "light" : "dark" } })),
      toggleFavorite: (slug) => {
        const on = !state.favorites.includes(slug);
        setState((s) => ({ ...s, favorites: on ? [slug, ...s.favorites] : s.favorites.filter((x) => x !== slug) }));
        const p = findProperty(slug);
        toast(on ? "success" : "info", on ? "Saved to favourites" : "Removed from favourites", p?.title);
      },
      isFavorite: (slug) => state.favorites.includes(slug),
      toggleCompare: (slug) => {
        if (state.compare.includes(slug)) {
          setState((s) => ({ ...s, compare: s.compare.filter((x) => x !== slug) }));
          return;
        }
        if (state.compare.length >= 3) {
          toast("error", "Compare holds up to 3 properties", "Remove one to add another.");
          return;
        }
        setState((s) => ({ ...s, compare: [...s.compare, slug] }));
        toast("success", "Added to compare", findProperty(slug)?.title);
      },
      clearCompare: () => setState((s) => ({ ...s, compare: [] })),
      trackView: (slug) => setState((s) => (s.recent[0] === slug ? s : { ...s, recent: [slug, ...s.recent.filter((x) => x !== slug)].slice(0, 12) })),
      clearRecent: () => setState((s) => ({ ...s, recent: [] })),
      saveSearch: (label, query) => {
        setState((s) => ({ ...s, savedSearches: [{ id: uid(), label, query, createdAt: now(), alerts: true }, ...s.savedSearches.filter((x) => x.query !== query)] }));
        toast("success", "Search saved", "We'll alert you when new matches arrive (demo).");
      },
      removeSearch: (id) => setState((s) => ({ ...s, savedSearches: s.savedSearches.filter((x) => x.id !== id) })),
      toggleSearchAlerts: (id) => setState((s) => ({ ...s, savedSearches: s.savedSearches.map((x) => (x.id === id ? { ...x, alerts: !x.alerts } : x)) })),
      addAppointment: (a) => {
        const appt: Appointment = { ...a, id: `ap-${uid()}`, status: "pending", createdAt: now(), userEmail: state.session ?? undefined };
        const p = findProperty(a.propertyId);
        setState((s) => notify(log({ ...s, appointments: [appt, ...s.appointments] }, `New viewing request for ${p?.title ?? "a property"}`, "appointment"), "Viewing request sent", `${p?.title ?? "Property"} on ${a.date} at ${a.time}. The agent will confirm shortly.`, "/dashboard?tab=appointments"));
        return appt;
      },
      setAppointmentStatus: (id, status) => setState((s) => {
        const ap = s.appointments.find((x) => x.id === id);
        const p = ap ? findProperty(ap.propertyId) : undefined;
        let ns: AppState = { ...s, appointments: s.appointments.map((x) => (x.id === id ? { ...x, status } : x)) };
        ns = log(ns, `Viewing for ${p?.title ?? "a property"} marked ${status}`, "appointment");
        if (ap?.userEmail && (status === "confirmed" || status === "cancelled")) ns = notify(ns, `Viewing ${status}`, `${p?.title ?? "Property"} on ${ap.date} at ${ap.time}.`, "/dashboard?tab=appointments");
        return ns;
      }),
      rescheduleAppointment: (id, date, time) => setState((s) => ({ ...s, appointments: s.appointments.map((x) => (x.id === id ? { ...x, date, time, status: "pending" } : x)) })),
      addInquiry: (i) => {
        const p = i.propertyId ? findProperty(i.propertyId) : undefined;
        setState((s) => log({ ...s, inquiries: [{ ...i, id: `iq-${uid()}`, status: "new", createdAt: now(), userEmail: s.session ?? undefined }, ...s.inquiries] }, p ? `Enquiry received on ${p.title}` : `New ${i.kind} enquiry from ${i.name}`, "inquiry"));
      },
      setInquiryStatus: (id, status) => setState((s) => ({ ...s, inquiries: s.inquiries.map((x) => (x.id === id ? { ...x, status } : x)) })),
      markAllRead: () => setState((s) => ({ ...s, notifications: s.notifications.map((n) => ({ ...n, read: true })) })),
      markRead: (id) => setState((s) => ({ ...s, notifications: s.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)) })),
      saveProperty: (p) => {
        const existing = p.id ? findProperty(p.id) : undefined;
        if (existing) {
          setState((s) => {
            const isCustom = s.customProperties.some((c) => c.id === existing.id);
            const ns = isCustom
              ? { ...s, customProperties: s.customProperties.map((c) => (c.id === existing.id ? { ...c, ...p } as Property : c)) }
              : { ...s, edits: { ...s.edits, [existing.id]: { ...(s.edits[existing.id] ?? {}), ...p } } };
            return log(ns, `${p.title ?? existing.title} was updated`, "listing");
          });
          return { ...existing, ...p } as Property;
        }
        const id = `c-${uid()}`;
        const type = p.type ?? "House";
        const np: Property = {
          id, slug: `${slugify(p.title ?? "new-listing")}-${id.slice(2, 6)}`, title: p.title ?? "New listing", mode: p.mode ?? "buy", type, price: p.price ?? 0, city: p.city ?? "dhaka",
          neighborhood: p.neighborhood ?? "", address: p.address ?? "", beds: p.beds ?? 0, baths: p.baths ?? 0, area: p.area ?? 0, yearBuilt: p.yearBuilt, floor: p.floor, parking: p.parking ?? 0,
          description: p.description?.length ? p.description : ["A newly added demo listing."], features: p.features ?? [], amenities: p.amenities ?? [], agentId: p.agentId ?? "a1",
          listedDaysAgo: 0, views: 0, saves: 0, featured: p.featured ?? false, status: p.status ?? "active", images: { Land: 2, Commercial: 3, Office: 3 }[type as string] ?? 4,
          art: `type-${type.toLowerCase()}`, lat: p.lat ?? 23.78, lng: p.lng ?? 90.41, tag: "New", custom: true,
        };
        setState((s) => log({ ...s, customProperties: [np, ...s.customProperties] }, `${np.title} was listed`, "listing"));
        return np;
      },
      deleteProperty: (id) => setState((s) => log({ ...s, deleted: [...s.deleted, id], favorites: s.favorites.filter((f) => findProperty(f)?.id !== id), compare: s.compare.filter((f) => findProperty(f)?.id !== id) }, `${findProperty(id)?.title ?? "A listing"} was deleted`, "listing")),
      setPropertyStatus: (id, status) => setState((s) => {
        const isCustom = s.customProperties.some((c) => c.id === id);
        const ns = isCustom ? { ...s, customProperties: s.customProperties.map((c) => (c.id === id ? { ...c, status } : c)) } : { ...s, edits: { ...s.edits, [id]: { ...(s.edits[id] ?? {}), status } } };
        return log(ns, `${findProperty(id)?.title} marked ${status}`, status === "sold" || status === "rented" ? "sale" : "listing");
      }),
      toggleFeatured: (id) => setState((s) => {
        const p = findProperty(id);
        if (!p) return s;
        const isCustom = s.customProperties.some((c) => c.id === id);
        return isCustom ? { ...s, customProperties: s.customProperties.map((c) => (c.id === id ? { ...c, featured: !c.featured } : c)) } : { ...s, edits: { ...s.edits, [id]: { ...(s.edits[id] ?? {}), featured: !p.featured } } };
      }),
      saveAgent: (a) => setState((s) => {
        if (a.id && findAgent(a.id)) return log({ ...s, agentEdits: { ...s.agentEdits, [a.id]: { ...(s.agentEdits[a.id] ?? {}), ...a } } }, `Agent ${a.name ?? findAgent(a.id)?.name} updated`, "agent");
        const id = `ag-${uid()}`;
        const rec: AgentRecord = { id, slug: `${slugify(a.name ?? "agent")}-${id.slice(3, 7)}`, name: a.name ?? "New agent", title: a.title ?? "Property Consultant", cities: a.cities ?? ["dhaka"], phone: a.phone ?? "", email: a.email ?? "", languages: a.languages ?? ["English"], years: a.years ?? 1, rating: 5, reviews: 0, sold: 0, bio: a.bio ?? "New ESTATELY agent.", specialties: a.specialties ?? ["Residential sales"], active: true, custom: true };
        return log({ ...s, customAgents: [...s.customAgents, rec] }, `Agent ${rec.name} joined the team`, "agent");
      }),
      setAccount: (email, p) => setState((s) => ({ ...s, accounts: s.accounts.map((a) => (a.email === email ? { ...a, ...p } : a)) })),
      subscribe: (email) => {
        if (state.newsletter.includes(email.toLowerCase())) return false;
        setState((s) => ({ ...s, newsletter: [...s.newsletter, email.toLowerCase()] }));
        return true;
      },
      resetDemo: () => {
        const theme = state.prefs.theme;
        const b = initialState();
        setState({ ...b, prefs: { ...b.prefs, theme } });
      },
    };
  }, [ready, state, user, properties, activeProperties, agents, toasts, toast, dismissToast]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
