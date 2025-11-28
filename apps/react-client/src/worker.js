self.onmessage = async (e) => {
  const { type, payload } = e.data;
  if (type === 'request') {
    const { url, options } = payload;
    try {
      const res = await fetch(url, options);
      const json = await res.json();
      self.postMessage({ ok: true, data: json });
    } catch (err) {
      self.postMessage({ ok: false, error: err.message });
    }
  }
};
