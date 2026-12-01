// Theme picker. "Auto" uses Classic most of the year and switches on holidays, like a holiday logo.
function fourthThursdayOfNovember(year) {
  const d = new Date(year, 10, 1);
  const first = (4 - d.getDay() + 7) % 7 + 1;   // first Thursday
  return first + 21;
}
function holidayTheme(now = new Date()) {
  const m = now.getMonth() + 1, d = now.getDate(), y = now.getFullYear();
  if (m === 2 && d >= 7 && d <= 14) return "valentine";
  if (m === 7 && d <= 4) return "july4";
  if (m === 10 && d >= 20) return "halloween";
  const tg = fourthThursdayOfNovember(y);
  if (m === 11 && d >= tg - 7 && d <= tg + 1) return "autumn";
  if (m === 12 && d >= 10) return "winter";
  return "classic";
}
function applyTheme(choice) {
  document.body.dataset.theme = choice === "auto" ? holidayTheme() : choice;
}
(async () => {
  const sel = document.getElementById("theme");
  let choice = "auto";
  try { choice = (await chrome.storage.local.get("theme")).theme || "auto"; } catch (e) {}
  sel.value = choice; applyTheme(choice);
  sel.onchange = () => { applyTheme(sel.value); try { chrome.storage.local.set({ theme: sel.value }); } catch (e) {} };
})();
