const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const path = require("path");
const db = require("./db");

const app = express();
const PORT = process.env.PORT || 4000;
const SECRET = process.env.JWT_SECRET || "deepak-pos-demo-secret";
app.use(cors());
app.use(express.json({ limit: "4mb" }));
app.use(express.static(path.join(__dirname, "public")));

// ---------- 7-day demo trial gate ----------
const TRIAL_DAYS = Number(process.env.TRIAL_DAYS || 7);
function trialInfo() {
  const d = db.load();
  const start = new Date(process.env.TRIAL_START || d.trialStart || Date.now()).getTime();
  const expiresAt = start + TRIAL_DAYS * 86400000;
  const now = Date.now();
  return { trialDays: TRIAL_DAYS, expiresOn: new Date(expiresAt).toISOString(), daysLeft: Math.max(0, Math.ceil((expiresAt - now) / 86400000)), expired: now > expiresAt };
}
app.use("/api", (req, res, next) => {
  if (req.path === "/config" || req.path === "/health") return next();
  if (trialInfo().expired) return res.status(403).json({ error: "This 7-day demo has expired. Please contact Bhoomika Digital Works (7851800273) to activate the full version.", expired: true });
  next();
});

// ---------- helpers ----------
function sign(u) { return jwt.sign({ id: u.id, role: u.role, name: u.name }, SECRET, { expiresIn: "7d" }); }
function auth(roles) {
  return (req, res, next) => {
    const h = req.headers.authorization || "";
    const t = h.startsWith("Bearer ") ? h.slice(7) : null;
    if (!t) return res.status(401).json({ error: "Please log in." });
    try {
      const p = jwt.verify(t, SECRET); req.user = p;
      if (roles && !roles.includes(p.role)) return res.status(403).json({ error: "Not allowed for your role." });
      next();
    } catch { return res.status(401).json({ error: "Session expired. Log in again." }); }
  };
}
const money = (n) => "₹" + Number(n || 0).toLocaleString("en-IN");

// ---------- config / auth ----------
app.get("/api/config", (req, res) => { const d = db.load(); res.json({ shop: d.shop, categories: d.categories, trial: trialInfo() }); });
app.post("/api/login", (req, res) => {
  const d = db.load(); const { email, password } = req.body || {};
  const u = d.users.find(x => x.email.toLowerCase() === String(email || "").toLowerCase());
  if (!u || !bcrypt.compareSync(password || "", u.password)) return res.status(401).json({ error: "Wrong email or password." });
  res.json({ token: sign(u), user: { id: u.id, name: u.name, role: u.role, email: u.email } });
});
app.get("/api/me", auth(), (req, res) => res.json({ user: req.user }));

// ---------- items / inventory ----------
function publicItem(it, role) { const o = { ...it }; if (role === "sales") delete o.costPrice; return o; }
app.get("/api/items", auth(), (req, res) => {
  const d = db.load(); let list = d.items;
  if (req.query.q) { const q = req.query.q.toLowerCase(); list = list.filter(i => (i.name + i.code + i.category).toLowerCase().includes(q)); }
  if (req.query.category && req.query.category !== "all") list = list.filter(i => i.category === req.query.category);
  res.json(list.map(i => publicItem(i, req.user.role)));
});
app.get("/api/items/by-code/:code", auth(), (req, res) => {
  const d = db.load(); const it = d.items.find(i => i.code.toLowerCase() === String(req.params.code).toLowerCase());
  if (!it) return res.status(404).json({ error: "No item with code " + req.params.code });
  res.json(publicItem(it, req.user.role));
});
app.post("/api/items", auth(["admin", "accountant"]), (req, res) => {
  const d = db.load(); const f = req.body || {};
  if (!f.name) return res.status(400).json({ error: "Item name is required." });
  const code = f.code && f.code.trim() ? f.code.trim() : db.nextCode(d);
  if (d.items.some(i => i.code.toLowerCase() === code.toLowerCase())) return res.status(409).json({ error: "Code " + code + " already exists." });
  const it = { id: d.nextItemId++, code, name: f.name.trim(), category: f.category || "Other", description: f.description || "", costPrice: Number(f.costPrice) || 0, sellPrice: Number(f.sellPrice) || 0, qty: Number(f.qty) || 0, createdAt: new Date().toISOString() };
  d.items.push(it); db.save(d); res.json({ ok: true, item: it, message: "Item added (code " + code + ")." });
});
app.put("/api/items/:id", auth(["admin", "accountant"]), (req, res) => {
  const d = db.load(); const it = d.items.find(i => i.id === Number(req.params.id)); if (!it) return res.status(404).json({ error: "Not found" });
  const f = req.body || {}; ["name", "category", "description"].forEach(k => { if (f[k] != null) it[k] = f[k]; });
  ["costPrice", "sellPrice", "qty"].forEach(k => { if (f[k] != null) it[k] = Number(f[k]) || 0; });
  db.save(d); res.json({ ok: true, item: it, message: "Item updated." });
});
app.delete("/api/items/:id", auth(["admin"]), (req, res) => {
  const d = db.load(); const n = d.items.length; d.items = d.items.filter(i => i.id !== Number(req.params.id));
  db.save(d); res.json({ ok: true, message: n === d.items.length ? "Nothing deleted." : "Item deleted." });
});
app.post("/api/items/bulk", auth(["admin", "accountant"]), (req, res) => {
  const d = db.load(); const rows = Array.isArray(req.body && req.body.items) ? req.body.items : [];
  let added = 0, skipped = 0;
  rows.forEach(r => {
    if (!r || !r.name) { skipped++; return; }
    const code = (r.code && String(r.code).trim()) || db.nextCode(d);
    if (d.items.some(i => i.code.toLowerCase() === code.toLowerCase())) { skipped++; return; }
    d.items.push({ id: d.nextItemId++, code, name: String(r.name).trim(), category: r.category || "Other", description: r.description || "", costPrice: Number(r.costPrice) || 0, sellPrice: Number(r.sellPrice) || 0, qty: Number(r.qty) || 0, createdAt: new Date().toISOString() });
    added++;
  });
  db.save(d); res.json({ ok: true, added, skipped, message: `Imported ${added} item(s), skipped ${skipped}.` });
});

// ---------- billing ----------
app.post("/api/bills", auth(), (req, res) => {
  const d = db.load(); const f = req.body || {};
  const cart = Array.isArray(f.items) ? f.items : [];
  if (!cart.length) return res.status(400).json({ error: "Add at least one item to the bill." });
  // Unique-piece rule: a barcode may appear only once per bill (server safety net)
  const seen = {};
  for (const c of cart) { const k = String(c.code).toLowerCase(); if (seen[k]) return res.status(400).json({ error: "Same barcode scanned twice: " + c.code + ". Each item has a unique barcode." }); seen[k] = 1; }
  const lines = []; let subTotal = 0;
  for (const c of cart) {
    const it = d.items.find(i => i.code.toLowerCase() === String(c.code).toLowerCase());
    if (!it) return res.status(404).json({ error: "Item not found: " + c.code });
    if ((it.qty || 0) < 1) return res.status(409).json({ error: it.name + " (" + it.code + ") is already sold / out of stock." });
    const amount = it.sellPrice; // unique single piece => quantity is always 1
    lines.push({ code: it.code, name: it.name, price: it.sellPrice, qty: 1, amount });
    subTotal += amount;
    it.qty = (it.qty || 0) - 1; // mark this unique piece as sold
  }
  const discount = Math.max(0, Number(f.discount) || 0);
  const gstPercent = f.gstPercent != null ? Number(f.gstPercent) : (d.shop.gstDefault || 0);
  const taxable = Math.max(0, subTotal - discount);
  const gst = Math.round(taxable * gstPercent) / 100;
  const total = Math.round((taxable + gst) * 100) / 100;
  const bill = {
    id: d.nextBillId++, billNo: "INV-" + String(d.billSeq++).padStart(4, "0"),
    items: lines, subTotal, discount, gstPercent, gst, total,
    customerName: f.customerName || "Walk-in", customerPhone: f.customerPhone || "",
    status: "unpaid", paymentMode: null, token: crypto.randomBytes(5).toString("hex"),
    createdBy: req.user.name, createdAt: new Date().toISOString(), paidAt: null,
  };
  d.bills.push(bill); db.save(d);
  res.json({ ok: true, bill, link: "/bill.html?t=" + bill.token, message: "Bill " + bill.billNo + " created." });
});
app.get("/api/bills", auth(), (req, res) => {
  const d = db.load(); let list = d.bills.slice().reverse();
  res.json(list.map(b => ({ id: b.id, billNo: b.billNo, total: b.total, status: b.status, paymentMode: b.paymentMode, customerName: b.customerName, customerPhone: b.customerPhone, createdBy: b.createdBy, createdAt: b.createdAt, token: b.token, count: b.items.length })));
});
app.get("/api/bills/:id", auth(), (req, res) => { const d = db.load(); const b = d.bills.find(x => x.id === Number(req.params.id)); if (!b) return res.status(404).json({ error: "Not found" }); res.json(b); });
app.post("/api/bills/:id/pay-cash", auth(), (req, res) => {
  const d = db.load(); const b = d.bills.find(x => x.id === Number(req.params.id)); if (!b) return res.status(404).json({ error: "Not found" });
  if (b.status === "paid") return res.json({ ok: true, message: "Already paid." });
  b.status = "paid"; b.paymentMode = "cash"; b.paidAt = new Date().toISOString(); db.save(d);
  res.json({ ok: true, message: "Marked as paid (cash)." });
});

// ---------- public customer bill (no login) ----------
app.get("/api/public/bill/:token", (req, res) => {
  const d = db.load(); const b = d.bills.find(x => x.token === req.params.token); if (!b) return res.status(404).json({ error: "Bill not found" });
  res.json({ shop: d.shop, billNo: b.billNo, items: b.items, subTotal: b.subTotal, discount: b.discount, gstPercent: b.gstPercent, gst: b.gst, total: b.total, customerName: b.customerName, status: b.status, paymentMode: b.paymentMode, createdAt: b.createdAt });
});
app.post("/api/public/bill/:token/pay", (req, res) => {
  const d = db.load(); const b = d.bills.find(x => x.token === req.params.token); if (!b) return res.status(404).json({ error: "Bill not found" });
  if (b.status === "paid") return res.json({ ok: true, message: "Already paid." });
  // PROTOTYPE: mock online payment success (plug a real Razorpay/UPI gateway here for go-live)
  b.status = "paid"; b.paymentMode = "online"; b.paidAt = new Date().toISOString(); db.save(d);
  res.json({ ok: true, message: "Payment successful — thank you!" });
});

// ---------- reports ----------
app.get("/api/reports/summary", auth(["admin", "accountant"]), (req, res) => {
  const d = db.load(); const today = new Date().toISOString().slice(0, 10);
  const paid = d.bills.filter(b => b.status === "paid");
  const todays = d.bills.filter(b => b.createdAt.slice(0, 10) === today);
  const byCat = {};
  paid.forEach(b => b.items.forEach(li => { byCat[li.name] = (byCat[li.name] || 0) + li.qty; }));
  const topItems = Object.entries(byCat).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const lowStock = d.items.filter(i => (i.qty || 0) <= 0).map(i => ({ code: i.code, name: i.name, qty: i.qty }));
  res.json({
    totalSales: paid.reduce((a, b) => a + b.total, 0),
    paidCount: paid.length, unpaidCount: d.bills.filter(b => b.status === "unpaid").length,
    todaySales: todays.filter(b => b.status === "paid").reduce((a, b) => a + b.total, 0),
    todayCount: todays.length, itemCount: d.items.length,
    stockValue: d.items.reduce((a, i) => a + (i.costPrice * i.qty), 0),
    topItems, lowStock,
  });
});

// ---------- users (admin) ----------
app.get("/api/users", auth(["admin"]), (req, res) => { const d = db.load(); res.json(d.users.map(u => ({ id: u.id, name: u.name, email: u.email, role: u.role, phone: u.phone }))); });
app.post("/api/users", auth(["admin"]), (req, res) => {
  const d = db.load(); const f = req.body || {};
  if (!f.name || !f.email || !f.password) return res.status(400).json({ error: "Name, email and password required." });
  if (!["admin", "accountant", "sales"].includes(f.role)) return res.status(400).json({ error: "Invalid role." });
  if (d.users.some(u => u.email.toLowerCase() === f.email.toLowerCase())) return res.status(409).json({ error: "Email already exists." });
  const u = { id: d.nextUserId++, name: f.name, email: f.email, password: bcrypt.hashSync(f.password, 8), role: f.role, phone: f.phone || "" };
  d.users.push(u); db.save(d); res.json({ ok: true, message: "User created." });
});

app.get("/api/health", (req, res) => res.json({ ok: true }));
app.listen(PORT, () => console.log("Deepak Jewellers POS running on http://localhost:" + PORT));
