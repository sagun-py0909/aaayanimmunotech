// Render: logs and deploys through the Render REST API. Needs RENDER_API_KEY in the environment
// (Account settings → API keys). Log retention depends on the workspace plan (days, not months), so
// for monthly reports run collect_logs.mjs at least weekly.
// host: { type: "render", ownerId: "tea-...", serviceId: "srv-..." }

const API = "https://api.render.com/v1";

async function get(path) {
  const key = process.env.RENDER_API_KEY;
  if (!key) throw new Error("RENDER_API_KEY is not set");
  const res = await fetch(`${API}${path}`, { headers: { Authorization: `Bearer ${key}`, Accept: "application/json" } });
  if (!res.ok) throw new Error(`Render API ${res.status} on ${path}: ${await res.text()}`);
  return res.json();
}

export async function errors(host, { start, end }) {
  const events = [];
  for (const filter of ["level=error", "type=request&statusCode=500&statusCode=502&statusCode=503&statusCode=504"]) {
    let from = start.toISOString();
    let to = end.toISOString();
    for (let page = 0; page < 50; page++) {
      const res = await get(`/logs?ownerId=${host.ownerId}&resource=${host.serviceId}&startTime=${from}&endTime=${to}&direction=forward&limit=100&${filter}`);
      for (const log of res.logs ?? []) {
        const label = (name) => log.labels?.find((l) => l.name === name)?.value;
        events.push({
          id: `render:${log.id}`,
          ts: new Date(log.timestamp).toISOString(),
          host: "render",
          level: label("level") ?? "error",
          status: Number(label("statusCode")) || null,
          method: label("method") ?? null,
          path: label("path") ?? null,
          message: String(log.message ?? "").slice(0, 500),
        });
      }
      if (!res.hasMore) break;
      from = res.nextStartTime;
      to = res.nextEndTime;
    }
  }
  return events;
}

export async function deploys(host, { start, end }) {
  const res = await get(`/services/${host.serviceId}/deploys?createdAfter=${start.toISOString()}&createdBefore=${end.toISOString()}&limit=100`);
  return res.map(({ deploy }) => ({ id: deploy.id, host: "render", createdAt: deploy.finishedAt ?? deploy.createdAt, state: deploy.status, commit: deploy.commit?.id ?? null }));
}
