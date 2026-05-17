"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import Navbar from "@/components/Navbar";

const CATEGORIES = ["", "Plumbing", "Electrical", "Painting", "Joinery"];

export default function HomePage() {
  const [jobs, setJobs] = useState([]);
  const [category, setCategory] = useState("");
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    api
      .list({ category, q })
      .then(setJobs)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [category, q]);

  return (
    <div>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold">Open service requests</h1>
        <div className="flex gap-2">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search..."
            className="rounded-md border px-3 py-1.5 text-sm"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-md border px-3 py-1.5 text-sm"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c || "All categories"}</option>
            ))}
          </select>
        </div>
      </div>

      {error && <p className="text-red-600">{error}</p>}
      {loading ? (
        <p className="text-slate-500">Loading...</p>
      ) : jobs.length === 0 ? (
        <p className="text-slate-500">No jobs found.</p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {jobs.map((job) => (
            <li key={job._id}>
              <Link
                href={`/jobs/${job._id}`}
                className="block rounded-lg border bg-white p-4 transition hover:shadow"
              >
                <div className="flex items-start justify-between gap-2">
                  <h2 className="font-semibold">{job.title}</h2>
                  <StatusBadge status={job.status} />
                </div>
                <p className="mt-1 line-clamp-2 text-sm text-slate-600">{job.description}</p>
                <div className="mt-3 flex gap-2 text-xs text-slate-500">
                  {job.category && <span>{job.category}</span>}
                  {job.location && <span>· {job.location}</span>}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function StatusBadge({ status }) {
  const map = {
    Open: "bg-emerald-100 text-emerald-700",
    "In Progress": "bg-amber-100 text-amber-700",
    Closed: "bg-slate-200 text-slate-600",
  };
  return (
    <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs ${map[status] || ""}`}>
      {status}
    </span>
  );
}
