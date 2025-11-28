import express from "express";
import crypto from "crypto";
import Redis from "ioredis";

const app = express();
app.use(express.json());
const redis = new Redis({
  host: "127.0.0.1",
  port: 6379,
});

function now() {
  return Math.floor(Date.now() / 1000);
}

app.get("/session", async (req, res) => {
  const sessionKey = crypto.randomBytes(32).toString("hex");
  await redis.set(`session:${sessionKey}`, 1, "EX", 3600);
  res.json({ sessionKey });
});

app.post("/secure", async (req, res) => {
  const { body } = req.body;
  const signature = String(req.headers["x-signature"] || "");
  const timestamp = String(req.headers["x-timestamp"] || "");
  const nonce = String(req.headers["x-nonce"] || "");
  const sessionId = String(req.headers["x-session-id"] || "");

  if (!sessionId) {
    return res.status(401).json({ err: "NO_SESSION" });
  }

  const exists = await redis.get(`session:${sessionId}`);
  if (!exists) {
    return res.status(401).json({ err: "BAD_SESSION" });
  }

  if (await redis.get(`nonce:${nonce}`))
    return res.status(400).json({ err: "REPLAY" });

  const ts = now();
  if (Math.abs(ts - timestamp / 1000) > 30)
    return res.status(400).json({ err: "TS_OUT_OF_RANGE" });

  await redis.set(`nonce:${nonce}`, 1, "EX", 60);

  const bodyText =
    typeof req.body === "string" ? req.body : JSON.stringify(req.body || {});
  const method = req.method || "GET";
  const path = req.url || "/api/secure";

  console.time();
  const canonical = `POST:/api/secure:${bodyText}:${timestamp}:${nonce}`;
  const expected = crypto
    .createHmac("sha256", Buffer.from(sessionId, "hex"))
    .update(canonical)
    .digest("hex");

  if (!timingSafeEq(expected, signature)) {
    return res.status(403).json({ error: "invalid signature" });
  }
  console.timeEnd();

  res.json({ ok: true, echo: body });
});

// timing-safe compare
function timingSafeEq(a, b) {
  try {
    const ab = Buffer.from(a, "utf8");
    const bb = Buffer.from(b, "utf8");
    if (ab.length !== bb.length) return false;
    return crypto.timingSafeEqual(ab, bb);
  } catch {
    return false;
  }
}

app.listen(3000, () => console.log("Express API on 3000"));
