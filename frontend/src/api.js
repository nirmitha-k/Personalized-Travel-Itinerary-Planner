const BASE = import.meta.env.VITE_API_URL || "/api";
export const tokenStore = {
  get: () => localStorage.getItem("tp_token"),
  set: (t) => localStorage.setItem("tp_token", t),
  clear: () => localStorage.removeItem("tp_token"),
};

async function req(path, { method = "GET", body } = {}) {
  const headers = { "Content-Type": "application/json" };
  const t = tokenStore.get();
  if (t) headers.Authorization = `Bearer ${t}`;
  const res = await fetch(BASE + path, { method, headers, body: body ? JSON.stringify(body) : undefined });
  if (res.status === 401 && !path.startsWith("/auth/login") && !path.startsWith("/auth/register")) {
    tokenStore.clear();
    window.location.href = "/login";
  }
  if (!res.ok) {
    let msg = "Something went wrong. Try again.";
    try {
      const j = await res.json();
      msg = typeof j.detail === "string" ? j.detail : (j.detail || []).map((d) => d.msg).join(", ") || msg;
    } catch { /* keep default */ }
    throw new Error(msg);
  }
  return res.status === 204 ? null : res.json();
}

export const api = {
  register: (b) => req("/auth/register", { method: "POST", body: b }),
  login: (b) => req("/auth/login", { method: "POST", body: b }),
  me: () => req("/auth/me"),
  trips: () => req("/trips"),
  trip: (id) => req(`/trips/${id}`),
  createTrip: (b) => req("/trips", { method: "POST", body: b }),
  deleteTrip: (id) => req(`/trips/${id}`, { method: "DELETE" }),
  itinerary: (id) => req(`/trips/${id}/itinerary`),
  generate: (id) => req(`/trips/${id}/generate`, { method: "POST" }),
  regenDay: (id, day, instruction) => req(`/trips/${id}/days/${day}/regenerate`, { method: "POST", body: { instruction } }),
  editDay: (itinId, day, body) => req(`/itineraries/${itinId}/days/${day}`, { method: "PUT", body }),
  places: () => req("/places"),
  savePlace: (b) => req("/places", { method: "POST", body: b }),
  deletePlace: (id) => req(`/places/${id}`, { method: "DELETE" }),
  history: () => req("/history"),
  explore: (cat) => req(`/explore${cat && cat !== "All" ? `?category=${cat}` : ""}`),
};
