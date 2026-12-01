import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api } from "../api";

const SLOTS = [["morning", "Morning"], ["afternoon", "Afternoon"], ["evening", "Evening"]];
const inr = (n) => "₹" + Math.round(n || 0).toLocaleString("en-IN");
const dayCost = (d) => SLOTS.reduce((a, [k]) => a + Number(d[k].cost || 0), 0) + Number(d.dining_cost || 0);

export default function Trip() {
  const { id } = useParams();
  const nav = useNavigate();
  const [trip, setTrip] = useState(null);
  const [it, setIt] = useState(null);
  const [places, setPlaces] = useState([]);
  const [di, setDi] = useState(0);
  const [busy, setBusy] = useState("");
  const [err, setErr] = useState("");
  const [edit, setEdit] = useState(null); // {key, name, description, cost, minutes}
  const [instr, setInstr] = useState("");

  const load = useCallback(async () => {
    try {
      const [t, i, p] = await Promise.all([api.trip(id), api.itinerary(id), api.places()]);
      setTrip(t); setIt(i); setPlaces(p);
    } catch (e) { setErr(e.message); }
  }, [id]);
  useEffect(() => { load(); }, [load]);

  const run = async (label, fn) => {
    setErr(""); setBusy(label);
    try { await fn(); } catch (e) { setErr(e.message); } finally { setBusy(""); }
  };

  if (!trip) return <p>{err || "Loading…"}</p>;
  const p = trip.preferences;
  const days = it?.itinerary_days || [];
  const d = days[di];
  const cost = d ? dayCost(d) : 0;
  const placeFor = (name) => places.find((x) => x.trip_id === id && x.name === name);

  const toggleSave = (key) => run("", async () => {
    const s = d[key], ex = placeFor(s.name);
    if (ex) { await api.deletePlace(ex.id); setPlaces(places.filter((x) => x.id !== ex.id)); }
    else { const row = await api.savePlace({ trip_id: id, name: s.name, description: s.description, location_type: key }); setPlaces([row, ...places]); }
  });
  const saveEdit = () => run("Saving…", async () => {
    const { key, ...v } = edit;
    const next = { ...d, [key]: { name: v.name.trim() || d[key].name, description: v.description, minutes: Math.max(0, +v.minutes || 0), cost: Math.max(0, +v.cost || 0) } };
    setIt(await api.editDay(it.id, d.day, next)); setEdit(null);
  });

  return (
    <>
      <div className="hero"><button className="ib light" onClick={() => nav("/app")}>Back</button>
        <h1>{trip.destination}</h1><p>{p.style} · {p.pace} pace · {trip.start_date} to {trip.end_date}</p></div>
      {err && <div className="err" role="alert">{err}</div>}
      {!it ? (
        <div className="card empty"><h2>Your itinerary awaits</h2><p>Generate a personalised plan for {trip.destination}.</p>
          <button className="btn" disabled={!!busy} onClick={() => run("Generating…", async () => setIt(await api.generate(id)))}>{busy || "Generate itinerary"}</button></div>
      ) : (
        <div className="lay">
          <aside>
            <div className="card">
              <b>Group</b><div>{p.group_size} traveler(s)</div>
              <b>Daily budget</b><div>{inr(p.budget_per_day)} per person</div>
              <b>Interests</b><div className="chips">{p.interests.length ? p.interests.map((i) => <span className="chip sm" key={i}>{i}</span>) : "None selected"}</div>
              {p.notes && <><b>Notes</b><div>{p.notes}</div></>}
            </div>
            <div className="total"><span>Estimated total, {p.group_size} traveler(s)</span><b>{inr(it.total_estimated_cost)}</b>Food and activities, excluding stay</div>
            {it.notes && <small className="muted">{it.notes}</small>}
          </aside>
          <section>
            <div className="tabs" role="tablist">{days.map((x, i) => <button key={x.day} role="tab" aria-selected={i === di} className="tab" onClick={() => { setDi(i); setEdit(null); }}>Day {x.day}</button>)}</div>
            {d && <div className="card">
              <div className="rowh"><div><h2>Day {d.day}</h2><span className="muted">{d.date}</span></div>
                <div className="right"><div>{inr(cost)} per person</div><div className={cost > p.budget_per_day ? "over" : "ok"}>{cost > p.budget_per_day ? `Over budget by ${inr(cost - p.budget_per_day)}` : `Within your ${inr(p.budget_per_day)} budget`}</div></div></div>
              {SLOTS.map(([k, label]) => {
                const s = d[k];
                return edit?.key === k ? (
                  <div className="slot edit" key={k}>
                    <div className="when">{label}</div>
                    <div>
                      <input aria-label="Name" value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} />
                      <textarea aria-label="Description" rows="2" value={edit.description} onChange={(e) => setEdit({ ...edit, description: e.target.value })} />
                      <div className="row2"><input aria-label="Minutes" type="number" min="0" value={edit.minutes} onChange={(e) => setEdit({ ...edit, minutes: e.target.value })} /><input aria-label="Cost per person" type="number" min="0" value={edit.cost} onChange={(e) => setEdit({ ...edit, cost: e.target.value })} /></div>
                    </div>
                    <div className="acts"><button className="ib on" disabled={!!busy} onClick={saveEdit}>Save</button><button className="ib" onClick={() => setEdit(null)}>Cancel</button></div>
                  </div>
                ) : (
                  <div className="slot" key={k}>
                    <div className="when">{label}</div>
                    <div><b>{s.name}</b><p>{s.description}</p><div className="muted">{s.minutes} min · {s.cost ? `${inr(s.cost)} per person` : "Free"}</div></div>
                    <div className="acts"><button className={`ib ${placeFor(s.name) ? "on" : ""}`} onClick={() => toggleSave(k)}>{placeFor(s.name) ? "Saved" : "Save"}</button><button className="ib" onClick={() => setEdit({ key: k, ...s })}>Edit</button></div>
                  </div>
                );
              })}
              <div className="slot"><div className="when">Dining</div><div>{d.dining.map((x) => <p key={x}>{x}</p>)}<div className="muted">About {inr(d.dining_cost)} per person</div></div><span /></div>
              <div className="note"><div><b>Stay</b>{d.stay}</div><div><b>Transit</b>{d.transit}</div></div>
              <div className="regen"><input aria-label="Instruction for regenerating this day" value={instr} onChange={(e) => setInstr(e.target.value)} maxLength={300} placeholder="Optional: make it cheaper, more outdoors…" />
                <button className="btn" disabled={!!busy} onClick={() => run("Regenerating…", async () => { setIt(await api.regenDay(id, d.day, instr)); setInstr(""); setEdit(null); })}>{busy === "Regenerating…" ? busy : "Regenerate this day"}</button></div>
              <button className="btn ghost" style={{ marginTop: 10 }} disabled={!!busy} onClick={() => window.confirm("Replace the whole itinerary? Your edits will be lost.") && run("Generating…", async () => { setIt(await api.generate(id)); setDi(0); })}>Regenerate whole trip</button>
            </div>}
          </section>
        </div>
      )}
    </>
  );
}
