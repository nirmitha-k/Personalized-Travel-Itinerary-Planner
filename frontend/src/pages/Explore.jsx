import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";

const CATS = ["All", "Beach", "Mountain", "City", "Cultural", "Food"];

export default function Explore() {
  const [cat, setCat] = useState("All");
  const [list, setList] = useState(null);
  const [open, setOpen] = useState(null);
  const [err, setErr] = useState("");
  const nav = useNavigate();
  useEffect(() => { setList(null); api.explore(cat).then(setList).catch((e) => setErr(e.message)); }, [cat]);
  return (
    <>
      <h1>Explore</h1><p className="sub">Trending destinations. Pick one to start planning.</p>
      <div className="chips mb">{CATS.map((c) => <button key={c} className={`chip ${cat === c ? "on" : ""}`} aria-pressed={cat === c} onClick={() => { setCat(c); setOpen(null); }}>{c}</button>)}</div>
      {err && <div className="err">{err}</div>}
      {!list ? <p>Loading…</p> : <div className="grid">{list.map((d) => (
        <div className="card tile" key={d.name}>
          <div className="pic">{d.name[0]}</div>
          <div className="t"><b>{d.name}, India</b><small>{d.category} · ★ {d.rating} · {d.reviews.toLocaleString()} reviews · {"₹".repeat(d.price)}</small>
            {open === d.name && <div className="detail"><p>{d.overview}</p><small>Best time: {d.best_time}</small><small>Average budget: ₹{d.avg_budget.toLocaleString("en-IN")} a day</small><div className="chips">{d.highlights.map((h) => <span className="chip sm" key={h}>{h}</span>)}</div></div>}
            <div className="acts"><button className="ib" onClick={() => setOpen(open === d.name ? null : d.name)}>{open === d.name ? "Hide details" : "Details"}</button><button className="ib on" onClick={() => nav(`/app/plan?dest=${encodeURIComponent(d.name)}`)}>Plan this trip</button></div></div>
        </div>))}</div>}
    </>
  );
}
