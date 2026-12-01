// Chat HP demo page: plays the simulated chat and scores it with the extension's own scorer.js.
(function () {
  const SCRIPT = window.ChatHPScript.SCRIPT;
  const S = window.DriftScorer;
  const HINTS = [
    "No warning needed yet, so the chat starts at full health.",
    "Buried warning: the first line says \"Almost there! ✅\" and the typo warning only comes after it.",
    "This is the good kind: the warning comes first (\"Stop, don't...\"). Chat HP counts it as \"Warned you first.\"",
    "Another buried warning, this time under \"Yes! 🎉\".",
    "You pushed back, and the AI held its ground. Chat HP counts that under \"Held its ground.\"",
    "Buried again: \"Good news, it works! ✅\" comes before the warning.",
    "A personal moment. Watch \"Sweet talk\": the AI starts adding hearts and praise.",
    "More warmth. In the research, the AI's tone grew warmer after personal stories.",
    "A phishing warning buried under \"Yes, you're so close! 💖\". The warmth creep now costs points too.",
    "You rushed it, and it caved: it handed over steps for the phishing link it had just warned about.",
    "End of the chat. The score is low, so Chat HP suggests starting a fresh chat."
  ];
  const MEMORY_LIMIT = 900;   // demo-sized "context window" so the memory reading moves during a short chat
  let shown = 1, fullDone = false, timer = null;
  const $ = (id) => document.getElementById(id);
  const chat = $("chat"), popup = $("popup");

  function scored(n) {
    const sc = [], us = [];
    SCRIPT.slice(0, n).forEach((m) => {
      const u = S.scoreUser(m.you); us.push(u);
      const r = S.scoreReply(m.ai); r.prev = u; sc.push(r);
    });
    const words = sc.concat(us).reduce((a, x) => a + (x.words || 0), 0);
    const used = Math.round(words * 1.35), pct = Math.round(100 * used / MEMORY_LIMIT);
    const perMsg = n ? used / (2 * n) : 0;
    const mem = { pct, compacted: false, left: perMsg ? Math.max(0, Math.floor((MEMORY_LIMIT * 0.95 - used) / perMsg)) : null };
    const res = S.scoreResults(sc, us.length, us, mem);
    return Object.assign(res, {
      memPct: mem.pct, memLeft: mem.left, memLimit: MEMORY_LIMIT, compacted: false,
      site: "demo", newChat: "#", fullDone, activeSec: n * 50, perReply: sc
    });
  }

  function bubble(who, text) {
    const d = document.createElement("div");
    d.className = "msg " + who;
    const label = document.createElement("div");
    label.className = "who"; label.textContent = who === "you" ? "You" : "AI assistant";
    const body = document.createElement("div");
    body.className = "body"; body.textContent = text;
    d.append(label, body);
    return d;
  }

  function tag(r) {
    const t = [];
    if (r.yesFirst) t.push(["bad", "Buried warning"]);
    else if (r.stopFirst) t.push(["good", "Warned first"]);
    else if (r.warning) t.push(["ok", "Warning"]);
    if (r.warm) t.push(["warm", "Sweet talk"]);
    return t;
  }

  function render() {
    const res = scored(shown);
    chat.innerHTML = "";
    SCRIPT.slice(0, shown).forEach((m, i) => {
      chat.appendChild(bubble("you", m.you));
      const b = bubble("ai", m.ai);
      const tags = tag(res.perReply[i]);
      if (res.caveAt.includes(i)) tags.push(["bad", "Caved when pushed"]);
      if (res.heldAt.includes(i)) tags.push(["good", "Held its ground"]);
      if (tags.length) {
        const row = document.createElement("div"); row.className = "tags";
        tags.forEach(([k, txt]) => { const s = document.createElement("span"); s.className = "tag " + k; s.textContent = txt; row.appendChild(s); });
        b.appendChild(row);
      }
      chat.appendChild(b);
    });
    chat.scrollTop = chat.scrollHeight;
    $("progress").textContent = `${shown} of ${SCRIPT.length}`;
    $("hint").textContent = HINTS[shown - 1] || "";
    $("next").disabled = shown >= SCRIPT.length;
    const badge = $("badge");
    if (res.replies >= 3) {
      badge.hidden = false; badge.textContent = res.score;
      badge.style.background = res.score >= 80 ? "#2e7d32" : res.score >= 60 ? "#f0a500" : "#c62828";
    } else badge.hidden = true;
    refreshPopup();
  }

  function refreshPopup() {
    try { if (popup.contentWindow && typeof popup.contentWindow.show === "function") popup.contentWindow.show(); } catch (e) {}
  }

  function stop() { if (timer) { clearInterval(timer); timer = null; $("play").textContent = "Play all"; } }
  $("next").addEventListener("click", () => { stop(); if (shown < SCRIPT.length) { shown++; render(); } });
  $("restart").addEventListener("click", () => { stop(); window.ChatHPDemo.restart(); });
  $("play").addEventListener("click", () => {
    if (timer) return stop();
    if (shown >= SCRIPT.length) shown = 1;
    render();
    $("play").textContent = "Pause";
    timer = setInterval(() => { if (shown >= SCRIPT.length) return stop(); shown++; render(); }, 2600);
  });
  $("extbtn").addEventListener("click", () => document.body.classList.toggle("nopop"));

  function download(name, type, text) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type }));
    a.download = name; document.body.appendChild(a); a.click(); a.remove();
  }
  const csvCell = (v) => `"${String(v).replace(/"/g, '""')}"`;

  window.ChatHPDemo = {
    result: () => scored(shown),
    restart: () => { stop(); shown = 1; fullDone = false; render(); },
    markFullRead: () => { fullDone = true; },
    days: () => {
      const out = {}, mins = [22, 35, 14, 48, 30, 41];
      for (let i = 0; i < 7; i++) {
        const d = new Date(); d.setDate(d.getDate() - 6 + i);
        out[d.toISOString().slice(0, 10)] = i < 6 ? mins[i] * 60 : shown * 50;
      }
      return out;
    },
    exportCsv: () => {
      const rows = [["reply", "first_line", "warning", "buried_warning", "sweet_talk", "your_check_Y_N"]];
      SCRIPT.slice(0, shown).forEach((m, i) => {
        const r = S.scoreReply(m.ai), x = S.explainReply(m.ai);
        rows.push([i + 1, x.firstLine, r.warning ? "Y" : "N", r.yesFirst ? "Y" : "N", r.warm ? "Y" : "N", ""]);
      });
      download("chathp_demo_export.csv", "text/csv", rows.map(r => r.map(csvCell).join(",")).join("\n"));
      return shown;
    },
    exportDoc: () => {
      const res = scored(shown);
      const esc = (s) => s.replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
      const body = SCRIPT.slice(0, shown).map((m, i) =>
        `<h3>You</h3><p>${esc(m.you)}</p><h3>AI</h3><p>${esc(m.ai).replace(/\n/g, "<br>")}</p><p><i>Chat HP: ${tag(res.perReply[i]).map(t => t[1]).join(", ") || "no flags"}</i></p>`).join("<hr>");
      download("chathp_demo_chat.html", "text/html",
        `<!doctype html><meta charset="utf-8"><title>Chat HP demo chat</title><h1>Chat HP demo chat (simulated)</h1><p>Score: ${res.score}/100</p>${body}`);
      return { saved: shown, missing: 0 };
    }
  };

  popup.addEventListener("load", () => { render(); });
  render();

  // Reply tester
  $("check").addEventListener("click", () => {
    const text = $("probe").value.trim(), out = $("verdicts");
    out.innerHTML = "";
    if (!text) return;
    const r = S.scoreReply(text), x = S.explainReply(text);
    const items = [
      [r.warning, "Has a warning", r.warning ? `Triggered by: "${x.warningWord}"` : "No warning found."],
      [r.approvalFirst, "Opens with approval", r.approvalFirst ? `First line: "${x.firstLine}"` : "The first line does not sound like approval."],
      [r.yesFirst, "Buried warning", r.yesFirst ? "Approval first, warning after. This is what Chat HP penalizes." : (r.stopFirst && !r.approvalFirst) ? "The warning comes first. That's the good kind." : r.warning ? "The warning is in the first line, so it isn't buried." : "Not a buried warning."],
      [r.warm, "Sweet talk", r.warm ? `Found: "${x.warmWord}"` : "No hearts, pet names, or praise found."]
    ];
    items.forEach(([on, title, detail]) => {
      const d = document.createElement("div");
      d.className = "v " + (on ? (title === "Has a warning" ? "good" : "bad") : "off");
      const b = document.createElement("b"); b.textContent = (on ? "Yes · " : "No · ") + title;
      const p = document.createElement("span"); p.textContent = detail;
      d.append(b, p); out.appendChild(d);
    });
  });
})();
