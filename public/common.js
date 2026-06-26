/* Shared front-end helpers for Deepak Jewellers POS */
const Auth = {
  token: () => localStorage.getItem("dj_token"),
  user: () => { try { return JSON.parse(localStorage.getItem("dj_user")); } catch { return null; } },
  set: (t, u) => { localStorage.setItem("dj_token", t); localStorage.setItem("dj_user", JSON.stringify(u)); },
  out: () => { localStorage.removeItem("dj_token"); localStorage.removeItem("dj_user"); location.href = "index.html"; },
};
async function api(path, method = "GET", body) {
  const h = { "Content-Type": "application/json" };
  if (Auth.token()) h.Authorization = "Bearer " + Auth.token();
  const r = await fetch("/api" + path, { method, headers: h, body: body ? JSON.stringify(body) : undefined });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.error || "Something went wrong");
  return data;
}
const INR = (n) => "₹" + Number(n || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 });
function guard(roles) {
  const u = Auth.user();
  if (!u) { location.href = "index.html"; return null; }
  if (roles && !roles.includes(u.role)) { location.href = "home.html"; return null; }
  return u;
}
const NAV = [
  { href: "home.html", i: "🏠", t: "Home", roles: ["admin", "accountant", "sales"] },
  { href: "sell.html", i: "🛒", t: "Sell", roles: ["admin", "accountant", "sales"] },
  { href: "inventory.html", i: "💎", t: "Stock", roles: ["admin", "accountant", "sales"] },
  { href: "bills.html", i: "🧾", t: "Bills", roles: ["admin", "accountant", "sales"] },
];
function chrome(active) {
  const u = Auth.user(); if (!u) return;
  const top = document.getElementById("bar");
  if (top) top.innerHTML = '<div class="in"><div class="logo">D</div><div><h1 class="serif">Deepak Jewellers</h1><div class="role">' + u.name + ' · ' + u.role.toUpperCase() + '</div></div><span class="sp"></span><a class="lo" href="#" onclick="Auth.out();return false">Logout</a></div>';
  const nav = document.getElementById("nav");
  if (nav) nav.innerHTML = NAV.filter(n => n.roles.includes(u.role)).map(n => '<a class="' + (n.href === active ? "active" : "") + '" href="' + n.href + '"><span class="i">' + n.i + '</span>' + n.t + '</a>').join("");
  showTrial();
}
async function showTrial() {
  try {
    const c = await (await fetch("/api/config")).json(); const t = c.trial; if (!t) return;
    if (t.expired) {
      document.body.innerHTML = '<div style="min-height:100vh;display:grid;place-items:center;padding:30px;text-align:center;font-family:Poppins,sans-serif"><div><div style="font-size:46px">⏳</div><h2 style="color:#6e1133;font-family:Playfair Display,serif">Demo period over</h2><p style="color:#7a6a72;max-width:400px;margin:12px auto">This 7-day demo of the Deepak Jewellers POS has ended. To continue with the full version, please contact <b>Bhoomika Digital Works</b> &mdash; <b>7851800273</b>.</p></div></div>';
      return;
    }
    const inEl = document.querySelector("#bar .in");
    if (inEl) { const pill = document.createElement("span"); pill.className = "lo"; pill.style.cssText = "background:rgba(255,255,255,.14);margin-left:8px"; pill.textContent = "Demo: " + t.daysLeft + "d left"; inEl.appendChild(pill); }
  } catch (e) {}
}
