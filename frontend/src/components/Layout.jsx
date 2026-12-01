import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../auth";

const LINKS = [["/app", "Dashboard", true], ["/app/plan", "Plan new trip"], ["/app/explore", "Explore"], ["/app/saved", "Saved places"], ["/app/history", "Trip history"]];

export default function Layout() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  return (
    <div className="shell">
      <nav aria-label="Main">
        <div className="logo">Travel<b>Planner</b></div>
        {LINKS.map(([to, label, end]) => <NavLink key={to} to={to} end={end}>{label}</NavLink>)}
        <div className="spacer" />
        <small className="who">{user.name}</small>
        <button className="link" onClick={() => { logout(); nav("/"); }}>Sign out</button>
      </nav>
      <main><Outlet /></main>
    </div>
  );
}
