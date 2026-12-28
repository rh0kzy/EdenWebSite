import { useRef, useState } from "react";
import { Link } from "react-router";
import { useReducedMotion, useScroll, useTransform } from "motion/react";
import * as motion from "motion/react-m";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Asterisk,
  Clock,
  Landmark,
  MapPin,
  MessageCircle,
  Navigation,
  PerfumeBottle,
  Store,
} from "lucide-react";
import {
  address,
  brandURL,
  directions,
  email,
  families,
  familyName,
  familyURL,
  hours,
  normalize,
  useEden,
  whatsapp,
} from "./data";
import {
  Count,
  HouseMark,
  Packshot,
  ProductCard,
  Reveal,
  SearchField,
  WhatsApp,
} from "./Components";
import { Logo } from "./Layout";

function Plates() {
  const { perfumes } = useEden();
  const { scrollY } = useScroll();
  const reduce = useReducedMotion();
  const near = useTransform(scrollY, [0, 760], [0, -30]);
  const far = useTransform(scrollY, [0, 760], [0, 24]);
  return (
    <div className="plates" dir="ltr">
      <div aria-hidden className="outline-no">
        N° 4308
      </div>
      {["6104", "4308"].map((ref, i) => {
        const p = perfumes.find((item) => item.reference === ref);
        if (!p) return null;
        return (
          <motion.div
            key={ref}
            className={"plate " + (i ? "near" : "far")}
            style={{ y: reduce ? 0 : i ? near : far }}
          >
            <Link viewTransition to={`/perfume/${ref}`} className="plate-face">
              <img
                src={p.image || `/images/${i ? "rouge" : "aventus"}.webp`}
                alt={`${p.name} by ${p.brand}, packshot`}
                fetchPriority="high"
              />
              <code>#{ref}</code>
              <span className="plate-arrow">
                <ArrowUpRight />
              </span>
              <span className="plate-caption">
                <bdi>{p.name}</bdi>
                {p.brand && <small>{p.brand}</small>}
              </span>
            </Link>
          </motion.div>
        );
      })}
    </div>
  );
}

function Hero() {
  const { t, lang, count, houseCount } = useEden();
  return (
    <section className="wrap hero">
      <div className="hero-content">
        <h1>
          <span>
            <span>{t("The scent you'll be", "Le parfum qui", "عطر يترك")}</span>
          </span>{" "}
          <span>
            <i>{t("remembered by.", "vous ressemble.", "أثراً لا يُنسى.")}</i>
          </span>
        </h1>
        <p>
          {t(
            `${count()} fragrances from ${houseCount} houses, chosen by hand in the heart of Algiers.`,
            `${count()} parfums de ${houseCount} maisons, sélectionnés au cœur d’Alger.`,
            `${count()} عطرًا من ${houseCount} دارًا، مختارة بعناية في قلب الجزائر العاصمة.`,
          )}
        </p>
        <div className="hero-find">
          <SearchField suggest />
          <div className="chips">
            {families.map((g) => (
              <Link key={g} className="chip" to={familyURL(g)} viewTransition>
                {familyName(g, lang)} <code>{count(g)}</code>
              </Link>
            ))}
          </div>
          <div className="quick-contact">
            <MessageCircle size={18} />
            <span>
              {t("Or", "Ou", "أو")}{" "}
              <a href={whatsapp()} target="_blank" rel="noreferrer">
                {t("message us on WhatsApp", "écrivez-nous sur WhatsApp", "راسلنا عبر واتساب")}
              </a>{" "}
              {t(
                "— we usually reply within minutes.",
                "— réponse en quelques minutes.",
                "— نرد عادة خلال دقائق.",
              )}
            </span>
          </div>
        </div>
      </div>
      <Plates />
    </section>
  );
}

const TICKER_ENTRIES = 36;

function Ticker({ secondary = false }: { secondary?: boolean }) {
  const { perfumes, brands } = useEden();
  const sequence = [
    "6104",
    "4308",
    "4206",
    "5205",
    "2603",
    "1410",
    "4502",
    "5401",
    "4609",
    "3610",
    "2403",
    "3104",
  ];
  const entries = secondary
    ? brands
        .slice(0, TICKER_ENTRIES)
        .map((b) => ({ url: brandURL(b.name), name: b.name, ref: "" }))
    : [...perfumes]
        .sort((a, b) => {
          const ai = sequence.indexOf(a.reference);
          const bi = sequence.indexOf(b.reference);
          return (ai === -1 ? sequence.length : ai) - (bi === -1 ? sequence.length : bi);
        })
        .slice(0, TICKER_ENTRIES)
        .map((p) => ({
          url: `/perfume/${p.reference}`,
          name: p.brand || p.name,
          ref: p.reference,
        }));
  if (!entries.length) return null;
  return (
    <div className={"ticker" + (secondary ? " secondary-ticker" : "")} dir="ltr">
      <div className="ticker-track">
        {[0, 1].map((n) => (
          <div key={n} aria-hidden={n === 1}>
            {entries.map((b) => (
              <Link key={b.url} to={b.url} viewTransition tabIndex={n ? -1 : 0}>
                {b.ref && <code>#{b.ref}</code>}
                {b.name}
                <Asterisk aria-hidden size={20} />
              </Link>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function Facts() {
  const { count, houseCount } = useEden();
  return (
    <div className="wrap facts">
      <Link to="/catalog" viewTransition>
        <PerfumeBottle />
        <code>
          <Count value={count()} />
        </code>{" "}
        fragrances
      </Link>
      <Link to="/brands">
        <Landmark />
        <code>
          <Count value={houseCount} />
        </code>{" "}
        houses
      </Link>
      <Link to="/#visit">
        <MapPin />
        <code>
          <Count value={15} />+
        </code>{" "}
        years in Algiers
      </Link>
      <a href={whatsapp()} target="_blank" rel="noreferrer">
        <MessageCircle />
        WhatsApp ordering
      </a>
    </div>
  );
}

function Families() {
  const { perfumes, lang, count } = useEden();
  return (
    <section className="wrap section">
      <Reveal className="heading">
        <h2>Browse by family</h2>
      </Reveal>
      <Reveal className="families">
        {families.map((g, i) => {
          const p =
            perfumes.find((item) => item.reference === ["2603", "5205", "4206"][i]) ??
            perfumes.find((item) => item.gender === g);
          return (
            <Link viewTransition key={g} to={familyURL(g)} className="family">
              <div>
                <h3>{familyName(g, lang)}</h3>
                <code>
                  <Count value={count(g)} />
                </code>
              </div>
              {p && <Packshot item={p} />}
              <ArrowUpRight size={26} />
            </Link>
          );
        })}
      </Reveal>
    </section>
  );
}
function Shelf() {
  const { perfumes, count } = useEden();
  const shelf = useRef<HTMLDivElement>(null);
  function move(dir: number) {
    const row = shelf.current;
    if (!row || !row.firstElementChild) return;
    row.scrollBy({
      left: (row.firstElementChild.clientWidth + 24) * dir * (document.dir === "rtl" ? -1 : 1),
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }
  return (
    <section className="section wrap" id="shelf">
      <Reveal className="heading">
        <h2>On the shelf this week</h2>
        <div className="row">
          <Link className="text-link" viewTransition to="/catalog">
            View all {count()} <ArrowUpRight size={18} />
          </Link>
          <div className="row arrows">
            <button className="round" aria-label="Previous fragrances" onClick={() => move(-1)}>
              <ArrowLeft />
            </button>
            <button className="round" aria-label="Next fragrances" onClick={() => move(1)}>
              <ArrowRight />
            </button>
          </div>
        </div>
      </Reveal>
      <div className="shelf" ref={shelf}>
        {perfumes.slice(0, 6).map((p) => (
          <ProductCard item={p} key={p.reference} />
        ))}
      </div>
    </section>
  );
}

export function Houses({ preview = false }: { preview?: boolean }) {
  const { brands, houseCount } = useEden();
  const [q, setQ] = useState("");
  const list = preview
    ? brands.slice(0, 18)
    : brands
        .filter((b) => normalize(b.name).includes(normalize(q)))
        .sort((a, b) => a.name.localeCompare(b.name));
  return (
    <section className={"wrap section houses " + (preview ? "" : "page")}>
      <Reveal className="heading">
        {preview ? (
          <>
            <h2>
              {houseCount} houses, <i>one counter.</i>
            </h2>
            <Link className="text-link" to="/brands">
              Browse all houses <ArrowUpRight size={18} />
            </Link>
          </>
        ) : (
          <h1>The houses</h1>
        )}
      </Reveal>
      {!preview && (
        <>
          <p>Explore our selection from {houseCount} houses in Algiers.</p>
          <SearchField placeholder="Search brands" value={q} onChange={setQ} />
        </>
      )}
      <div className="houses-grid">
        {list.map((b) => (
          <Link to={brandURL(b.name)} key={b.name} className="brand-tile" viewTransition>
            <HouseMark name={b.name} />
          </Link>
        ))}
      </div>
      {!list.length && (
        <div className="empty">
          <h3>No matches for ‘{q}’.</h3>
          <button className="btn outline-btn" onClick={() => setQ("")}>
            Clear search
          </button>
        </div>
      )}
    </section>
  );
}

function How() {
  return (
    <section className="section wrap">
      <Reveal className="heading">
        <h2>How it works</h2>
      </Reveal>
      <ol className="steps">
        {[
          ["Find it", "Search or browse by house, family or reference."],
          ["Send the reference", "WhatsApp us; we confirm availability and total."],
          ["Collect or deliver", "Pick up at Place du 1er Mai or arrange delivery across Algeria."],
        ].map(([title, text], i) => (
          <li key={title}>
            <Reveal delay={i}>
              <code>0{i + 1}</code>
              <h3>{title}</h3>
              <p>{text}</p>
            </Reveal>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Visit() {
  return (
    <section id="visit" className="wrap section visit">
      <Reveal>
        <h2>Visit the counter</h2>
        <div className="visit-line">
          <MapPin />
          <p>{address}</p>
        </div>
        <div className="visit-line">
          <Clock />
          <p>
            Saturday–Thursday 9:00–19:00
            <br />
            Friday closed.
          </p>
        </div>
        <div className="visit-line">
          <MessageCircle />
          <div className="flex flex-col items-start">
            <a href="tel:+213661808980" dir="ltr">
              +213 661 808 980
            </a>
            <a href="tel:+213550660064" dir="ltr">
              +213 550 660 064
            </a>
            <a href={`mailto:${email}`}>{email}</a>
          </div>
        </div>
        <div className="row flex-wrap">
          <a href={directions} target="_blank" rel="noreferrer" className="btn outline-btn">
            <Navigation size={18} /> Get directions
          </a>
          <WhatsApp label="Message us" />
        </div>
      </Reveal>
      <Reveal className="shop" delay={1}>
        <img
          loading="lazy"
          src="/images/store.webp"
          alt="Illustration of the perfume counter in Algiers"
        />
        <a className="map-card" href={directions} target="_blank" rel="noreferrer">
          <MapPin />
          <span>
            Place du 1er Mai<small>Algiers, Algeria</small>
          </span>
          <ArrowUpRight size={20} />
        </a>
      </Reveal>
    </section>
  );
}
function Social() {
  return (
    <section className="wrap section social">
      <Reveal className="heading">
        <h2>Follow the shelf</h2>
        <ArrowDown />
      </Reveal>
      <div className="grid gap-4 sm:grid-cols-2">
        <a href="https://www.instagram.com/eden._.parfum/" target="_blank" rel="noreferrer">
          <span>
            Instagram<small>@eden._.parfum</small>
          </span>
          <ArrowUpRight />
        </a>
        <a href="https://www.tiktok.com/@eden.parfum58" target="_blank" rel="noreferrer">
          <span>
            TikTok<small>@eden.parfum58</small>
          </span>
          <ArrowUpRight />
        </a>
      </div>
    </section>
  );
}
export default function Home() {
  return (
    <>
      <Hero />
      <Ticker />
      <Facts />
      <Families />
      <Shelf />
      <Houses preview />
      <Ticker secondary />
      <How />
      <Visit />
      <Social />
    </>
  );
}
export function Maintenance() {
  return (
    <main className="maintenance wrap">
      <Logo />
      <div>
        <Store size={40} />
        <h1>We're restocking the shelves.</h1>
        <p>The catalog is being updated. Message us on WhatsApp for availability.</p>
        <WhatsApp />
      </div>
      <p>{hours}</p>
    </main>
  );
}
