"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";

const STATUSES = ["Open", "In Progress", "Closed"];

export default function JobDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const { auth } = useAuth();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [working, setWorking] = useState(false);

  useEffect(() => {
    api
      .get(id)
      .then(setJob)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  async function changeStatus(status) {
    setWorking(true);
    setError("");
    try {
      const updated = await api.updateStatus(id, status);
      setJob(updated);
    } catch (e) {
      setError(e.message);
    } finally {
      setWorking(false);
    }
  }

  async function onDelete() {
    if (!confirm("Delete this job?")) return;
    setWorking(true);
    try {
      await api.remove(id);
      router.push("/");
    } catch (e) {
      setError(e.message);
      setWorking(false);
    }
  }

  if (loading) return <p className="text-slate-500">Loading...</p>;
  if (error && !job) return <p className="text-red-600">{error}</p>;
  if (!job) return <p>Not found.</p>;

  const isOwner = auth?.user?.id === job.createdBy;

  return (
    <div className="mx-auto max-w-2xl">
      <Link href="/" className="text-sm text-slate-500 hover:underline">
        ← Back
      </Link>
      <div className="mt-4 rounded-lg border bg-white p-6">
        <h1 className="text-2xl font-bold">{job.title}</h1>
        <div className="mt-2 flex flex-wrap gap-2 text-sm text-slate-500">
          {job.category && <span>{job.category}</span>}
          {job.location && <span>· {job.location}</span>}
          <span>· Posted {new Date(job.createdAt).toLocaleDateString()}</span>
        </div>
        <p className="mt-4 whitespace-pre-wrap text-slate-700">{job.description}</p>

        {(job.contactName || job.contactEmail) && (
          <div className="mt-6 rounded-md bg-slate-50 p-4 text-sm">
            <p className="font-medium">Contact</p>
            {job.contactName && <p>{job.contactName}</p>}
            {job.contactEmail && (
              <a href={`mailto:${job.contactEmail}`} className="text-blue-600 hover:underline">
                {job.contactEmail}
              </a>
            )}
          </div>
        )}

        {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

        {auth ? (
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <label className="text-sm font-medium">Status:</label>
            <select
              value={job.status}
              disabled={working}
              onChange={(e) => changeStatus(e.target.value)}
              className="rounded-md border px-3 py-1.5 text-sm"
            >
              {STATUSES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
            {isOwner && (
              <button
                onClick={onDelete}
                disabled={working}
                className="ml-auto rounded-md bg-red-600 px-3 py-1.5 text-sm text-white hover:bg-red-700 disabled:opacity-50"
              >
                Delete
              </button>
            )}
          </div>
        ) : (
          <p className="mt-6 text-sm text-slate-500">
            <Link href="/login" className="text-blue-600 hover:underline">Sign in</Link>{" "}
            to update status or manage this job.
          </p>
        )}
      </div>
    </div>
  );
}
