import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";

export default function Saved() {
  const [list, setList] = useState(null);
  const [err, setErr] = useState("");
  useEffect(() => { api.places().then(setList).catch((e) => setErr(e.message)); }, []);
  const remove = async (id) => { try { await api.deletePlace(id); setList(list.filter((p) => p.id !== id)); } catch (e) { setErr(e.message); } };
  if (!list) return <p>{err || "Loading…"}</p>;
  return (
    <>
      <h1>Saved places</h1><p className="sub">Spots you kept from your itineraries.</p>
      {err && <div className="err">{err}</div>}
      {list.length === 0 ? <div className="card empty">Nothing saved yet. Use Save on any activity in an itinerary.</div> : (
        <div className="grid">{list.map((p) => (
          <div className="card" key={p.id}><b>{p.name}</b><p className="muted">{p.description}</p>
            <small className="muted">{p.location_type}</small>
            <div className="acts" style={{ marginTop: 10 }}>{p.trip_id && <Link className="ib" to={`/app/trips/${p.trip_id}`}>View trip</Link>}<button className="ib" onClick={() => remove(p.id)}>Remove</button></div></div>))}</div>)}
    </>
  );
}
