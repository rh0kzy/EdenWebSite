import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, ScrollRestoration, useLocation, useMatches } from "react-router";
import { LazyMotion, MotionConfig } from "motion/react";
import { ArrowUpRight, Check, Menu, PerfumeBottle, RefreshCw, Search, X } from "lucide-react";
import {
  Eden,
  directions,
  email,
  families,
  familyName,
  familyURL,
  hours,
  languages,
  useEden,
  type Brand,
  type CatalogStatus,
  type EventRecord,
  type Gender,
  type Language,
  type Perfume,
} from "./data";
import {
  createBrand,
  createPerfume,
  deleteBrand,
  deletePerfume,
  fetchActivity,
  fetchCatalog,
  getToken,
  updateBrand,
  updatePerfume,
} from "./api";
import { Modal, SearchField, WhatsApp } from "./Components";

const motionFeatures = () => import("./motion-features").then((m) => m.default);

/** "P1 Home" → "Home", "A2 Admin Overview" → "Admin Overview", "DS Foundations" → "Foundations". */
const pageTitle = (handle: string) =>
  handle.replace(/^DS\s+/, "").replace(/^[A-Z]\d+\s+/, "") || "EDEN PARFUM";

function CatalogGate({ status, retry }: { status: CatalogStatus; retry: () => void }) {
  return (
    <main className="maintenance wrap">
      <Logo />
      <div>
        {status === "error" ? (
          <>
            <RefreshCw size={40} />
            <h1>We couldn't load the catalog.</h1>
            <p>Check your connection and try again, or message us on WhatsApp.</p>
            <div className="row flex-wrap">
              <button className="btn primary" onClick={retry}>
                Try again
              </button>
              <WhatsApp />
            </div>
          </>
        ) : (
          <>
            <PerfumeBottle size={40} />
            <h1>Opening the counter.</h1>
            <p>Loading the catalog…</p>
          </>
        )}
      </div>
      <p>{hours}</p>
    </main>
  );
}

export default function Root() {
  const [perfumes, setPerfumes] = useState<Perfume[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [activity, setActivity] = useState<EventRecord[]>([]);
  const [status, setStatus] = useState<CatalogStatus>("loading");
  const [toast, setToast] = useState("");
  const [lang, setLang] = useState<Language>("EN");
  const { pathname } = useLocation();
  const title = String(useMatches().at(-1)?.handle || "");
  const admin = pathname.startsWith("/admin");

  useLayoutEffect(() => {
    document.documentElement.lang = admin ? "en" : lang.toLowerCase();
    document.documentElement.dir = !admin && lang === "AR" ? "rtl" : "ltr";
    document.title = `${pageTitle(title)} | EDEN PARFUM`;
  }, [lang, admin, title]);

  useEffect(() => {
    const timeout = setTimeout(() => setToast(""), 3200);
    return () => clearTimeout(timeout);
  }, [toast]);

  const reloadCatalog = useCallback(async () => {
    setStatus("loading");
    try {
      const catalog = await fetchCatalog();
      setPerfumes(catalog.perfumes);
      setBrands(catalog.brands);
      setStatus("ready");
    } catch (error) {
      console.error("Failed to load the catalog:", error);
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    void reloadCatalog();
  }, [reloadCatalog]);

  const refreshActivity = useCallback(async () => {
    if (!getToken()) {
      setActivity([]);
      return;
    }
    try {
      setActivity(await fetchActivity());
    } catch (error) {
      console.warn("Failed to load activity:", error);
    }
  }, []);

  const savePerfume = useCallback(
    async (input: Perfume) => {
      const saved = input.id ? await updatePerfume(input.id, input) : await createPerfume(input);
      setPerfumes((list) => {
        const next = input.id
          ? list.map((item) => (item.id === saved.id ? saved : item))
          : [saved, ...list];
        return next.sort((a, b) => a.reference.localeCompare(b.reference));
      });
      await refreshActivity();
      return saved;
    },
    [refreshActivity],
  );

  const removePerfume = useCallback(
    async (perfume: Perfume) => {
      if (!perfume.id) throw new Error("This perfume is not saved yet.");
      await deletePerfume(perfume.id);
      setPerfumes((list) => list.filter((item) => item.id !== perfume.id));
      await refreshActivity();
    },
    [refreshActivity],
  );

  const saveBrand = useCallback(
    async (input: Brand) => {
      const previousName = input.id ? brands.find((b) => b.id === input.id)?.name : undefined;
      const saved = input.id ? await updateBrand(input.id, input) : await createBrand(input);
      setBrands((list) =>
        (input.id ? list.map((item) => (item.id === saved.id ? saved : item)) : [...list, saved]).sort(
          (a, b) => a.name.localeCompare(b.name),
        ),
      );
      if (previousName && previousName !== saved.name) {
        setPerfumes((list) =>
          list.map((p) => (p.brand === previousName ? { ...p, brand: saved.name } : p)),
        );
      }
      await refreshActivity();
      return saved;
    },
    [brands, refreshActivity],
  );

  const removeBrand = useCallback(
    async (brand: Brand) => {
      if (!brand.id) throw new Error("This brand is not saved yet.");
      await deleteBrand(brand.id);
      setBrands((list) => list.filter((b) => b.id !== brand.id));
      setPerfumes((list) => list.map((p) => (p.brand === brand.name ? { ...p, brand: "" } : p)));
      await refreshActivity();
    },
    [refreshActivity],
  );

  const count = (gender?: Gender) => perfumes.filter((p) => !gender || p.gender === gender).length;

  return (
    <Eden.Provider
      value={{
        perfumes,
        brands,
        activity,
        status,
        reloadCatalog,
        savePerfume,
        removePerfume,
        saveBrand,
        removeBrand,
        refreshActivity,
        count,
        houseCount: brands.length,
        notify: setToast,
        lang,
        setLang,
        t: (en, fr, ar) => ({ EN: en, FR: fr, AR: ar })[lang],
      }}
    >
      {status !== "ready" ? (
        <CatalogGate status={status} retry={reloadCatalog} />
      ) : (
        <MotionConfig reducedMotion="user">
          <LazyMotion features={motionFeatures}>
            <Outlet />
          </LazyMotion>
          <ScrollRestoration />
          {toast && (
            <div className="toast" role="status">
              <Check size={18} />
              {toast}
              <button className="icon-btn" onClick={() => setToast("")} aria-label="Dismiss">
                <X size={17} />
              </button>
            </div>
          )}
        </MotionConfig>
      )}
    </Eden.Provider>
  );
}

export function Logo({ note = true }: { note?: boolean }) {
  return (
    <Link className="logo" dir="ltr" to="/" viewTransition>
      EDEN PARFUM{note && <i>Algiers</i>}
    </Link>
  );
}
function Languages() {
  const { lang, setLang } = useEden();
  return (
    <div className="languages" dir="ltr" role="group" aria-label="Language">
      {languages.map((l) => (
        <button key={l} aria-pressed={l === lang} onClick={() => setLang(l)}>
          {l}
        </button>
      ))}
    </div>
  );
}
function Header() {
  const { t } = useEden();
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  const [compact, setCompact] = useState(false);
  const [hidden, setHidden] = useState(false);
  const location = useLocation();
  const bar = useRef<HTMLElement>(null);
  const links = [
    ["/catalog", t("Catalog", "Catalogue", "الكتالوج")],
    ["/brands", t("Brands", "Marques", "العلامات")],
    ["/#visit", t("Visit", "Visite", "زيارة")],
    ["/#contact", t("Contact", "Contact", "اتصل بنا")],
  ];
  useEffect(() => {
    setMenu(false);
    setSearch(false);
    setHidden(false);
  }, [location.pathname, location.hash]);
  useEffect(() => {
    let last = scrollY;
    const change = () => {
      const y = scrollY;
      setCompact(y > 32);
      if (Math.abs(last - y) > 4 || y <= 200) {
        setHidden(y > 200 && y > last);
        last = y;
      }
    };
    const outside = (e: PointerEvent) => {
      if (!bar.current?.contains(e.target as Node)) setSearch(false);
    };
    change();
    document.addEventListener("pointerdown", outside);
    window.addEventListener("scroll", change, { passive: true });
    return () => {
      window.removeEventListener("scroll", change);
      document.removeEventListener("pointerdown", outside);
    };
  }, []);
  return (
    <>
      <a href="#main" className="skip">
        Skip to content
      </a>
      <header
        ref={bar}
        className={
          "masthead" +
          (compact ? " compact" : "") +
          (hidden && !search && !menu ? " away" : "") +
          (search ? " searching" : "")
        }
        onKeyDown={(e) => {
          if (e.key === "Escape") setSearch(false);
        }}
      >
        <div className="wrap header-inner">
          <Logo />
          {search ? (
            <div className="header-search">
              <SearchField autoFocus suggest onSubmit={() => setSearch(false)} />
            </div>
          ) : (
            <nav aria-label="Main">
              {links.map(([path, label]) => (
                <NavLink
                  viewTransition
                  key={path}
                  to={path}
                  className={({ isActive }) =>
                    path !== "/#visit" && path !== "/#contact" && isActive ? "active" : ""
                  }
                >
                  {label}
                </NavLink>
              ))}
            </nav>
          )}
          <div className="header-actions">
            <button
              className="icon-btn search-toggle"
              aria-label={search ? "Close search" : "Open search"}
              aria-expanded={search}
              onClick={() => setSearch(!search)}
            >
              {search ? <X /> : <Search size={22} />}
            </button>
            <Languages />
            <WhatsApp />
            <button
              className="icon-btn mobile-only"
              aria-label="Open menu"
              onClick={() => {
                setSearch(false);
                setMenu(true);
              }}
            >
              <Menu />
            </button>
          </div>
        </div>
      </header>
      {menu && (
        <Modal title="EDEN PARFUM" close={() => setMenu(false)} className="menu">
          <nav aria-label="Mobile">
            {[["/", t("Home", "Accueil", "الرئيسية")], ...links].map(([path, label], i) => (
              <Link
                key={path}
                style={{ animationDelay: `${i * 40}ms` }}
                to={path}
                onClick={() => setMenu(false)}
                viewTransition
              >
                {label}
                <ArrowUpRight />
              </Link>
            ))}
          </nav>
          <div className="menu-foot">
            <a href="tel:+213661808980" dir="ltr">
              +213 661 808 980
            </a>
            <a href={`mailto:${email}`}>{email}</a>
            <Languages />
            <WhatsApp />
          </div>
        </Modal>
      )}
    </>
  );
}
export function Footer() {
  const { lang, t } = useEden();
  return (
    <footer id="contact">
      <div className="wrap">
        <div className="footer-grid">
          <div>
            <h3>{t("Catalog", "Catalogue", "الكتالوج")}</h3>
            <Link viewTransition to="/catalog">
              All fragrances
            </Link>
            <Link to="/brands">Brands</Link>
            <Link to="/#shelf">On the shelf</Link>
          </div>
          <div>
            <h3>{t("Families", "Familles", "العائلات")}</h3>
            {families.map((g) => (
              <Link key={g} to={familyURL(g)} viewTransition>
                {familyName(g, lang)}
              </Link>
            ))}
          </div>
          <div>
            <h3>{t("Visit", "Visite", "زيارة")}</h3>
            <Link to="/#visit">
              Place du 1er Mai
              <br />
              Sidi M'Hamed, Algiers
            </Link>
            <a href={directions} target="_blank" rel="noreferrer">
              Get directions <ArrowUpRight size={16} />
            </a>
          </div>
          <div>
            <h3>{t("Contact", "Contact", "اتصل بنا")}</h3>
            <a dir="ltr" href="tel:+213661808980">
              +213 661 808 980
            </a>
            <a dir="ltr" href="tel:+213550660064">
              +213 550 660 064
            </a>
            <a href={`mailto:${email}`}>{email}</a>
          </div>
          <div>
            <WhatsApp />
            <Languages />
          </div>
        </div>
        <div className="footer-links">
          <small>© {new Date().getFullYear()} EDEN PARFUM</small>
          <Link to="/foundations">Foundations</Link>
          <Link to="/motion">Motion</Link>
          <Link to="/admin">Admin</Link>
        </div>
        <div className="footer-type" aria-hidden dir="ltr">
          EDEN PARFUM
        </div>
      </div>
    </footer>
  );
}
export function Storefront() {
  return (
    <>
      <Header />
      <main id="main">
        <Outlet />
      </main>
      <Footer />
    </>
  );
}
