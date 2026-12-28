import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, ScrollRestoration, useLocation, useMatches } from "react-router";
import { LazyMotion, MotionConfig } from "motion/react";
import { ArrowUpRight, Check, Menu, Search, X } from "lucide-react";
import {
  Eden,
  directions,
  email,
  families,
  familyName,
  familyURL,
  initialBrands,
  languages,
  samples,
  useEden,
  type EventRecord,
  type Gender,
  type Language,
} from "./data";
import { Modal, SearchField, WhatsApp } from "./Components";

const motionFeatures = () => import("./motion-features").then((m) => m.default);

export default function Root() {
  const [perfumes, setPerfumes] = useState(samples);
  const [brands, setBrands] = useState(initialBrands);
  const [activity, setActivity] = useState<EventRecord[]>([]);
  const [toast, setToast] = useState("");
  const [lang, setLang] = useState<Language>("EN");
  const { pathname } = useLocation();
  const title = String(useMatches().at(-1)?.handle);
  const admin = pathname.startsWith("/admin");
  useLayoutEffect(() => {
    document.documentElement.lang = admin ? "en" : lang.toLowerCase();
    document.documentElement.dir = !admin && lang === "AR" ? "rtl" : "ltr";
    const query = matchMedia("(max-width: 760px)");
    function frame() {
      const screen =
        title + (title.startsWith("P") ? (query.matches ? " · Mobile" : " · Desktop") : "");
      document.title = `${screen} | EDEN PARFUM`;
      document.body.dataset.frame = screen;
    }
    frame();
    query.addEventListener("change", frame);
    return () => query.removeEventListener("change", frame);
  }, [lang, admin, title]);
  useEffect(() => {
    const timeout = setTimeout(() => setToast(""), 3200);
    return () => clearTimeout(timeout);
  }, [toast]);
  const count = (gender?: Gender) => {
    const size = (items: typeof samples) =>
      items.filter((p) => !gender || p.gender === gender).length;
    return (
      (gender ? { Women: 276, Men: 170, Mixte: 61 }[gender] : 507) + size(perfumes) - size(samples)
    );
  };
  return (
    <Eden.Provider
      value={{
        perfumes,
        setPerfumes,
        brands,
        setBrands,
        activity,
        count,
        houseCount: 93 + brands.length - initialBrands.length,
        log: (action, item) => setActivity((prev) => [{ action, item, date: new Date() }, ...prev]),
        notify: setToast,
        lang,
        setLang,
        t: (en, fr, ar) => ({ EN: en, FR: fr, AR: ar })[lang],
      }}
    >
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
