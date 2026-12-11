// ====== SETTINGS ======
// After you deploy the backend (see README), paste its address here, e.g. "https://prooflens-api.onrender.com"
// Leave empty to run in DEMO mode (sample results, no real checking).
const API_URL = "";
// ======================

const $ = id => document.getElementById(id);
const input = $("input"), go = $("go");
let current = null;

input.addEventListener("input", () => $("count").textContent = input.value.length + " characters");

// cursor glow on buttons
document.querySelectorAll(".btn").forEach(b => b.addEventListener("mousemove", e => {
  const r = b.getBoundingClientRect();
  b.style.setProperty("--x", e.clientX - r.left + "px");
  b.style.setProperty("--y", e.clientY - r.top + "px");
}));

const demo = () => ({claims:[
  {claim:"Sample claim: The Eiffel Tower is located in Paris, France.",verdict:"supported",
   explanation:"Multiple reliable encyclopedic and tourism sources confirm this.",sources:[{title:"Britannica – Eiffel Tower",url:"https://www.britannica.com/topic/Eiffel-Tower-Paris"}]},
  {claim:"Sample claim: Humans only use 10% of their brains.",verdict:"contradicted",
   explanation:"Brain imaging shows nearly all regions are active; this is a well-known myth.",sources:[{title:"Scientific American",url:"https://www.scientificamerican.com/article/do-people-only-use-10-percent-of-their-brains/"}]},
  {claim:"Sample claim: A secret event will happen next month.",verdict:"unverified",
   explanation:"No reliable source reports on this, so it can't be confirmed or denied.",sources:[]}
]});

go.addEventListener("click", async () => {
  const text = input.value.trim();
  if (text.length < 10) return toast("Please paste a longer claim or article.");
  go.disabled = true; go.innerHTML = '<span><i class="spin"></i>Checking sources…</span>';
  try {
    if (!API_URL) { await new Promise(r => setTimeout(r, 1500)); current = demo(); toast("Demo mode – connect the backend for real checks"); }
    else {
      const res = await fetch(API_URL.replace(/\/$/,"") + "/verify", {method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({text})});
      if (!res.ok) throw new Error("Server error");
      current = await res.json();
    }
    render(current);
  } catch (e) { toast("Something went wrong. Please try again."); }
  go.disabled = false; go.innerHTML = "<span>Verify now</span>";
});

const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const safeUrl = u => /^https?:\/\//i.test(u) ? esc(u) : "#";

function render(data) {
  const claims = data.claims || [];
  const n = v => claims.filter(c => c.verdict === v).length;
  $("summary").innerHTML = ["supported","contradicted","unverified"].map(v => `<span class="pill ${v}">${n(v)} ${v}</span>`).join("");
  $("claims").innerHTML = claims.map(c => `
    <article class="card claim">
      <span class="pill ${esc(c.verdict)}">${esc(c.verdict)}</span>
      <h3>${esc(c.claim)}</h3>
      <p class="why"><b>Why:</b> ${esc(c.explanation)}</p>
      <div class="src">${(c.sources||[]).map(s => `<a href="${safeUrl(s.url)}" target="_blank" rel="noopener">🔗 ${esc(s.title||s.url)}</a>`).join("") || '<span class="hint">No reliable sources found.</span>'}</div>
    </article>`).join("");
  $("results").classList.remove("hidden");
  $("results").scrollIntoView({behavior:"smooth"});
}

// Shareable report: the whole report is packed into the link itself
$("share").addEventListener("click", async () => {
  if (!current) return;
  const code = btoa(unescape(encodeURIComponent(JSON.stringify(current))));
  const link = location.origin + location.pathname + "#r=" + code;
  try { await navigator.clipboard.writeText(link); toast("Report link copied!"); }
  catch { prompt("Copy this link:", link); }
});

function loadShared() {
  const m = location.hash.match(/^#r=(.+)$/);
  if (!m) return;
  try { current = JSON.parse(decodeURIComponent(escape(atob(m[1])))); render(current); } catch {}
}
function toast(msg) { const t = $("toast"); t.textContent = msg; t.classList.add("show"); setTimeout(() => t.classList.remove("show"), 3200); }
loadShared();
