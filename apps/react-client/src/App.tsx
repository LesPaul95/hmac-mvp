import React, { useEffect, useState } from "react";
import { hmacSignHex } from "./lib/signer";
import { XorCipher } from "../../server/cipher";

export default function App() {
  const [session, setSession] = useState<{ sessionId: string } | null>(null);
  const [responses, setResponses] = useState<unknown[]>([]);
  useEffect(() => {
    fetch("http://localhost:5173/api/session")
      .then((r) => r.json())
      .then((data) => setSession(data));
  }, []);

  async function send() {
    if (!session) {
      return alert("no session");
    }
    const route = "http://localhost:5173/api/secure";
    const xorCipher = new XorCipher(session.sessionId);

    const body = {
      method: "GET",
      url: "https://example/api/v1/users/1231123?id[eq]=1",
      body: { at: new Date().toISOString(), foo: "fixed", bar: "asd" },
    };
    console.time();
    const bodyText = JSON.stringify(body);
    const encrypted = xorCipher.encryptToString(bodyText);

    const ts = Date.now().toString();
    const nonce = crypto.randomUUID();
    const canonical = `POST:/api/secure:${bodyText}:${ts}:${nonce}`;
    const sig = await hmacSignHex(session.sessionId, canonical);
    const headers = {
      "Content-Type": "text/plain",
      "X-Signature": sig,
      "X-Timestamp": ts,
      "X-Nonce": nonce,
      "X-Session-Id": session.sessionId,
    };
    console.timeEnd();
    const res = await fetch(route, {
      method: "POST",
      headers,
      body: encrypted,
    });
    const j = await res.json();
    setResponses((prev) => [
      ...prev,
      { headers, body: encrypted, response: j },
    ]);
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
