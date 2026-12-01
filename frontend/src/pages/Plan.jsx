import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { api } from "../api";

const STYLES = ["Luxury", "Backpacking", "Cultural", "Adventure", "Romantic"];
const PACES = ["relaxed", "moderate", "fast"];
const INTERESTS = ["food", "history", "nature", "art", "nightlife", "beaches"];
const addDays = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);

export default function Plan() {
  const [params] = useSearchParams();
  const nav = useNavigate();
  const [step, setStep] = useState(1);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState("");
  const [f, setF] = useState({ destination: params.get("dest") || "", start_date: addDays(7), end_date: addDays(10), style: "Cultural", pace: "moderate", interests: ["food", "history"], group_size: 1, budget_per_day: 2000, notes: "" });
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));
  const toggle = (i) => set("interests", f.interests.includes(i) ? f.interests.filter((x) => x !== i) : [...f.interests, i]);

  function next() {
    if (!f.destination.trim()) return setErr("Enter a destination to continue.");
    if (f.end_date < f.start_date) return setErr("Choose an end date on or after the start date.");
    setErr(""); setStep(2);
  }
  async function submit() {
    if (f.group_size < 1) return setErr("Group size must be at least 1.");
    setErr(""); setBusy("Creating trip…");
    try {
      const { destination, start_date, end_date, ...p } = f;
      const trip = await api.createTrip({ destination, start_date, end_date, preferences: { ...p, style: p.style.toLowerCase(), group_size: +p.group_size, budget_per_day: +p.budget_per_day } });
      setBusy("Writing your itinerary…");
      await api.generate(trip.id);
      nav(`/app/trips/${trip.id}`);
    } catch (x) { setErr(x.message); setBusy(""); }
  }
  const Chip = ({ on, onClick, children }) => <button type="button" className={`chip ${on ? "on" : ""}`} aria-pressed={on} onClick={onClick}>{children}</button>;
  return (
    <div className="wiz">
      <h1>Plan a trip</h1><p className="sub">Three short steps.</p>
      <div className="steps">{[1, 2, 3].map((i) => <i key={i} className={i <= step ? "on" : ""} />)}</div>
      <div className="card">
        {step === 1 && <>
          <h2>Essential details</h2>
          <label htmlFor="d">Destination</label><input id="d" value={f.destination} onChange={(e) => set("destination", e.target.value)} placeholder="Hyderabad, Varanasi, Goa…" />
          <div className="row2"><div><label htmlFor="s">Start date</label><input id="s" type="date" value={f.start_date} onChange={(e) => set("start_date", e.target.value)} /></div>
            <div><label htmlFor="e">End date</label><input id="e" type="date" value={f.end_date} onChange={(e) => set("end_date", e.target.value)} /></div></div>
        </>}
        {step === 2 && <>
          <h2>Style and interests</h2>
          <label>Travel style</label><div className="chips">{STYLES.map((s) => <Chip key={s} on={f.style === s} onClick={() => set("style", s)}>{s}</Chip>)}</div>
          <label>Pace</label><div className="chips">{PACES.map((s) => <Chip key={s} on={f.pace === s} onClick={() => set("pace", s)}>{s[0].toUpperCase() + s.slice(1)}</Chip>)}</div>
          <label>Interests</label><div className="chips">{INTERESTS.map((s) => <Chip key={s} on={f.interests.includes(s)} onClick={() => toggle(s)}>{s[0].toUpperCase() + s.slice(1)}</Chip>)}</div>
        </>}
        {step === 3 && <>
          <h2>Final logistics</h2>
          <div className="row2"><div><label htmlFor="g">Group size</label><input id="g" type="number" min="1" max="50" value={f.group_size} onChange={(e) => set("group_size", e.target.value)} /></div>
            <div><label htmlFor="b">Daily budget per person (₹)</label><input id="b" type="number" min="0" step="100" value={f.budget_per_day} onChange={(e) => set("budget_per_day", e.target.value)} /></div></div>
          <label htmlFor="n">Additional notes</label><textarea id="n" rows="3" maxLength={500} value={f.notes} onChange={(e) => set("notes", e.target.value)} placeholder="Wheelchair access, pets, allergies…" />
        </>}
        {err && <div className="err" role="alert">{err}</div>}
        <div className="nav2">
          {step > 1 ? <button className="btn ghost" disabled={!!busy} onClick={() => { setErr(""); setStep(step - 1); }}>Previous</button> : <span />}
          {step === 1 && <button className="btn" onClick={next}>Next step</button>}
          {step === 2 && <button className="btn" onClick={() => setStep(3)}>Next step</button>}
          {step === 3 && <button className="btn go" disabled={!!busy} onClick={submit}>{busy || "Generate itinerary"}</button>}
        </div>
      </div>
    </div>
  );
}
