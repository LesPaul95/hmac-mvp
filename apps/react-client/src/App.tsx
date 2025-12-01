import React, { useEffect, useState } from "react";
import { hmacSignHex } from "./lib/signer";

export default function App() {
  const [session, setSession] = useState<{ sessionId: string } | null>(null);
  const [responses, setResponses] = useState<unknown[]>([]);
  useEffect(() => {
    fetch("http://localhost:5173/api/session")
      .then((r) => r.json())
      .then((data) => setSession(data));
  }, []);

  async function send() {
    if (!session) return alert("no session");
    const route = "http://localhost:5173/api/secure";
    const body = { hello: "world", at: new Date().toISOString() };
    const bodyText = JSON.stringify(body);
    const ts = Date.now().toString();
    const nonce = crypto.randomUUID();
    const canonical = `POST:/api/secure:${bodyText}:${ts}:${nonce}`;
    const sig = await hmacSignHex(session.sessionId, canonical);
    const headers = {
      "Content-Type": "application/json",
      "X-Signature": sig,
      "X-Timestamp": ts,
      "X-Nonce": nonce,
      "X-Session-Id": session.sessionId,
    };
    const res = await fetch(route, {
      method: "POST",
      headers,
      body: bodyText,
    });
    const j = await res.json();
    setResponses((prev) => [...prev, { headers, response: j }]);
  }

  return (
    <div style={{ padding: 20 }}>
      <h1>MVP Signed Requests</h1>
      <pre>{JSON.stringify(session, null, 2)}</pre>
      <button onClick={send}>Send signed request</button>
      <pre>{JSON.stringify(responses, null, 2)}</pre>
    </div>
  );
}
