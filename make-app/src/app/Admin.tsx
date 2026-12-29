import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Link, NavLink, Outlet, useNavigate, useParams, useSearchParams } from "react-router";
import {
  Activity as ActivityIcon,
  ArrowLeft,
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Landmark,
  LayoutGrid,
  LogOut,
  Pencil,
  PerfumeBottle,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { useReducedMotion } from "motion/react";
import * as motion from "motion/react-m";
import { BrandPicker, HouseMark, Modal, Packshot, SearchField, Tier } from "./Components";
import { useLoading } from "./Catalog";
import { Logo } from "./Layout";
import {
  getToken,
  login,
  logout,
  photoUrl,
  verifySession,
} from "./api";
import {
  families,
  familyName,
  matches,
  normalize,
  type Brand,
  type Gender,
  type Perfume,
  useEden,
} from "./data";

const ADMIN_HOME = "/admin/overview";

export function Login() {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  useEffect(() => {
    if (!getToken()) return;
    let active = true;
    verifySession().then((valid) => {
      if (active && valid) navigate(ADMIN_HOME, { replace: true });
    });
    return () => {
      active = false;
    };
  }, [navigate]);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const username = String(data.get("user") || "").trim();
    const password = String(data.get("pass") || "");
    if (!username || !password) {
      setError("Enter your username and password.");
      return;
    }
    setPending(true);
    setError("");
    try {
      await login(username, password);
      navigate(ADMIN_HOME, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Incorrect username or password.");
    } finally {
      setPending(false);
    }
  }
  return (
    <main className="login">
      <section>
        <Logo note={false} />
        <p className="serif">Catalog management for the Eden Parfum team.</p>
        <code>Algiers · #4308</code>
      </section>
      <form onSubmit={submit}>
        <Link to="/" className="text-link">
          <ArrowLeft size={18} />
          Back to site
        </Link>
        <h1>Sign in</h1>
        <p>Use your Eden Parfum admin credentials.</p>
        <label>
          Username
          <input className="field" autoComplete="username" name="user" required />
        </label>
        <label>
          Password
          <input
            className="field"
            autoComplete="current-password"
            type="password"
            name="pass"
            required
          />
        </label>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <button className="btn primary w-full" disabled={pending}>
          {pending ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </main>
  );
}
export default function Admin() {
  const navigate = useNavigate();
  const reduce = useReducedMotion();
  const { notify, refreshActivity } = useEden();
  const [checked, setChecked] = useState(false);
  useEffect(() => {
    let active = true;
    if (!getToken()) {
      navigate("/admin", { replace: true });
      return;
    }
    verifySession().then((valid) => {
      if (!active) return;
      if (!valid) {
        navigate("/admin", { replace: true });
        return;
      }
      setChecked(true);
      void refreshActivity();
    });
    return () => {
      active = false;
    };
  }, [navigate, refreshActivity]);
  async function signOut() {
    await logout();
    notify("Signed out");
    navigate("/admin", { replace: true });
  }
  if (!checked) return null;
  return (
    <div className="admin">
      <motion.aside
        initial={reduce ? false : { x: -20, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 320, damping: 32 }}
      >
        <Logo note={false} />
        <nav>
          <NavLink to="/admin/overview">
            <LayoutGrid />
            Overview
          </NavLink>
          <NavLink to="/admin/perfumes">
            <PerfumeBottle />
            Perfumes
          </NavLink>
          <NavLink to="/admin/brands">
            <Landmark />
            Brands
          </NavLink>
          <NavLink to="/admin/activity">
            <ActivityIcon />
            Activity
          </NavLink>
        </nav>
        <div>
          <Link to="/">
            View site <ArrowUpRight />
          </Link>
          <a
            href="/admin"
            onClick={(e) => {
              e.preventDefault();
              void signOut();
            }}
          >
            <LogOut /> Sign out
          </a>
        </div>
      </motion.aside>
      <main>
        <Outlet />
      </main>
    </div>
  );
}
function AdminHeader({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="admin-title between">
      <h1>{title}</h1>
      <div className="row flex-wrap">{children}</div>
    </div>
  );
}
export function Stats() {
  const { count, houseCount } = useEden();
  return (
    <div className="stats">
      {[
        ["Perfumes", count()],
        ["Brands", houseCount],
        ["Families", 3],
        ["Cabinets", 40],
      ].map(([label, n]) => (
        <div key={label}>
          {label}
          <code>{n}</code>
        </div>
      ))}
    </div>
  );
}
const addLink = (
  <Link className="btn primary" to="/admin/perfumes/new">
    <Plus size={18} />
    Add perfume
  </Link>
);
export function Overview() {
  const { perfumes } = useEden();
  const [add, setAdd] = useState(false);
  return (
    <>
      <AdminHeader title="Overview">
        <button className="btn outline-btn" onClick={() => setAdd(true)}>
          <Plus size={18} />
          Add brand
        </button>
        {addLink}
      </AdminHeader>
      <p className="admin-note">Welcome back to the Eden Parfum catalog.</p>
      <Stats />
      <div className="between list-heading">
        <h2>Recently added</h2>
        <Link className="text-link" to="/admin/perfumes">
          View perfumes <ArrowUpRight size={18} />
        </Link>
      </div>
      <PerfumeTable items={perfumes.slice(0, 6)} />
      {add && <BrandForm close={() => setAdd(false)} />}
    </>
  );
}
export function PerfumeTable({
  items,
  remove,
}: {
  items: Perfume[];
  remove?: (p: Perfume) => void;
}) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Reference</th>
            <th>Name</th>
            <th>Brand</th>
            <th>Family</th>
            {remove && (
              <>
                <th>Tier</th>
                <th>Availability</th>
              </>
            )}
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {items.map((p) => (
            <tr key={p.reference}>
              <td>
                <div className="row">
                  <div className="thumb">
                    <Packshot item={p} />
                  </div>
                  <code>#{p.reference}</code>
                </div>
              </td>
              <td>
                <Link to={`/admin/perfumes/${p.reference}`}>
                  <bdi>{p.name}</bdi>
                </Link>
              </td>
              <td>{p.brand || "—"}</td>
              <td>{familyName(p.gender)}</td>
              {remove && (
                <>
                  <td>{p.multiplier ? <Tier value={p.multiplier} /> : "—"}</td>
                  <td>
                    <span className={"availability " + (p.is_available ? "available" : "")}>
                      {p.is_available ? "Available" : "Unavailable"}
                    </span>
                  </td>
                </>
              )}
              <td>
                <div className="flex">
                  <Link
                    className="icon-btn"
                    to={`/admin/perfumes/${p.reference}`}
                    aria-label={`Edit ${p.name}`}
                    title="Edit"
                  >
                    <Pencil size={18} />
                  </Link>
                  {remove && (
                    <button
                      className="icon-btn"
                      title="Delete"
                      aria-label={`Delete ${p.name}`}
                      onClick={() => remove(p)}
                    >
                      <Trash2 size={18} />
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
export function Confirm({
  name,
  close,
  confirm,
  children,
}: {
  name: string;
  close: () => void;
  confirm: () => void;
  children?: ReactNode;
}) {
  return (
    <Modal title={`Delete ${name}?`} close={close}>
      <p>{children || "This will remove it from the catalog. This action cannot be undone."}</p>
      <div className="row">
        <button className="btn outline-btn" onClick={close}>
          Cancel
        </button>
        <button className="btn primary" onClick={confirm}>
          <Trash2 size={18} />
          Delete
        </button>
      </div>
    </Modal>
  );
}
function FamilySelect({
  value,
  change,
  all = false,
}: {
  value: string;
  change: (v: string) => void;
  all?: boolean;
}) {
  return (
    <select
      aria-label="Family"
      className="field"
      value={value}
      onChange={(e) => change(e.target.value)}
    >
      {all && <option value="">All families</option>}
      {families.map((g) => (
        <option value={g} key={g}>
          {familyName(g)}
        </option>
      ))}
    </select>
  );
}
export function Perfumes() {
  const { perfumes, removePerfume, notify } = useEden();
  const [query, setQuery] = useState("");
  const [brand, setBrand] = useState("");
  const [gender, setGender] = useState("");
  const [page, setPage] = useState(0);
  const [target, setTarget] = useState<Perfume>();
  const [params] = useSearchParams();
  const loading = useLoading() || params.get("state") === "loading";
  const items = perfumes.filter((p) => matches(p, query, brand, gender));
  const size = 8;
  const start = Math.max(0, Math.min(page, Math.ceil(items.length / size) - 1)) * size;
  async function remove() {
    if (!target) return;
    try {
      await removePerfume(target);
      notify("Perfume deleted");
      setTarget(undefined);
    } catch (error) {
      notify(error instanceof Error ? error.message : "Could not delete perfume");
    }
  }
  return (
    <>
      <AdminHeader title="Perfumes">{addLink}</AdminHeader>
      <div className="admin-tools">
        <SearchField
          placeholder="Search name, brand or reference"
          value={query}
          onChange={(v) => {
            setQuery(v);
            setPage(0);
          }}
        />
        <BrandPicker
          value={brand}
          change={(v) => {
            setBrand(v);
            setPage(0);
          }}
        />
        <FamilySelect
          all
          value={gender}
          change={(v) => {
            setGender(v);
            setPage(0);
          }}
        />
      </div>
      {loading ? (
        <div className="space-y-3" aria-label="Loading perfumes">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="shimmer h-14" />
          ))}
        </div>
      ) : !items.length ? (
        <div className="empty">
          <h2>No perfumes found</h2>
          <button
            className="btn outline-btn"
            onClick={() => {
              setQuery("");
              setGender("");
              setBrand("");
            }}
          >
            Clear filters
          </button>
        </div>
      ) : (
        <>
          <PerfumeTable items={items.slice(start, start + size)} remove={setTarget} />
          <div className="between mt-5">
            <code>
              {start + 1}–{Math.min(items.length, start + size)} of {items.length} perfumes
            </code>
            <div className="row">
              <button
                className="round"
                aria-label="Previous"
                disabled={!start}
                onClick={() => setPage(start / size - 1)}
              >
                <ChevronLeft />
              </button>
              <button
                className="round"
                aria-label="Next"
                disabled={start + size >= items.length}
                onClick={() => setPage(start / size + 1)}
              >
                <ChevronRight />
              </button>
            </div>
          </div>
        </>
      )}
      {target && <Confirm name={target.name} close={() => setTarget(undefined)} confirm={remove} />}
    </>
  );
}
function ImageInput({
  value,
  onChange,
  logo = false,
}: {
  value?: string;
  onChange: (v: string) => void;
  logo?: boolean;
}) {
  const preview = photoUrl(value);
  const [failed, setFailed] = useState("");
  return (
    <div className="photo-input">
      <input
        type="text"
        className="field mono"
        dir="ltr"
        aria-label={logo ? "Logo path or URL" : "Image path or URL"}
        placeholder={
          logo ? "photos/brand-logo.png or https://…" : "photos/Fragrances/name.avif or https://…"
        }
        value={value || ""}
        onChange={(e) => {
          setFailed("");
          onChange(e.target.value);
        }}
      />
      {preview && preview !== failed && (
        <div className="dropzone">
          <img
            src={preview}
            alt={logo ? "Logo preview" : "Packshot preview"}
            onError={() => setFailed(preview)}
          />
        </div>
      )}
      {value && (
        <button className="text-link" type="button" onClick={() => onChange("")}>
          <X size={15} />
          Remove image
        </button>
      )}
    </div>
  );
}
export function PerfumeForm() {
  const { ref } = useParams();
  const navigate = useNavigate();
  const { perfumes, savePerfume, notify } = useEden();
  const old = perfumes.find((p) => p.reference === ref);
  let next = (Math.max(1000, ...perfumes.map((item) => Number(item.reference) || 0)) + 1) % 10000;
  const used = new Set(perfumes.map((item) => Number(item.reference)));
  while (used.size < 10000 && used.has(next)) next = (next + 1) % 10000;
  const [p, setP] = useState<Perfume>(
    old || {
      name: "",
      brand: "",
      reference: String(next).padStart(4, "0"),
      gender: "Women",
      is_available: true,
    },
  );
  const [errors, setErrors] = useState({ name: "", ref: "" });
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const back = "/admin/perfumes";
  async function save(e: FormEvent) {
    e.preventDefault();
    const issues = {
      name: p.name.trim() ? "" : "Enter a name.",
      ref: !/^[0-9]{4}$/.test(p.reference)
        ? "Use four digits."
        : perfumes.some((item) => item.id !== old?.id && p.reference === item.reference)
          ? "This reference is already used."
          : "",
    };
    setErrors(issues);
    setFormError("");
    if (issues.name || issues.ref) {
      document.querySelector(".form-fields")?.scrollIntoView({ block: "start" });
      return;
    }
    const record = { ...p, name: p.name.trim(), description: p.description?.trim() };
    setSaving(true);
    try {
      await savePerfume(record);
      notify("Perfume saved");
      navigate(back);
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Could not save perfume.");
    } finally {
      setSaving(false);
    }
  }
  if (ref !== "new" && !old)
    return (
      <>
        <AdminHeader title="Perfume not found" />
        <Link to={back}>Back to perfumes</Link>
      </>
    );
  return (
    <form onSubmit={save}>
      <Link className="text-link" to={back}>
        <ArrowLeft size={18} />
        Perfumes
      </Link>
      <AdminHeader title={old ? "Edit perfume" : "Add perfume"} />
      <div className="form-columns">
        <div className="form-fields">
          <label>
            Reference
            <input
              className="field mono"
              inputMode="numeric"
              maxLength={4}
              value={p.reference}
              onChange={(e) => setP({ ...p, reference: e.target.value })}
            />
            {errors.ref && (
              <small className="form-error" role="alert">
                {errors.ref}
              </small>
            )}
          </label>
          <label>
            Name
            <input
              className="field"
              dir="auto"
              value={p.name}
              onChange={(e) => setP({ ...p, name: e.target.value })}
            />
            {errors.name && (
              <small className="form-error" role="alert">
                {errors.name}
              </small>
            )}
          </label>
          <div>
            Brand
            <div className="form-brand row">
              <BrandPicker optional value={p.brand} change={(brand) => setP({ ...p, brand })} />
              {p.brand && <HouseMark name={p.brand} />}
            </div>
          </div>
          <label>
            Family
            <FamilySelect
              value={p.gender}
              change={(gender) => setP({ ...p, gender: gender as Gender })}
            />
          </label>
          <label>
            Description
            <textarea
              className="field"
              rows={4}
              value={p.description || ""}
              onChange={(e) => setP({ ...p, description: e.target.value })}
            />
          </label>
          <button
            role="switch"
            type="button"
            aria-checked={p.is_available}
            className="row switch"
            onClick={() => setP({ ...p, is_available: !p.is_available })}
          >
            <span />
            Available in store
          </button>
        </div>
        <div className="photo-field">
          Image
          <ImageInput value={p.image} onChange={(image) => setP({ ...p, image })} />
          <small>
            Path in the photo library (e.g. photos/Fragrances/name.avif) or a full image URL.
          </small>
        </div>
      </div>
      {formError && (
        <p className="form-error" role="alert">
          {formError}
        </p>
      )}
      <div className="save-bar row">
        <Link to={back} className="btn outline-btn">
          Cancel
        </Link>
        <button className="btn primary" disabled={saving}>
          <Check size={18} />
          {saving ? "Saving…" : "Save perfume"}
        </button>
      </div>
    </form>
  );
}
function BrandForm({ old, close }: { old?: Brand; close: () => void }) {
  const { brands, saveBrand, notify } = useEden();
  const [name, setName] = useState(old?.name || "");
  const [logo, setLogo] = useState(old?.logo || "");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  async function submit(e: FormEvent) {
    e.preventDefault();
    const record: Brand = { id: old?.id, name: name.trim(), logo: logo.trim() || undefined };
    if (!record.name) {
      setError("Enter a brand name.");
      return;
    }
    if (brands.some((b) => b.id !== old?.id && normalize(b.name) === normalize(record.name))) {
      setError("This brand already exists.");
      return;
    }
    if (record.logo && !/^(https?:\/\/|\/|photos\/|data:image\/)/.test(record.logo)) {
      setError("Use a photo path (photos/…) or a full image URL.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await saveBrand(record);
      notify("Brand saved");
      close();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save brand.");
    } finally {
      setSaving(false);
    }
  }
  return (
    <Modal title={old ? "Edit brand" : "Add brand"} close={close}>
      <form className="brand-form" onSubmit={submit}>
        <label>
          Name
          <input
            autoFocus
            className="field"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        <div>
          Logo
          <ImageInput logo value={logo} onChange={setLogo} />
        </div>
        <div className="brand-preview">
          <HouseMark name={name || "Brand preview"} logo={photoUrl(logo)} />
        </div>
        {error && (
          <small className="form-error" role="alert">
            {error}
          </small>
        )}
        <div className="row justify-end">
          <button type="button" className="btn outline-btn" onClick={close}>
            Cancel
          </button>
          <button className="btn primary" disabled={saving}>
            {saving ? "Saving…" : "Save brand"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
export function Brands() {
  const { brands, perfumes, removeBrand, notify } = useEden();
  const [edit, setEdit] = useState<Brand | "new">();
  const [target, setTarget] = useState<Brand>();
  const [query, setQuery] = useState("");
  const shown = brands.filter((b) => normalize(b.name).includes(normalize(query)));
  async function remove() {
    if (!target) return;
    try {
      await removeBrand(target);
      notify("Brand deleted");
      setTarget(undefined);
    } catch (error) {
      notify(error instanceof Error ? error.message : "Could not delete brand");
    }
  }
  return (
    <>
      <AdminHeader title="Brands">
        <button className="btn primary" onClick={() => setEdit("new")}>
          <Plus size={18} />
          Add brand
        </button>
      </AdminHeader>
      <div className="admin-tools">
        <SearchField value={query} onChange={setQuery} placeholder="Search brands" />
      </div>
      <div className="brand-manager">
        {shown.map((b) => {
          const n = perfumes.filter((p) => p.brand === b.name).length;
          return (
            <article key={b.name}>
              <HouseMark name={b.name} />
              <h2>{b.name}</h2>
              <code>
                {n} perfume{n === 1 ? "" : "s"}
              </code>
              <div className="flex">
                <button
                  className="icon-btn"
                  title="Edit"
                  aria-label={`Edit ${b.name}`}
                  onClick={() => setEdit(b)}
                >
                  <Pencil size={18} />
                </button>
                <button
                  className="icon-btn"
                  title="Delete"
                  aria-label={`Delete ${b.name}`}
                  onClick={() => setTarget(b)}
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </article>
          );
        })}
      </div>
      {!shown.length && (
        <div className="empty">
          <h2>No brands found</h2>
          <button onClick={() => setQuery("")} className="btn outline-btn">
            Clear search
          </button>
        </div>
      )}
      {edit && (
        <BrandForm old={edit === "new" ? undefined : edit} close={() => setEdit(undefined)} />
      )}
      {target && (
        <Confirm name={target.name} close={() => setTarget(undefined)} confirm={remove}>
          This will remove the brand. Its perfumes will remain in the catalog without a brand.
        </Confirm>
      )}
    </>
  );
}
export function Activity() {
  const { activity } = useEden();
  const [query, setQuery] = useState("");
  const [action, setAction] = useState("");
  const items = activity.filter(
    (e) => (!action || action === e.action) && normalize(e.item).includes(normalize(query)),
  );
  return (
    <>
      <AdminHeader title="Activity" />
      <div className="admin-tools">
        <SearchField value={query} onChange={setQuery} placeholder="Search items" />
        <select
          aria-label="Action"
          className="field"
          value={action}
          onChange={(e) => setAction(e.target.value)}
        >
          <option value="">All actions</option>
          {[...new Set(activity.map((e) => e.action))].map((a) => (
            <option key={a}>{a}</option>
          ))}
        </select>
      </div>
      {items.length ? (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Action</th>
                <th>Item</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, i) => (
                <tr key={i}>
                  <td>
                    {item.date.toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}
                  </td>
                  <td>{item.action}</td>
                  <td>{item.item}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p>No matching activity yet.</p>
      )}
    </>
  );
}
