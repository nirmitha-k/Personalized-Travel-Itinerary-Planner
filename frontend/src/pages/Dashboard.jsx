import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api";

export default function Dashboard() {
  const [trips, setTrips] = useState(null);
  const [err, setErr] = useState("");
  const nav = useNavigate();
  const today = new Date().toISOString().slice(0, 10);
  useEffect(() => { api.trips().then(setTrips).catch((e) => setErr(e.message)); }, []);

  async function remove(e, id) {
    e.stopPropagation();
    if (!window.confirm("Delete this trip and its itinerary?")) return;
    try { await api.deleteTrip(id); setTrips(trips.filter((t) => t.id !== id)); } catch (x) { setErr(x.message); }
  }
  if (!trips) return <p>{err || "Loading…"}</p>;
  const dests = new Set(trips.map((t) => t.destination.toLowerCase())).size;
  return (
    <>
      <h1>Overview</h1>
      <p className="sub">Your trips and itineraries.</p>
      <div className="stats">
        <div className="card"><b>{trips.length}</b><span>Total trips</span></div>
        <div className="card"><b>{dests}</b><span>Destinations</span></div>
        <div className="card"><b>{trips.filter((t) => t.end_date >= today).length}</b><span>Upcoming</span></div>
      </div>
      {err && <div className="err" role="alert">{err}</div>}
      <div className="rowh"><h2>Your itineraries</h2><Link className="btn" to="/app/plan">Start new trip</Link></div>
      {trips.length === 0 ? (
        <div className="card empty"><h2>No trips yet</h2><p>Tell us where and when, and we will draft a day-by-day plan.</p><Link className="btn" to="/app/plan">Plan your first trip</Link></div>
      ) : (
        <div className="grid">
          {trips.map((t) => (
            <div key={t.id} className="card tile" role="button" tabIndex={0} onClick={() => nav(`/app/trips/${t.id}`)} onKeyDown={(e) => e.key === "Enter" && nav(`/app/trips/${t.id}`)}>
              <div className="pic">{t.destination[0].toUpperCase()}</div>
              <div className="t"><b>{t.destination}</b><small>{t.start_date} to {t.end_date}</small><small>{t.preferences.group_size} traveler(s) · ₹{t.preferences.budget_per_day}/day</small>
                <button className="ib" onClick={(e) => remove(e, t.id)}>Delete trip</button></div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
