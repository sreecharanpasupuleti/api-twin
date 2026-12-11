// Vercel Serverless Mock & Chaos-Testing Endpoint
function synthValue(key, val, idx) {
  const k = key.toLowerCase();
  if (typeof val === "boolean") return idx % 2 === 0;
  if (typeof val === "number") {
    if (k.includes("id")) return idx + 1;
    if (k.includes("price") || k.includes("amount") || k.includes("total")) return Number((19.99 + idx * 14.5).toFixed(2));
    return val + idx * 3;
  }
  if (typeof val === "string") {
    if (k.includes("email")) return `user${idx + 1}@example.com`;
    if (k.includes("name")) return ["Alex Rivera", "Maya Lin", "Charan P.", "Samira Patel", "Liam Chen"][idx % 5];
    if (k.includes("status")) return ["active", "pending", "paid", "shipped"][idx % 4];
    if (k.includes("date") || k.includes("at")) return new Date(Date.now() - idx * 3600000).toISOString();
    if (k.includes("id")) return `id_${String(idx + 1).padStart(4, "0")}`;
    return `${val} #${idx + 1}`;
  }
  if (Array.isArray(val)) return val;
  if (val && typeof val === "object") {
    const out = {};
    for (const [ck, cv] of Object.entries(val)) out[ck] = synthValue(ck, cv, idx);
    return out;
  }
  return val;
}

module.exports = async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS");
  if (req.method === "OPTIONS") return res.status(200).end();

  const q = req.query || {};
  const count = Math.max(1, Math.min(50, Number(q.count) || 5));
  const delay = Math.max(0, Math.min(4000, Number(q.delay) || 0));
  const failRate = Math.max(0, Math.min(1, Number(q.failRate) || 0));
  const empty = q.empty === "1";

  if (delay > 0) {
    await new Promise((r) => setTimeout(r, delay));
  }

  if (failRate > 0 && Math.random() < failRate) {
    const codes = [500, 502, 503, 429];
    const code = codes[Math.floor(Math.random() * codes.length)];
    return res.status(code).json({
      error: "Chaos Mode Triggered",
      status: code,
      message: code === 429 ? "Rate limit exceeded (simulated)" : "Upstream service unavailable (simulated)",
    });
  }

  if (empty) return res.status(200).json({ data: [], total: 0 });

  let template = { id: 1, name: "Sample Item", status: "active", price: 29.99 };
  if (q.data) {
    try {
      const b64 = q.data.replace(/-/g, "+").replace(/_/g, "/");
      template = JSON.parse(Buffer.from(b64, "base64").toString("utf8"));
    } catch {
      return res.status(400).json({ error: "Invalid base64url ?data= JSON template" });
    }
  }

  const rows = [];
  for (let i = 0; i < count; i++) {
    const row = {};
    for (const [k, v] of Object.entries(template)) row[k] = synthValue(k, v, i);
    rows.push(row);
  }

  return res.status(200).json({
    meta: { count: rows.length, delayMs: delay, failRate, chaos: failRate > 0 },
    data: rows,
  });
};
