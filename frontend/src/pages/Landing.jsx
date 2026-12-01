import { Link } from "react-router-dom";
import { useAuth } from "../auth";

const FEATURES = [
  ["AI-powered planning", "Day-by-day plans written for your style, pace and interests."],
  ["Smart routes", "Nearby places are grouped so you spend less time in transit."],
  ["Budget-conscious", "Every day is costed in rupees against your daily budget."],
  ["Edit and regenerate", "Swap any activity or redo a single day with your own instruction."],
];

export default function Landing() {
  const { user } = useAuth();
  return (
    <div className="landing">
      <header><div className="logo">Travel<b>Planner</b></div>
        <div>{user ? <Link className="btn" to="/app">Open dashboard</Link> : <><Link className="link" to="/login">Sign in</Link> <Link className="btn" to="/register">Get started</Link></>}</div>
      </header>
      <section className="hero-l">
        <h1>Plan your next adventure in seconds.</h1>
        <p>Tell us where, when and what you enjoy. We draft a day-by-day itinerary with attractions, food, stays and transit, and you refine it.</p>
        <Link className="btn big" to={user ? "/app/plan" : "/register"}>Start planning free</Link>
      </section>
      <section className="feat">{FEATURES.map(([t, d]) => <div className="card" key={t}><h3>{t}</h3><p>{d}</p></div>)}</section>
    </div>
  );
}
