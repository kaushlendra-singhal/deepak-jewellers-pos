/* Simple JSON-file database for the POS prototype */
const fs = require("fs");
const path = require("path");
const bcrypt = require("bcryptjs");
const FILE = path.join(__dirname, "db.json");

const SHOP = { name: "Deepak Jewellers & Handicrafts", city: "Jaipur", phone: "7851800273", gstDefault: 3, currency: "INR" };
const CATEGORIES = ["Rings", "Bangles", "Necklaces", "Earrings", "Chains", "Kurta", "Pyjama", "Handicraft", "Other"];

function seed() {
  const h = (p) => bcrypt.hashSync(p, 8);
  const now = new Date().toISOString();
  const mk = (id, code, name, category, desc, cost, sell, qty) => ({ id, code, name, category, description: desc, costPrice: cost, sellPrice: sell, qty, createdAt: now });
  const data = {
    shop: SHOP,
    categories: CATEGORIES,
    users: [
      { id: 1, name: "Deepak (Owner)", email: "admin@deepak.com", password: h("admin123"), role: "admin", phone: "7851800273" },
      { id: 2, name: "Accountant", email: "accounts@deepak.com", password: h("acc123"), role: "accountant", phone: "" },
      { id: 3, name: "Sales Staff", email: "sales@deepak.com", password: h("sales123"), role: "sales", phone: "" },
    ],
    items: [
      mk(1, "DJ0001", "Gold Plated Ring", "Rings", "22K gold-plated adjustable ring", 600, 1200, 1),
      mk(2, "DJ0002", "Kundan Bangles (pair)", "Bangles", "Traditional kundan bangles, pair", 900, 1800, 1),
      mk(3, "DJ0003", "Silver Necklace Set", "Necklaces", "Oxidised silver necklace + earrings", 1400, 2600, 1),
      mk(4, "DJ0004", "Jhumka Earrings", "Earrings", "Meenakari jhumka earrings", 350, 750, 1),
      mk(5, "DJ0005", "Cotton Kurta (M)", "Kurta", "Handloom cotton kurta, size M", 450, 999, 1),
      mk(6, "DJ0006", "Pyjama (M)", "Pyjama", "Cotton pyjama, size M", 250, 599, 1),
      mk(7, "DJ0007", "Wooden Handicraft Elephant", "Handicraft", "Hand-carved sheesham elephant", 700, 1499, 1),
    ],
    bills: [],
    trialStart: new Date().toISOString(),
    nextUserId: 4, nextItemId: 8, itemSeq: 8, nextBillId: 1, billSeq: 1,
  };
  fs.writeFileSync(FILE, JSON.stringify(data, null, 2));
  return data;
}
function load() { return fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, "utf8")) : seed(); }
function save(d) { fs.writeFileSync(FILE, JSON.stringify(d, null, 2)); }
function nextCode(d) { const n = d.itemSeq++; return "DJ" + String(n).padStart(4, "0"); }
module.exports = { FILE, SHOP, CATEGORIES, load, save, seed, nextCode };
