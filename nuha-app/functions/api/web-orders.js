// GET /api/web-orders -> { orders: [ {order_id, created_at, name, phone, delivery, address, postcode,
// city, items, subtotal, total, wish, preorder_by, lines_json}, ... ] }
// Reads the private "Precious Nuha Orders" Sheet through its Apps Script (orders-sheet/Code.gs doGet).
// Secrets: ORDERS_URL (the Apps Script /exec link), ORDERS_KEY (its READ_KEY script property), APP_KEY.
import { json, checkKey } from "../_auth.js";

export async function onRequestGet({ request, env }) {
  const bad = checkKey(request, env);
  if (bad) return bad;
  if (!env.ORDERS_URL || !env.ORDERS_KEY) return json({ error: "Website orders not set up on the server yet" }, 503);
  let res;
  try { res = await fetch(`${env.ORDERS_URL}?key=${encodeURIComponent(env.ORDERS_KEY)}`, { redirect: "follow" }); }
  catch { return json({ error: "Could not reach the orders Sheet" }, 502); }
  const text = await res.text();
  let data;
  try { data = JSON.parse(text); } catch { data = null; }
  if (!res.ok || !data || !Array.isArray(data.orders)) {
    return json({ error: "The orders Sheet did not answer with orders. Check that its script has the new version deployed and the READ_KEY." }, 502);
  }
  return json({ orders: data.orders });
}
