import React, { useEffect, useState } from "react";
import { hmacSignHex } from "./lib/signer";

export default function App() {
  const [session, setSession] = useState(null);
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
    const sig = await hmacSignHex(session.sessionKey, canonical);
    const res = await fetch(route, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Signature": sig,
        "X-Timestamp": ts,
        "X-Nonce": nonce,
        "X-Session-Id": session.sessionKey,
      },
      body: bodyText,
    });
    const j = await res.json();
    alert(JSON.stringify(j));
  }

  return (
    <div style={{ padding: 20 }}>
      <h1>MVP Signed Requests</h1>
      <pre>{JSON.stringify(session, null, 2)}</pre>
      <button onClick={send}>Send signed request</button>
    </div>
  );
}
