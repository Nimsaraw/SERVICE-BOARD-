import { getToken } from "./auth";


const BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

async function handle(res) {
  if (!res.ok) {
    let msg = `Request failed (${res.status})`;
    try {
      const data = await res.json();
      msg = data.error || msg;
    } catch {}
    throw new Error(msg);
  }
  if (res.status === 204) return null;
  return res.json();
}

function authHeaders() {
  const t = getToken();
  return t ? { Authorization: `Bearer ${t}` } : {};
}

export const api = {
  // Jobs (GETs are public; mutations send the token if available)
  list: (params = {}) => {
    const qs = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v != null && v !== "")
    ).toString();
    return fetch(`${BASE}/jobs${qs ? `?${qs}` : ""}`, { cache: "no-store" }).then(handle);
  },
  get: (id) => fetch(`${BASE}/jobs/${id}`, { cache: "no-store" }).then(handle),
  create: (body) =>
    fetch(`${BASE}/jobs`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...authHeaders() },
      body: JSON.stringify(body),
    }).then(handle),
  updateStatus: (id, status) =>
    fetch(`${BASE}/jobs/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", ...authHeaders() },
      body: JSON.stringify({ status }),
    }).then(handle),
  remove: (id) =>
    fetch(`${BASE}/jobs/${id}`, { method: "DELETE", headers: authHeaders() }).then(handle),

  // Auth
  register: (body) =>
    fetch(`${BASE}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }).then(handle),
  login: (body) =>
    fetch(`${BASE}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }).then(handle),
};
