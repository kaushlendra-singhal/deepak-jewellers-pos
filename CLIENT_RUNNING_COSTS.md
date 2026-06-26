# Deepak Jewellers POS — Running Costs After Go-Live

*(These are the costs **the client** pays to keep the app live and running. Your development time/effort is excluded.)*

## Must-have (to keep the app online 24×7)

| Item | What it's for | Typical cost (India, 2026) |
|---|---|---|
| **Server / hosting** | Keeps the app online so staff & customers can use it any time, from any device | **₹300–₹600 / month** (~₹3,600–₹7,200 / year) on a small always-on cloud plan |
| **SSL certificate** | Secure https + camera scanning | **Free** (auto) |
| **Backups** | Daily data backup | **Free / negligible** |

That's the real minimum: **roughly ₹3,600–₹7,200 per year** to stay live.

## Optional (only if the client wants them)

| Item | What it's for | Cost |
|---|---|---|
| **Domain name** | A branded link like `deepakjewellers.shop` instead of a default URL | ₹800–₹1,200 / year (optional — a free subdomain works fine) |
| **Online payment gateway** (Razorpay / UPI) | Accept real online payments on the customer bill link | **No monthly fee**; about **2% per online transaction** (UPI is often near 0%). Cash bills cost ₹0. |
| **SMS gateway** (MSG91 / Fast2SMS) | Auto-send the bill link by **SMS** | ~₹0.12–₹0.25 per SMS + one-time DLT registration. **Not needed** — the app already shares bills free via **WhatsApp**. |
| **Barcode label printer** | Print stick-on barcode labels for items | One-time ₹1,500–₹3,000 + label rolls ₹150–₹300 each. **Optional** — barcodes can also be printed on plain A4 free; barcode generation in the app is free. |
| **Google Play listing** | If he wants it installable from the Play Store | One-time ₹2,100. **Not needed** — the app opens in any phone browser and can be "Added to Home Screen" like an app, free. |

## Bottom line

- **To go live and stay live:** ~**₹300–₹600/month** (hosting) — that's effectively the whole running cost.
- **Online payments:** pay-as-you-go ~2% only on online-paid bills (nothing on cash).
- Everything else (barcodes, WhatsApp bill sharing, SSL, unlimited items/bills, 3 logins) is **free** in the system.

> Note: in this demo, "Pay Online" is simulated so the client can test the full flow. Connecting a real Razorpay/UPI account is a small go-live step (then the 2% above applies).
