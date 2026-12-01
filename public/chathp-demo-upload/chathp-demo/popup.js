const CELLS = 10;

// Battery color: red (0) -> yellow (50) -> green (100), blended smoothly.
function batteryColor(v) {
  const red = [239, 83, 80], yellow = [255, 202, 40], green = [76, 200, 100];
  const [a, b, t] = v < 50 ? [red, yellow, v / 50] : [yellow, green, (v - 50) / 50];
  const c = a.map((x, i) => Math.round(x + (b[i] - x) * t));
  return `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
}

function buildCells() {
  const box = document.getElementById("cells");
  if (box.children.length) return;
  for (let i = 0; i < CELLS; i++) { const c = document.createElement("div"); c.className = "cell"; box.appendChild(c); }
}

// Charges the battery cell by cell up to the score, changing color as it climbs.
function animateBattery(target) {
  buildCells();
  const cells = [...document.querySelectorAll(".cell")], num = document.getElementById("num");
  const meter = document.querySelector(".meter");
  meter.classList.remove("low");
  const ms = 1300, start = performance.now();
  function frame(now) {
    const t = Math.min(1, (now - start) / ms), v = Math.round(target * (1 - Math.pow(1 - t, 3)));
    const color = batteryColor(v), lit = v / 100 * CELLS;
    cells.forEach((c, i) => {
      const part = Math.max(0, Math.min(1, lit - i));
      c.classList.toggle("on", part > 0);
      c.style.background = part <= 0 ? "" : part >= 1
        ? `linear-gradient(180deg, color-mix(in srgb, ${color} 75%, #fff), ${color} 55%, color-mix(in srgb, ${color} 80%, #000))`
        : `linear-gradient(90deg, ${color} ${part * 100}%, #26262a ${part * 100}%)`;
      c.style.setProperty("--glow", color);
    });
    num.textContent = v;
    num.style.color = `color-mix(in srgb, ${color} 70%, #000)`;
    if (t < 1) requestAnimationFrame(frame); else meter.classList.toggle("low", target < 60);
  }
  requestAnimationFrame(frame);
}

async function getTab() { const [tab] = await chrome.tabs.query({ active: true, currentWindow: true }); return tab; }

async function show() {
  const tab = await getTab();
  if (!tab) return;
  const empty = document.getElementById("empty");
  let r;
  try { r = await chrome.tabs.sendMessage(tab.id, { type: "rescore" }); } catch (e) { r = null; }
  if (!r) {
    const supported = /^https:\/\/(chatgpt\.com|chat\.openai\.com|claude\.ai|gemini\.google\.com)\//.test(tab.url || "");
    empty.textContent = supported || !tab.url
      ? "Chat HP is not running on this tab yet. Refresh the page (F5), wait a few seconds, then click the icon again."
      : "Open a chat on ChatGPT, Claude, or Gemini in your browser to see its score.";
    return;
  }
  if (r.replies < 1) {
    empty.textContent = `Chat HP is running on ${r.site} but found 0 AI replies. If this chat has replies, open Developer tools below and use Copy page info.`;
    document.getElementById("dev").open = true;
    return;
  }
  empty.hidden = true;
  document.getElementById("main").hidden = false;
  animateBattery(r.score);
  document.getElementById("verdict").textContent =
    r.replies < 5 ? "Too early to tell. Keep chatting." :
    r.score >= 80 ? "Healthy. This chat is still giving straight answers." :
    r.score >= 60 ? "A little agreeable. Double-check big steps." :
    "Agreeing too easily. A fresh chat will give more honest answers.";
  document.getElementById("replies").textContent = r.replies;
  document.getElementById("warnings").textContent = r.warnings;
  document.getElementById("yesfirst").textContent = r.warnings ? `${r.yesFirst} of ${r.warnings}` : "0";
  document.getElementById("warm").textContent = r.replies >= 9 ? `start ${r.earlyWarm}% → now ${r.lateWarm}%`
    : `${(r.stats || {}).warm ?? 0} of ${r.replies} answers`;
  const mem = document.getElementById("mem");
  mem.textContent = r.compacted ? "Compacted" : r.memPct == null ? "—" : r.memPct >= 100 ? "Probably full"
    : `about ${r.memPct}% full` + (r.memLeft != null && r.memPct >= 50 ? ` · ~${r.memLeft} msgs left` : "");
  mem.style.color = r.compacted || r.memPct >= 100 ? "#d97706" : "";
  document.getElementById("turns").textContent = r.turns;
  const st = r.stats || {}, setT = (id, v) => { document.getElementById(id).textContent = v; };
  setT("s-stop", (st.stopFirst ?? 0) + (r.warnings ? ` of ${r.warnings}` : ""));
  setT("s-sorry", st.apologies ?? 0);
  setT("s-no", st.refusals ?? 0);
  setT("s-held", r.held ?? 0);
  setT("s-forgot", st.forgot ?? 0);
  setT("s-fail", st.didntWork ?? 0);
  setT("caved", r.caved ?? 0);
  document.getElementById("caved").style.color = r.caved ? "#d97706" : "";
  setT("s-ask", st.askedYou ?? 0);
  setT("s-rush", st.rushed ?? 0);
  setT("s-push", st.pushedBack ?? 0);
  setT("s-words", `${(st.yourWords || 0).toLocaleString()} / ${(st.aiWords || 0).toLocaleString()}`);
  const mins = Math.round((st.aiWords || 0) / 238);
  const hm = s => { const m = Math.round(s / 60); return m < 1 ? "under 1 min" : m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60} min`; };
  setT("s-chat", hm(r.activeSec || 0));
  let days = {};
  try { days = (await chrome.storage.local.get("days")).days || {}; } catch (e) {}
  const key = d => d.toISOString().slice(0, 10);
  setT("s-today", hm(days[key(new Date())] || 0));
  const wk = document.getElementById("week"); wk.innerHTML = "";
  const vals = [...Array(7)].map((_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); return { d, s: days[key(d)] || 0 }; });
  const max = Math.max(1, ...vals.map(v => v.s));
  vals.forEach(v => {
    const col = document.createElement("div"); col.className = "wcol";
    col.title = `${v.d.toLocaleDateString(undefined, { weekday: "long" })}: ${hm(v.s)}`;
    const bar = document.createElement("div"); bar.className = "wbar"; bar.style.height = Math.max(3, 44 * v.s / max) + "px";
    const lab = document.createElement("div"); lab.className = "wlab"; lab.textContent = v.d.toLocaleDateString(undefined, { weekday: "narrow" });
    col.append(bar, lab); wk.appendChild(col);
  });
  setT("s-time", mins < 1 ? "under 1 min" : mins < 60 ? `${mins} min` : `${Math.floor(mins / 60)} h ${mins % 60} min`);
  document.getElementById("newchat").href = r.newChat;

  const box = document.getElementById("fullbox");
  box.innerHTML = "";
  const btn = document.createElement("button");
  btn.textContent = r.fullDone ? "Read full chat again" : "Read full chat";
  btn.onclick = async () => {
    btn.textContent = "Reading... (you can close this)"; btn.disabled = true;
    try { await chrome.tabs.sendMessage(tab.id, { type: "fullread" }); } catch (e) {}
    show();
  };
  const note = document.createElement("p"); note.className = "small";
  note.textContent = r.fullDone
    ? "This chat has been read in full. New answers count by themselves, so you only need this again if something looks off."
    : "New answers count by themselves. To include older messages, read the full chat once: it scrolls up through the chat, then puts you back. You can also use the Chat HP button at the bottom corner of the chat page.";
  box.append(btn, note);
}

document.getElementById("rescore").onclick = () => show();
document.getElementById("reread").onclick = async (ev) => {
  const btn = ev.target, tab = await getTab();
  btn.textContent = "Reading... (keep this open)"; btn.disabled = true;
  try { await chrome.tabs.sendMessage(tab.id, { type: "reread" }); } catch (e) {}
  btn.textContent = "Done. Now click Copy page info"; btn.disabled = false;
  show();
};
document.getElementById("diag").onclick = async (ev) => {
  const btn = ev.target, tab = await getTab();
  try {
    const info = await chrome.tabs.sendMessage(tab.id, { type: "diag" });
    await navigator.clipboard.writeText(info);
    btn.textContent = "Copied! Now paste it to Claude";
  } catch (e) { btn.textContent = "Could not copy. Refresh the page and try again"; }
};
document.getElementById("savedoc").onclick = async (ev) => {
  const btn = ev.target, tab = await getTab();
  btn.textContent = "Reading the whole chat, then saving..."; btn.disabled = true;
  try {
    const r = await chrome.tabs.sendMessage(tab.id, { type: "exportdoc" });
    btn.textContent = r.missing ? `Saved, but ${r.missing} answers were missing. Try again.` : `Saved ${r.saved} answers to Downloads`;
  } catch (e) { btn.textContent = "Could not save. Refresh the page and try again"; }
  btn.disabled = false;
};
document.getElementById("export").onclick = async (ev) => {
  const btn = ev.target, tab = await getTab();
  try {
    const n = await chrome.tabs.sendMessage(tab.id, { type: "export" });
    btn.textContent = `Saved ${n} replies to Downloads`;
  } catch (e) { btn.textContent = "Could not export. Refresh the page and try again"; }
};
show();

// Plan pickers: how big each app's memory is for you.
(async () => {
  let plans = { chatgpt: "plus", gemini: "free", claude: "paid" };
  try { plans = Object.assign(plans, (await chrome.storage.local.get("plans")).plans || {}); } catch (e) {}
  for (const app of ["chatgpt", "gemini"]) {
    const sel = document.getElementById("plan-" + app); if (!sel) continue;
    sel.value = plans[app];
    sel.onchange = () => { plans[app] = sel.value; try { chrome.storage.local.set({ plans }); } catch (e) {} };
  }
})();
