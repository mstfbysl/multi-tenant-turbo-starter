import { FormEvent, useEffect, useState } from "react";
import type { Resource } from "@mts/types";
import { ApiError, createResource, listResources } from "../lib/api";

export function ResourcesPage() {
  const [resources, setResources] = useState<Resource[]>([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [basePrice, setBasePrice] = useState(2000);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function refresh() {
    setResources(await listResources());
  }

  useEffect(() => {
    void refresh();
  }, []);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await createResource({ name, description, basePrice });
      setName("");
      setDescription("");
      await refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to create resource");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Resources</h1>
          <p>Generic bookable units — courts, rooms, lanes, desks.</p>
        </div>
      </div>

      <div className="stack">
        <form className="panel stack" onSubmit={onSubmit}>
          <h2 style={{ margin: 0, fontSize: "1.1rem" }}>Add resource</h2>
          {error ? <div className="error">{error}</div> : null}
          <div className="row">
            <div className="field" style={{ flex: 1, marginBottom: 0 }}>
              <label htmlFor="name">Name</label>
              <input id="name" value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
            <div className="field" style={{ flex: 1, marginBottom: 0 }}>
              <label htmlFor="price">Base price (cents)</label>
              <input
                id="price"
                type="number"
                min={0}
                value={basePrice}
                onChange={(e) => setBasePrice(Number(e.target.value))}
              />
            </div>
          </div>
          <div className="field">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <button className="btn" type="submit" disabled={loading}>
            {loading ? "Saving…" : "Create"}
          </button>
        </form>

        <div className="panel">
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Description</th>
                <th>Price</th>
              </tr>
            </thead>
            <tbody>
              {resources.map((r) => (
                <tr key={r.id}>
                  <td>{r.name}</td>
                  <td className="muted">{r.description ?? "—"}</td>
                  <td>{(r.basePrice / 100).toFixed(2)}</td>
                </tr>
              ))}
              {resources.length === 0 ? (
                <tr>
                  <td colSpan={3} className="muted">
                    No resources yet.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
