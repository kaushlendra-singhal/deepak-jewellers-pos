# Deepak Jewellers POS — Demo Guide (for Bhoomika Digital Works)

A mobile-first billing + inventory app. Everything works on the phone browser — barcode scan, inventory, bill, payment. A browser (desktop) works too for bulk work.

## How to start the demo & get a shareable link
1. Double-click **START_APP.bat** (first run installs everything — wait a minute).
2. In the black window, find the line **"PUBLIC LINK (open on phone)"** — copy that `https://...trycloudflare.com` link.
3. Open it on your phone, or **send it to the client** to test. Keep the window open while testing.
   - Camera scanning needs https — this link provides it. ✅

## Demo logins
| Role | Login | Can do |
|---|---|---|
| **Admin** (owner) | admin@deepak.com / admin123 | Everything: inventory, bills, reports, staff |
| **Accountant** | accounts@deepak.com / acc123 | Inventory, bills, reports, bulk CSV |
| **Sales staff** | sales@deepak.com / sales123 | Scan & bill only (cost price hidden) |

## The full flow to show the client
1. **Inventory** → "+ Add item" → enter name/category/cost/sell/qty → a **barcode code is auto-generated** (e.g. DJ0008). Tap **Barcode** to view/print the label. (Admins can also bulk-import via **CSV**.)
2. **Sell** → tap **Start camera scan** and scan an item's barcode (or type the code). It drops into the **cart**. Adjust quantity, add customer name + mobile, discount, GST.
3. **Generate Bill** → you get a customer **bill link**. Tap **Send bill on WhatsApp** (goes to the customer's phone), or **Mark CASH paid**.
4. Customer opens the link on their phone → sees the bill → taps **Pay Online** (demo: simulated) → it turns **PAID**. Stock is reduced automatically.
5. **Bills** → see all bills, filter paid/unpaid, collect cash, re-share links.
6. **Reports** (admin/accountant) → today's sales, total sales, stock value, best-sellers, low-stock alerts.

## What's real vs simulated in this prototype
- **Real & working:** barcode generate + camera scan, inventory, stock auto-update, multi-role logins, bill creation, GST/discount, WhatsApp bill sharing, cash payment, reports, CSV bulk import, public customer bill page.
- **Simulated for the demo:** the "Pay Online" button marks the bill paid instantly (no real money). Connecting a real **Razorpay/UPI** account is a quick go-live step.

## Roles summary
- **Admin** – full control + manage staff logins.
- **Accountant** – inventory, billing, reports, bulk operations (great on a desktop/laptop browser).
- **Sales staff** – fast scan-and-bill on mobile; cannot see cost prices or reports.

See **CLIENT_RUNNING_COSTS.md** for what the client pays after go-live.
