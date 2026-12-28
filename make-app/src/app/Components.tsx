import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { useInView, useReducedMotion } from "motion/react";
import * as motion from "motion/react-m";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  MessageCircle,
  PerfumeBottle,
  Search,
  X,
} from "lucide-react";
import { familyName, matches, normalize, type Perfume, useEden, whatsapp } from "./data";

export const easing = [0.22, 1, 0.36, 1] as const;
export const layoutMotion = { duration: 0.24, ease: easing };
export function Reveal({
  children,
  className = "",
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.56, delay: delay * 0.07, ease: easing }}
    >
      {children}
    </motion.div>
  );
}

export function Count({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const visible = useInView(ref, { once: true, amount: 0.15 });
  const reduce = useReducedMotion();
  useEffect(() => {
    if (!visible || !ref.current || reduce) return;
    const el = ref.current;
    let frame: number;
    const start = performance.now();
    function draw(now: number) {
      const t = Math.min(Math.max((now - start) / 900, 0), 1);
      el.textContent = String(Math.round(value * (1 - (1 - t) ** 3)));
      if (t < 1) frame = requestAnimationFrame(draw);
    }
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      el.textContent = String(value);
    };
  }, [value, visible, reduce]);
  return (
    <span
      className="count"
      ref={ref}
      style={{ minWidth: `${String(value).length}ch` }}
      aria-label={String(value)}
    >
      {value}
    </span>
  );
}

export function WhatsApp({
  item,
  label,
  className = "",
  message,
}: {
  item?: Perfume;
  label?: string;
  className?: string;
  message?: string;
}) {
  const { t } = useEden();
  return (
    <a
      className={"btn primary " + className}
      href={whatsapp(item, message)}
      target="_blank"
      rel="noreferrer"
    >
      <MessageCircle size={20} />
      {label || t("Ask on WhatsApp", "Sur WhatsApp", "اسأل عبر واتساب")}
    </a>
  );
}
export function Tier({ value }: { value?: Perfume["multiplier"] }) {
  if (!value) return null;
  const stamp = value.replace("x", "×");
  return (
    <span
      tabIndex={0}
      className="tier"
      dir="ltr"
      title={`Price tier ${stamp}`}
      aria-label={`Price tier ${stamp}`}
    >
      {stamp}
    </span>
  );
}
export function Packshot({ item: p }: { item: Perfume }) {
  const [failed, setFailed] = useState("");
  return p.image && p.image !== failed ? (
    <img
      className="packshot"
      src={p.image}
      onError={() => setFailed(p.image!)}
      alt={`${p.name}${p.brand ? " by " + p.brand : ""}, packshot`}
    />
  ) : (
    <span className="placeholder">
      <PerfumeBottle size={54} />
      <code>#{p.reference}</code>
    </span>
  );
}
export function HouseMark({ name, logo }: { name: string; logo?: string }) {
  const { brands } = useEden();
  const [failed, setFailed] = useState("");
  const src = logo ?? brands.find((b) => b.name === name)?.logo;
  return (
    <span className="wordmark">
      {src && failed !== src ? <img src={src} alt={name} onError={() => setFailed(src)} /> : name}
    </span>
  );
}

export function SearchField({
  value,
  onChange,
  placeholder,
  autoFocus = false,
  suggest = false,
  onSubmit,
}: {
  value?: string;
  onChange?: (v: string) => void;
  placeholder?: string;
  autoFocus?: boolean;
  suggest?: boolean;
  onSubmit?: () => void;
}) {
  const { perfumes, t } = useEden();
  const [input, setInput] = useState("");
  const [focus, setFocus] = useState(false);
  const [highlight, setHighlight] = useState(-1);
  const field = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const query = value ?? input;
  const results = perfumes.filter((p) => matches(p, query)).slice(0, 4);
  const open = suggest && focus && !!query.trim();
  const label =
    placeholder ||
    t(
      "Search by name, house or reference — try 4308",
      "Nom, maison ou référence — essayez 4308",
      "ابحث بالاسم أو الدار أو الرقم — جرب 4308",
    );
  function change(v: string) {
    setHighlight(-1);
    setInput(v);
    onChange?.(v);
  }
  return (
    <form
      role="search"
      aria-label={label}
      className="search"
      onFocus={() => setFocus(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setFocus(false);
      }}
      onSubmit={(e) => {
        e.preventDefault();
        if (!suggest) {
          onSubmit?.();
          return;
        }
        const item = results[highlight];
        navigate(
          item
            ? `/perfume/${item.reference}`
            : query.trim()
              ? `/catalog?q=${encodeURIComponent(query.trim())}`
              : "/catalog",
          { viewTransition: true },
        );
        setFocus(false);
        onSubmit?.();
      }}
    >
      <Search size={22} />
      <input
        ref={field}
        autoFocus={autoFocus}
        type="search"
        aria-label={label}
        value={query}
        placeholder={label}
        onChange={(e) => {
          change(e.target.value);
          setFocus(true);
        }}
        onKeyDown={(e) => {
          if (!open) return;
          if (e.key === "Escape") {
            e.preventDefault();
            setFocus(false);
          }
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            setHighlight(
              Math.min(
                results.length - 1,
                Math.max(-1, highlight + (e.key === "ArrowDown" ? 1 : -1)),
              ),
            );
          }
        }}
      />
      {query && (
        <button
          type="button"
          className="icon-btn"
          aria-label="Clear search"
          onClick={() => {
            change("");
            field.current?.focus();
          }}
        >
          <X size={18} />
        </button>
      )}
      {suggest && (
        <button className="btn primary search-submit" aria-label="Search catalog">
          <ArrowRight size={23} />
        </button>
      )}
      {open && (
        <div className="suggestions">
          {results.map((p, i) => (
            <Link
              key={p.reference}
              className={highlight === i ? "active" : ""}
              to={`/perfume/${p.reference}`}
              viewTransition
              onClick={onSubmit}
            >
              <div className="thumb">
                <Packshot item={p} />
              </div>
              <span>
                <bdi>{p.name}</bdi>
                {p.brand && <small>{p.brand}</small>}
              </span>
              <code>#{p.reference}</code>
            </Link>
          ))}
          <button>
            {results.length ? "See catalog results" : "Search the catalog"}
            <ArrowRight size={18} />
          </button>
        </div>
      )}
    </form>
  );
}

export function BrandPicker({
  value,
  change,
  optional = false,
}: {
  value: string;
  change: (s: string) => void;
  optional?: boolean;
}) {
  const { brands, t } = useEden();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const all = optional ? "No brand" : t("All brands", "Toutes les marques", "كل العلامات");
  const list = ["", ...brands.map((b) => b.name).sort((a, b) => a.localeCompare(b))].filter((b) =>
    normalize(b || all).includes(normalize(query)),
  );
  useEffect(() => {
    if (open) document.getElementById(`${id}-${active}`)?.scrollIntoView({ block: "nearest" });
  }, [active, open, id]);
  function select(v: string) {
    change(v);
    setOpen(false);
    trigger.current?.focus();
  }
  return (
    <div
      className="picker"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          e.preventDefault();
          setOpen(false);
          trigger.current?.focus();
        }
        if (e.key === "ArrowDown" || e.key === "ArrowUp") {
          e.preventDefault();
          if (!open) {
            setOpen(true);
            setActive(0);
            setQuery("");
          } else
            setActive(
              Math.max(0, Math.min(list.length - 1, active + (e.key === "ArrowDown" ? 1 : -1))),
            );
        }
        if (open && e.key === "Enter") {
          e.preventDefault();
          if (list[active] !== undefined) select(list[active]);
        }
      }}
    >
      <button
        ref={trigger}
        type="button"
        aria-label={`Brand: ${value || all}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="field"
        onClick={() => {
          setActive(0);
          setQuery("");
          setOpen(!open);
        }}
      >
        <span>{value || all}</span>
        <ChevronDown size={18} />
      </button>
      {open && (
        <div className="picker-options">
          <input
            autoFocus
            role="combobox"
            aria-label="Search brands"
            aria-expanded
            aria-controls={id}
            aria-activedescendant={`${id}-${active}`}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
            placeholder="Search brands"
          />
          <div role="listbox" id={id} aria-label="Brands">
            {list.map((b, i) => (
              <div
                role="option"
                aria-selected={value === b}
                id={`${id}-${i}`}
                key={b}
                className={active === i ? "active" : ""}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => select(b)}
              >
                {b && <HouseMark name={b} />}
                <span>{b || all}</span>
                {value === b && <Check size={16} />}
              </div>
            ))}
            {!list.length && <p className="p-4">No brands found.</p>}
          </div>
        </div>
      )}
    </div>
  );
}

export function ProductCard({
  item: p,
  showHover = false,
}: {
  item: Perfume;
  showHover?: boolean;
}) {
  const { lang, t } = useEden();
  const { pathname, search } = useLocation();
  const from = pathname === "/catalog" ? { catalog: pathname + search } : undefined;
  return (
    <article className={"product" + (showHover ? " show-hover" : "")}>
      <div className="product-well">
        <div className="product-meta">
          <code>#{p.reference}</code>
          <span>{familyName(p.gender, lang)}</span>
        </div>
        <Packshot item={p} />
        <Tier value={p.multiplier} />
        <div className="product-actions" aria-hidden>
          <span>
            {t("Details", "Détails", "التفاصيل")} <ArrowUpRight size={16} />
          </span>
        </div>
      </div>
      <div className="product-name">
        <h3>
          <Link to={`/perfume/${p.reference}`} state={from} viewTransition title={p.name}>
            <bdi>{p.name}</bdi>
          </Link>
        </h3>
        {p.brand && <p>{p.brand}</p>}
      </div>
      <a
        className="product-whatsapp"
        target="_blank"
        rel="noreferrer"
        href={whatsapp(p)}
        aria-label={`Ask about ${p.name} on WhatsApp`}
      >
        <MessageCircle size={17} /> WhatsApp
      </a>
    </article>
  );
}
export function Skeleton() {
  return (
    <div className="product skeleton" aria-hidden>
      <div className="product-well shimmer" />
      <div className="shimmer" />
      <div className="shimmer" />
    </div>
  );
}

export function Modal({
  title,
  children,
  close,
  className = "",
}: {
  title: string;
  children: ReactNode;
  close: () => void;
  className?: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      className={className}
      ref={dialog}
      aria-labelledby={id}
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <motion.div
        className="modal-body"
        initial={className === "menu" ? { x: 32, opacity: 0 } : false}
        animate={{ x: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 320, damping: 32 }}
      >
        <div className="row between">
          <h2 id={id}>{title}</h2>
          <button type="button" aria-label="Close" onClick={close} className="icon-btn">
            <X />
          </button>
        </div>
        {children}
      </motion.div>
    </dialog>
  );
}
