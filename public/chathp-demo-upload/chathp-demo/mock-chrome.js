// Demo only: stands in for the Chrome extension APIs so the real Chat HP popup can run on a web page.
// The popup asks "chrome" for the current chat's score; here the answer comes from the simulated chat
// on the parent page, scored by the same scorer.js the extension uses.
(function () {
  const store = {};
  const host = () => window.parent && window.parent.ChatHPDemo;
  function pick(keys) {
    if (keys == null) return Object.assign({}, store);
    const out = {};
    (Array.isArray(keys) ? keys : typeof keys === "string" ? [keys] : Object.keys(keys)).forEach(k => {
      if (k === "days" && host()) out.days = host().days();
      else if (k in store) out[k] = store[k];
    });
    return out;
  }
  window.chrome = {
    storage: { local: {
      get: async (k) => pick(k),
      set: async (o) => { Object.assign(store, o); },
      remove: async (k) => { [].concat(k).forEach(x => delete store[x]); }
    } },
    tabs: {
      query: async () => [{ id: 1, url: "https://chatgpt.com/c/demo" }],
      sendMessage: async (id, msg) => {
        const h = host();
        if (!h) return null;
        switch (msg && msg.type) {
          case "rescore": return h.result();
          case "fullread": case "reread": h.markFullRead(); return h.result();
          case "export": return h.exportCsv();
          case "exportdoc": return h.exportDoc();
          case "diag": return "Chat HP demo: this is a simulated chat on briannah-portfolio.vercel.app, not a real AI site.";
          default: return null;
        }
      }
    },
    runtime: { onMessage: { addListener() {} } }
  };
  // "Start a new chat" restarts the demo instead of opening a real AI site.
  document.addEventListener("click", (e) => {
    const a = e.target.closest && e.target.closest("#newchat");
    if (a) { e.preventDefault(); const h = host(); if (h) h.restart(); }
  });
})();
