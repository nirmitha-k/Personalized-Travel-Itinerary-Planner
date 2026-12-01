import { useEffect, useState } from "react";
import { api } from "../api";

const LABEL = { CREATE_TRIP: "Created trip", DELETE_TRIP: "Deleted trip", GENERATE_ITINERARY: "Generated itinerary", REGENERATE_DAY: "Regenerated day", EDIT_DAY: "Edited day", UPDATE_TRIP: "Updated trip", REGISTER: "Joined" };

export default function History() {
  const [list, setList] = useState(null);
  const [err, setErr] = useState("");
  useEffect(() => { api.history().then(setList).catch((e) => setErr(e.message)); }, []);
  if (!list) return <p>{err || "Loading…"}</p>;
  return (
    <>
      <h1>Trip history</h1><p className="sub">Everything you created, generated, edited or deleted.</p>
      {list.length === 0 ? <div className="card empty">No activity yet.</div> : (
        <div className="card"><ul className="tl">{list.map((h) => (
          <li key={h.id}><span><b>{LABEL[h.action] || h.action}</b>{h.details?.destination ? ` · ${h.details.destination}` : ""}{h.details?.day ? ` · day ${h.details.day}` : ""}</span>
            <small className="muted">{new Date(h.created_at).toLocaleString()}</small></li>))}</ul></div>)}
    </>
  );
}
