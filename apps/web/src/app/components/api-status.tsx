
"use client";

import { useState } from "react";

type ApiHealth = {
  status: string;
  service: string;
};

export default function ApiStatus() {
  const [result, setResult] = useState<ApiHealth | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function checkApi() {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/health`
      );

      if (!response.ok) {
        throw new Error(`API returned HTTP ${response.status}`);
      }

      const data: ApiHealth = await response.json();
      setResult(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unknown error"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="mt-8 rounded-xl border p-6">
      <h2 className="text-lg font-semibold">
        Backend connection
      </h2>

      <p className="mt-2 text-sm text-gray-500">
        Check whether the WorkHub API is reachable.
      </p>

      <button
        onClick={checkApi}
        disabled={loading}
        className="mt-4 rounded-lg bg-black px-5 py-2 text-white disabled:opacity-50"
      >
        {loading ? "Checking..." : "Check API"}
      </button>

      {result && (
        <p className="mt-4 text-green-600">
          Connected: {result.service} — {result.status}
        </p>
      )}

      {error && (
        <p role="alert" className="mt-4 text-red-600">
          Connection failed: {error}
        </p>
      )}
    </section>
  );
}
