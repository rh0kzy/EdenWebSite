import { useState } from "react";
import { Link, useNavigate } from "react-router";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  MessageCircle,
  PerfumeBottle,
  Search,
} from "lucide-react";
import {
  BrandPicker,
  HouseMark,
  ProductCard,
  SearchField,
  Skeleton,
  Tier,
  WhatsApp,
} from "./Components";
import { EmptyResults, GenderPills, LoadMore } from "./Catalog";
import { Confirm, PerfumeTable, Stats } from "./Admin";
import { samples, tiers, useEden } from "./data";

const colors = [
  ["Chalk", "#F3F1EB", "Page background"],
  ["Paper", "#FCFBF8", "Cards and fields"],
  ["Ink", "#111C2B", "Text and footer"],
  ["Eden Gold", "#D4AF5C", "Actions and selections"],
  ["Antique Gold", "#AC8128", "Display accents and hover"],
  ["Deep Gold", "#8C6514", "Links and small text"],
  ["Saffron", "#F2A93B", "Tiers and focus"],
  ["Mist", "#D9DCE3", "Borders and disabled"],
  ["Success", "#1F7A4D", "Availability only"],
];
const frames = [
  ["P1 Home", "/"],
  ["P2 Catalog", "/catalog"],
  ["Filtered · Unisex", "/catalog?family=Unisex"],
  ["Empty", "/catalog?q=xyz"],
  ["Catalog loading", "/catalog?state=loading"],
  ["Catalog error", "/catalog?state=error"],
  ["P3 Detail", "/perfume/4308"],
  ["Detail loading", "/perfume/4308?state=loading"],
  ["Not found", "/perfume/missing"],
  ["P4 Houses", "/brands"],
  ["P5 Maintenance", "/maintenance"],
  ["A1 Admin Login", "/admin"],
  ["A2 Admin Overview", "/admin/overview"],
  ["A3 Perfumes", "/admin/perfumes"],
  ["A4 Perfume Form", "/admin/perfumes/4308"],
  ["A5 Brands", "/admin/brands"],
  ["A6 Activity", "/admin/activity"],
  ["Motion", "/motion"],
];
const motionRules = [
  [
    "Home entrance",
    "240–900 ms",
    "Settle the header in 240 ms. Mask each headline line, rise 24 px and stagger by 60 ms. Fade search at +120 ms. Scale the composition from 0.96 to 1 and gently separate the two planes on scroll.",
  ],
  [
    "Section reveals",
    "560 ms",
    "Trigger once at 15% visibility. Fade from 0 to 1 and rise 20 px. Stagger editorial rows by 70 ms. Keep individual grid items still.",
  ],
  [
    "Reference ticker",
    "36 s · linear",
    "Duplicate the strip, mask both edges and translate by half the track width. Pause on hover or keyboard focus.",
  ],
  [
    "Facts and families",
    "900 ms · ease-out",
    "Count up once when visible. Use tabular numerals and preserve the final value for assistive technology.",
  ],
  [
    "Perfume cards",
    "280 / 400 ms",
    "On hover or focus, lift 4 px. Scale the packshot to 1.04 in 400 ms. Reveal the action bar from 12 px below.",
  ],
  [
    "Family panels",
    "400 ms",
    "Change Chalk to Paper. Lift the bottle 8 px and rotate −1°. Nudge the arrow 4 px.",
  ],
  [
    "Sticky navigation",
    "280 ms",
    "At 32 px, change from 84 to 64 px with a hairline and 90% Chalk backdrop. After 200 px hide on descent, restore on ascent.",
  ],
  [
    "Catalog",
    "180 / 240 ms",
    "Debounce search for 180 ms. Reposition chips and cards with FLIP in 240 ms. Shimmer in 1.4 s cycles, append in 30 ms steps. Browser Back restores query, filters, sort, result limit and scroll position.",
  ],
  [
    "Detail",
    "560 ms",
    "Reveal the well, then the details 80 ms later. Hover: Antique Gold. Press: scale to 0.97.",
  ],
  [
    "Page change",
    "280 ms",
    "Use View Transitions to cross-fade and translate 12 px between home, catalog and detail. Fall back to immediate navigation.",
  ],
  [
    "Menu and dialogs",
    "Spring · 320 / 32",
    "Use stiffness 320 and damping 32 for sheets and sidebar. Stagger mobile links by 40 ms. Scale dialogs from 0.98 to 1.",
  ],
  [
    "Reduced motion",
    "120 ms",
    "Disable float, parallax, counting, stagger and moving strips. Keep brief opacity feedback only.",
  ],
];
function GuideHeading({ motion = false }: { motion?: boolean }) {
  return (
    <div className="heading">
      <h1>{motion ? "Motion" : "Foundations"}</h1>
      <Link className="text-link" to={motion ? "/foundations" : "/motion"}>
        {motion ? "Foundations" : "Motion"} <ArrowRight size={18} />
      </Link>
    </div>
  );
}
function Tokens() {
  return (
    <div className="spec-list">
      {[
        ["Micro", "160 ms"],
        ["Standard", "280 ms"],
        ["Reveal", "560 ms"],
        ["Ease", "cubic-bezier(0.22, 1, 0.36, 1)"],
        ["Springs", "Stiffness 320 · damping 32"],
      ].map(([name, spec]) => (
        <div key={name}>
          <strong>{name}</strong>
          <span>{spec}</span>
        </div>
      ))}
    </div>
  );
}
export function MotionSheet() {
  return (
    <section className="wrap section page guide">
      <GuideHeading motion />
      <p>
        Use transform and opacity for movement. Keep content available without waiting for
        animation.
      </p>
      <section>
        <h2>Motion tokens</h2>
        <Tokens />
      </section>
      <section>
        <h2>Interaction notes</h2>
        {motionRules.map(([title, duration, description]) => (
          <div className="rule" key={title}>
            <h3>{title}</h3>
            <span>{duration}</span>
            <p>{description}</p>
          </div>
        ))}
      </section>
    </section>
  );
}
export default function Foundations() {
  const { notify } = useEden();
  const navigate = useNavigate();
  const [gender, setGender] = useState("");
  const [brand, setBrand] = useState("");
  const [modal, setModal] = useState(false);
  const [shown, setShown] = useState(60);
  return (
    <section className="wrap section page guide">
      <GuideHeading />
      <p>La Blanche Index · EDEN PARFUM, Algiers</p>
      <section>
        <h2>Prototype index</h2>
        <p>
          Public layouts adapt from Desktop (1440) to Mobile (390). Admin layouts adapt from 1440 to
          1024. The catalog and admin are connected to the Eden WebSite database (Supabase).
        </p>
        <div className="frames">
          {frames.map(([title, url]) => (
            <Link to={url} key={title}>
              {title}
              <ArrowUpRight size={18} />
            </Link>
          ))}
        </div>
      </section>
      <section>
        <h2>Color</h2>
        <div className="swatches">
          {colors.map(([name, value, usage]) => (
            <div key={value}>
              <div style={{ backgroundColor: value }} />
              <strong>{name}</strong>
              <span>{value}</span>
              <small>{usage}</small>
            </div>
          ))}
        </div>
      </section>
      <section>
        <h2>Type</h2>
        <div className="type-sample">
          <p className="serif">
            Instrument Serif
            <br />
            <i>Remembered by.</i>
          </p>
          <span>Regular and italic · 88 / 72 / 48 / 28 px · −0.02 em</span>
        </div>
        <div className="type-sample">
          <p>Archivo · A handpicked collection in Algiers.</p>
          <span>400 / 500 / 600 · 17 / 14 / 12 px · body 1.6</span>
        </div>
        <div className="type-sample">
          <code>#4308 · 507 fragrances · ×2</code>
          <span>IBM Plex Mono · 500 · references, counts, tiers</span>
        </div>
      </section>
      <section>
        <h2>Layout and icons</h2>
        <div className="spec-list">
          <div>
            <strong>Grid</strong>12 columns · 1320 px maximum · 24 px gutters
          </div>
          <div>
            <strong>Mobile</strong>4 columns · 16 px margins · 12 px card gaps
          </div>
          <div>
            <strong>Spacing</strong>4 · 8 · 12 · 16 · 24 · 32 · 48 · 72 · 112 px
          </div>
          <div>
            <strong>Radius</strong>10 px controls · 16 px wells · full pill stamps
          </div>
          <div>
            <strong>Hairline</strong>1 px Mist · 2 px Saffron focus with 2 px offset
          </div>
          <div>
            <strong>Lucide</strong>
            <span className="row">
              <PerfumeBottle />
              <MessageCircle size={20} />
              <Search /> 20 / 24 px · 1.5 px stroke
            </span>
          </div>
        </div>
      </section>
      <section>
        <h2>Motion</h2>
        <Tokens />
      </section>
      <section className="spec-controls">
        <h2>Actions and fields</h2>
        <div className="row flex-wrap">
          <button className="btn primary" onClick={() => notify("Perfume saved")}>
            <Check size={18} />
            Show toast
          </button>
          <button className="btn outline-btn" onClick={() => setModal(true)}>
            Open modal
          </button>
          <Link className="btn ghost" to="/catalog">
            Browse
          </Link>
          <WhatsApp />
          <Link to="/brands" className="round" aria-label="Houses">
            <ArrowUpRight />
          </Link>
          <button className="btn outline-btn" disabled>
            Disabled
          </button>
        </div>
        <div className="spec-fields">
          <input className="field" aria-label="Name" placeholder="Name" />
          <BrandPicker value={brand} change={setBrand} />
          <SearchField suggest />
        </div>
        <div className="row flex-wrap">
          <GenderPills value={gender} change={setGender} />
          <Link to="/catalog?family=Women" className="chip">
            Women <code>276</code>
          </Link>
          {tiers.map((v) => (
            <Tier key={v} value={v} />
          ))}
        </div>
        {modal && (
          <Confirm
            name="sample card"
            close={() => setModal(false)}
            confirm={() => {
              setModal(false);
              notify("Sample dismissed");
            }}
          >
            This demonstration does not change the catalog.
          </Confirm>
        )}
      </section>
      <section>
        <div className="heading">
          <h2>Index cards</h2>
          <Link className="text-link" to="/catalog">
            View all <ArrowUpRight size={18} />
          </Link>
        </div>
        <div className="products">
          <ProductCard item={samples[0]} />
          <ProductCard item={samples[1]} showHover />
          <Skeleton />
          <ProductCard item={{ ...samples[10], image: undefined, brand: "" }} />
        </div>
        <div className="brand-tile my-8">
          <HouseMark name="Creed" />
        </div>
        <Stats />
      </section>
      <section>
        <h2>Rows and states</h2>
        <PerfumeTable items={samples.slice(0, 1)} />
        <p className="my-6">Full-catalog pagination specimen</p>
        <LoadMore total={507} shown={shown} more={() => setShown(Math.min(shown + 60, 507))} />
        <div className="mt-8">
          <EmptyResults query="xyz" reset={() => navigate("/catalog", { viewTransition: true })} />
        </div>
      </section>
      <h2>Footer</h2>
    </section>
  );
}
