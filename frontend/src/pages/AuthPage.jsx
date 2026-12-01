import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../auth";

export default function AuthPage({ mode }) {
  const reg = mode === "register";
  const { user, login, register } = useAuth();
  const nav = useNavigate();
  const [f, setF] = useState({ name: "", email: "", password: "" });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate to="/app" replace />;
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setErr(""); setBusy(true);
    try { await (reg ? register(f) : login({ email: f.email, password: f.password })); nav("/app"); }
    catch (x) { setErr(x.message); } finally { setBusy(false); }
  }
  return (
    <div className="authwrap">
      <form className="card auth" onSubmit={submit}>
        <Link to="/" className="logo">Travel<b>Planner</b></Link>
        <h2>{reg ? "Create your account" : "Sign in"}</h2>
        {reg && <><label htmlFor="n">Name</label><input id="n" required value={f.name} onChange={set("name")} /></>}
        <label htmlFor="e">Email</label><input id="e" type="email" required value={f.email} onChange={set("email")} />
        <label htmlFor="p">Password</label><input id="p" type="password" required minLength={reg ? 8 : 1} value={f.password} onChange={set("password")} />
        {reg && <small className="muted">At least 8 characters.</small>}
        {err && <div className="err" role="alert">{err}</div>}
        <button className="btn" disabled={busy}>{busy ? "Please wait…" : reg ? "Create account" : "Sign in"}</button>
        <p className="muted">{reg ? <>Already have an account? <Link to="/login">Sign in</Link></> : <>New here? <Link to="/register">Create an account</Link></>}</p>
      </form>
    </div>
  );
}
