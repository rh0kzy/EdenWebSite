import { useEffect, useState } from "react";
import {
  Link,
  useParams,
  useSearchParams,
  useNavigationType,
  useLocation,
  useNavigate,
} from "react-router";
import { AnimatePresence, useReducedMotion } from "motion/react";
import * as motion from "motion/react-m";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  Copy,
  MessageCircle,
  RefreshCw,
  SearchX,
  Share2,
  X,
} from "lucide-react";
import {
  brandURL,
  families,
  familyName,
  type Gender,
  matches,
  useEden,
  type Perfume,
} from "./data";
import {
  BrandPicker,
  HouseMark,
  layoutMotion,
  Modal,
  Packshot,
  ProductCard,
  SearchField,
  Skeleton,
  Tier,
  WhatsApp,
} from "./Components";

export function useLoading() {
  const navigation = useNavigationType();
  const location = useLocation();
  const [loading, setLoading] = useState(navigation !== "POP" || location.key === "default");
  useEffect(() => {
    const id = setTimeout(() => setLoading(false), 460);
    return () => clearTimeout(id);
  }, []);
  return loading;
}
export function EmptyResults({
  query,
  reset,
  error = false,
}: {
  query: string;
  reset: () => void;
  error?: boolean;
}) {
  return (
    <div className="empty" role="status">
      {error ? <RefreshCw /> : <SearchX />}
      <h3>
        {error
          ? "We couldn't load the catalog."
          : query
            ? `No matches for ‘${query}’.`
            : "No matches for these filters."}
      </h3>
      <p>
        {error
          ? "Try again, or message us for availability."
          : "Try a reference number, or ask us on WhatsApp."}
      </p>
      <div className="row flex-wrap justify-center">
        <button className="btn outline-btn" onClick={reset}>
          {error ? "Try again" : "Reset filters"}
        </button>
        <WhatsApp
          message={query ? `Hello EDEN PARFUM, could you help me find ${query}?` : undefined}
        />
      </div>
    </div>
  );
}
export function GenderPills({ value, change }: { value: string; change: (v: string) => void }) {
  const { lang, t } = useEden();
  return (
    <div className="segments" role="group" aria-label="Family">
      {["", ...families].map((g) => (
        <button key={g} aria-pressed={g === value} onClick={() => change(g)}>
          {g ? familyName(g as Gender, lang) : t("All", "Tous", "الكل")}
        </button>
      ))}
    </div>
  );
}
export function LoadMore({
  shown,
  total,
  more,
}: {
  shown: number;
  total: number;
  more: () => void;
}) {
  return (
    <div className="load-more">
      <code>
        Showing {shown} of {total}
      </code>
      {shown < total && (
        <button className="btn outline-btn" onClick={more}>
          Show {Math.min(60, total - shown)} more <ChevronDown size={18} />
        </button>
      )}
    </div>
  );
}
export default function Catalog() {
  const { perfumes, lang, t, count, houseCount } = useEden();
  const [params, setParams] = useSearchParams();
  const isLoading = useLoading();
  const reduce = useReducedMotion();
  const q = params.get("q") || "";
  const brand = params.get("brand") || "";
  const gender = families.find((g) => familyName(g) === params.get("family")) || "";
  const sort = params.get("sort") || "reference";
  const [query, setQuery] = useState(q);
  const state = params.get("state");
  const loading = state === "loading" || (!state && isLoading);
  const filters = [
    ["q", q],
    ["brand", brand],
    ["family", gender ? familyName(gender, lang) : ""],
  ].filter(([, v]) => v);
  function setFilter(key: string, value: string) {
    const next = new URLSearchParams(params);
    next.delete("state");
    if (key !== "limit") next.delete("limit");
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true, preventScrollReset: true });
  }
  useEffect(() => {
    setQuery(q);
  }, [q]);
  useEffect(() => {
    if (q === query) return;
    const timeout = setTimeout(() => setFilter("q", query), 180);
    return () => clearTimeout(timeout);
  }, [query, params]);
  const reset = () => {
    setQuery("");
    setParams({}, { replace: true, preventScrollReset: true });
  };
  const field = sort === "brand" || sort === "name" ? sort : "reference";
  const results = perfumes
    .filter((p) => matches(p, q, brand, gender))
    .sort((a, b) => a[field].localeCompare(b[field]));
  const limit = Number(params.get("limit")) || 8;
  const shown = results.slice(0, limit);
  const total = results.length;
  const error = state === "error";
  return (
    <section className="wrap catalog page section">
      <div className="catalog-intro">
        <h1>{t("The catalog", "Le catalogue", "الكتالوج")}</h1>
        <p>
          {t(
            `${count()} fragrances from ${houseCount} houses — updated in store daily.`,
            `${count()} parfums de ${houseCount} maisons — catalogue mis à jour chaque jour.`,
            `${count()} عطرًا من ${houseCount} دارًا — تحديث يومي في المتجر.`,
          )}
        </p>
      </div>
      <div className="filter-bar">
        <div className="filter-inputs">
          <SearchField value={query} onChange={setQuery} onSubmit={() => setFilter("q", query)} />
          <BrandPicker value={brand} change={(v) => setFilter("brand", v)} />
          <GenderPills
            value={gender}
            change={(v) => setFilter("family", v ? familyName(v as Gender) : "")}
          />
        </div>
        {!!filters.length && (
          <div className="chips active-filters">
            <AnimatePresence>
              {filters.map(([key, label]) => (
                <motion.button
                  layout={!reduce}
                  transition={layoutMotion}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  key={key}
                  className="chip"
                  aria-label={`Remove ${label}`}
                  onClick={() => {
                    if (key === "q") setQuery("");
                    setFilter(key, "");
                  }}
                >
                  <bdi>{label}</bdi>
                  <X size={16} />
                </motion.button>
              ))}
            </AnimatePresence>
            <button className="text-link" onClick={reset}>
              Clear all
            </button>
          </div>
        )}
      </div>
      <div className="results-bar between">
        <code aria-live="polite">
          {loading
            ? "Loading…"
            : error
              ? "Catalog unavailable"
              : t(
                  `${total} fragrance${total === 1 ? "" : "s"}`,
                  `${total} parfums`,
                  `${total} عطر`,
                )}
        </code>
        <label>
          <span>Sort by</span>
          <select
            value={sort}
            aria-label="Sort by"
            onChange={(e) => setFilter("sort", e.target.value)}
          >
            <option value="reference">Reference A–Z</option>
            <option value="name">Name A–Z</option>
            <option value="brand">House A–Z</option>
          </select>
        </label>
      </div>
      {loading ? (
        <div className="products" aria-busy="true">
          {Array.from({ length: 12 }, (_, i) => (
            <Skeleton key={i} />
          ))}
        </div>
      ) : !total || error ? (
        <EmptyResults query={q || brand} reset={reset} error={error} />
      ) : (
        <>
          <div className="products">
            <AnimatePresence initial={false} mode="popLayout">
              {shown.map((p, i) => (
                <motion.div
                  key={p.reference}
                  layout={!reduce}
                  transition={{
                    layout: layoutMotion,
                    opacity: {
                      duration: reduce ? 0.12 : 0.24,
                      delay: reduce || i < 8 ? 0 : 0.03 * (i - 8),
                    },
                  }}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <ProductCard item={p} />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
          <LoadMore
            shown={shown.length}
            total={total}
            more={() => setFilter("limit", String(limit + 60))}
          />
        </>
      )}
    </section>
  );
}

function Missing() {
  return (
    <section className="wrap missing">
      <SearchX size={40} />
      <h1>We couldn't find that scent.</h1>
      <p>Browse the catalog or send us the reference.</p>
      <div className="row flex-wrap">
        <Link className="btn outline-btn" viewTransition to="/catalog">
          Browse the catalog
        </Link>
        <WhatsApp />
      </div>
    </section>
  );
}
function DetailLoading() {
  return (
    <section className="wrap page section detail-grid loading-detail" aria-busy="true">
      <div className="shimmer" />
      <div>
        <h1 className="sr-only">Loading fragrance</h1>
        <div className="shimmer" />
        <div className="shimmer" />
        <div className="shimmer" />
      </div>
    </section>
  );
}
function Related({ item }: { item: Perfume }) {
  const { perfumes } = useEden();
  const others = perfumes.filter((p) => p.reference !== item.reference);
  const sameHouse = others.filter((p) => p.brand && p.brand === item.brand);
  const items = (
    sameHouse.length ? sameHouse : others.filter((p) => p.gender === item.gender)
  ).slice(0, 4);
  if (!items.length) return null;
  return (
    <section className="related section">
      <div className="heading">
        <h2>{sameHouse.length ? "More from the house" : "You may also like"}</h2>
        <Link viewTransition to="/catalog" className="text-link">
          The catalog <ArrowRight size={18} />
        </Link>
      </div>
      <div className="products">
        {items.map((p) => (
          <ProductCard key={p.reference} item={p} />
        ))}
      </div>
    </section>
  );
}
export function Detail() {
  const { ref } = useParams();
  const navigate = useNavigate();
  const origin = useLocation().state?.catalog;
  const catalogLink = {
    to: origin || "/catalog",
    viewTransition: true,
    onClick: (e: React.MouseEvent<HTMLAnchorElement>) => {
      if (!origin || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      navigate(-1);
    },
  };
  const [params] = useSearchParams();
  const { perfumes, lang, notify, t } = useEden();
  const p = perfumes.find((item) => item.reference === ref);
  const [share, setShare] = useState(false);
  const [copied, setCopied] = useState(false);
  const loading = useLoading();
  if (loading || params.get("state") === "loading") return <DetailLoading />;
  if (!p) return <Missing />;
  const url = window.location.href;
  async function copy(text: string, description: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      notify(description);
      setShare(false);
    } catch {
      window.prompt("Copy this text:", text);
    }
  }
  async function shareLink() {
    if (!navigator.share) {
      setShare(true);
      return;
    }
    try {
      await navigator.share({ title: p!.name, url });
    } catch (error) {
      if ((error as Error).name !== "AbortError") setShare(true);
    }
  }
  return (
    <div key={ref} className="wrap detail">
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link to="/" viewTransition>
          Home
        </Link>{" "}
        / <Link {...catalogLink}>Catalog</Link> / <bdi>{p.name}</bdi>
      </nav>
      <div className="detail-grid">
        <div className="detail-photo" dir="ltr">
          <span className="outline-no" aria-hidden>
            N° {p.reference}
          </span>
          <Packshot item={p} />
        </div>
        <section className="detail-info">
          {p.brand && (
            <Link className="house-link" viewTransition to={brandURL(p.brand)}>
              <HouseMark name={p.brand} />
              {p.brand}
              <ArrowRight size={16} />
            </Link>
          )}
          <h1>
            <bdi>{p.name}</bdi>
          </h1>
          <div className="row flex-wrap">
            <button
              className="copy-ref row"
              title="Copy reference"
              aria-label="Copy reference"
              onClick={() => copy(p.reference, "Reference copied")}
            >
              <code>#{p.reference}</code>
              {copied ? <Check size={17} /> : <Copy size={17} />}
            </button>
            <span className="family-tag">{familyName(p.gender, lang)}</span>
            <Tier value={p.multiplier} />
          </div>
          <p className={"availability " + (p.is_available ? "available" : "")}>
            {p.is_available
              ? t("Available in store", "Disponible en boutique", "متوفر في المتجر")
              : "Currently unavailable"}
          </p>
          <div className="detail-actions row">
            <WhatsApp item={p} />
            <button className="btn outline-btn" onClick={shareLink}>
              <Share2 size={20} />
              Share
            </button>
          </div>
          <div className="detail-about">
            <h2>About the fragrance</h2>
            <p>
              {p.description || "Ask us about the notes — our team will guide you on WhatsApp."}
            </p>
          </div>
        </section>
      </div>
      <Related item={p} />
      <Link {...catalogLink} className="text-link back-link">
        <ArrowLeft size={18} />
        Back to catalog
      </Link>
      <div className="detail-sticky">
        <code>#{p.reference}</code>
        <WhatsApp item={p} />
      </div>
      {share && (
        <Modal title="Share this scent" close={() => setShare(false)}>
          <p className="mb-4">
            {p.name} · <code>#{p.reference}</code>
          </p>
          <input
            aria-label="Share link"
            readOnly
            className="field"
            value={url}
            onFocus={(e) => e.target.select()}
          />
          <div className="row">
            <button className="btn outline-btn" onClick={() => copy(url, "Link copied")}>
              <Copy size={18} />
              Copy link
            </button>
            <a
              className="btn primary"
              target="_blank"
              rel="noreferrer"
              href={"https://wa.me/?text=" + encodeURIComponent(`${p.name} — ${url}`)}
            >
              <MessageCircle size={18} />
              WhatsApp
            </a>
          </div>
        </Modal>
      )}
    </div>
  );
}
