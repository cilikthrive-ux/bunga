// POST /api/ai  { task: "receipt" | "tracking" | "chat", image?: dataURL, text?, menu?, postSM?, postSS? }
// Reads DuitNow receipts, J&T airway bills and WhatsApp chats with Claude (Messages API, raw fetch:
// Pages Functions here have no build step for the SDK). Secrets: ANTHROPIC_API_KEY, APP_KEY.
// Optional AI_MODEL overrides the model (e.g. claude-haiku-5-5 to spend less).
import { json, checkKey } from "../_auth.js";

const str = { type: "string" };
const num = { type: "number" };
const obj = (props) => ({ type: "object", properties: props, required: Object.keys(props), additionalProperties: false });

const TASKS = {
  receipt: {
    schema: obj({ amount: num, date: str, payer: str, reference: str }),
    prompt: "This image is a Malaysian DuitNow or bank transfer receipt (screenshot). Read: amount (in RM, a number), " +
      "date (YYYY-MM-DD), payer (the name of the person who paid, as written) and reference (the transaction reference). " +
      "Use 0 or an empty string for anything you cannot see.",
    maxTokens: 2000
  },
  tracking: {
    schema: obj({ tracking: str }),
    prompt: "This image is a J&T Express Malaysia airway bill or a screenshot from the J&T app. Give the tracking (waybill) " +
      "number with no spaces. Use an empty string if you cannot see one.",
    maxTokens: 1000
  },
  chat: {
    schema: obj({
      orders: {
        type: "array",
        items: obj({
          customer: str, phone: str, date: str,
          items: { type: "array", items: obj({ name: str, qty: num, price: num }) },
          delivery: { type: "string", enum: ["Semenanjung", "Sabah / Sarawak", "Self pickup", ""] },
          address: str, wish: str, total: num, notes: str
        })
      }
    }),
    prompt: null, // built per request below
    maxTokens: 16000
  }
};

export async function onRequestPost({ request, env }) {
  const bad = checkKey(request, env);
  if (bad) return bad;
  if (!env.ANTHROPIC_API_KEY) return json({ error: "AI not set up on the server yet (ANTHROPIC_API_KEY)" }, 503);
  let body;
  try { body = await request.json(); } catch { return json({ error: "bad json" }, 400); }
  const task = TASKS[body && body.task];
  if (!task) return json({ error: "unknown task" }, 400);

  const content = [];
  if (body.task === "chat") {
    const text = String(body.text || "").slice(0, 60000);
    if (text.trim().length < 10) return json({ error: "no text" }, 400);
    content.push({ type: "text", text:
      "You read WhatsApp chats of a Malaysian handmade flower lamp shop (Precious Nuha) and list the orders customers placed. " +
      "Chats may be in Malay or English. Products and prices: " + String(body.menu || "").slice(0, 4000) + ". " +
      `Postage is RM${Number(body.postSM) || 10} per lamp to Semenanjung, RM${Number(body.postSS) || 45} per lamp to Sabah/Sarawak, free for self pickup. ` +
      "Only include real orders (skip greetings and questions). Use product names from the list when they match. " +
      "Dates as YYYY-MM-DD, or an empty string. Use empty strings and 0 for anything not in the chat.\n\nCHAT:\n" + text });
  } else {
    const m = String(body.image || "").match(/^data:(image\/(?:jpeg|png|webp|gif));base64,([A-Za-z0-9+/=]+)$/);
    if (!m) return json({ error: "no image" }, 400);
    if (m[2].length > 6_000_000) return json({ error: "image too large" }, 413);
    content.push({ type: "image", source: { type: "base64", media_type: m[1], data: m[2] } });
    content.push({ type: "text", text: task.prompt });
  }

  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": env.ANTHROPIC_API_KEY,
      "anthropic-version": "2026-10-21",
      "anthropic-beta": "server-side-fallback-2026-07-01"
    },
    body: JSON.stringify({
      model: env.AI_MODEL || "claude-opus-5-5",
      max_tokens: task.maxTokens,
      fallbacks: "default",
      output_config: { effort: "low", format: { type: "json_schema", schema: task.schema } },
      messages: [{ role: "user", content }]
    })
  });
  const out = await res.json().catch(() => null);
  if (!res.ok || !out) {
    const msg = out && out.error && out.error.message;
    return json({ error: res.status === 429 ? "AI is busy, try again in a minute" : "AI error" + (msg ? ": " + msg : "") }, res.status === 429 ? 429 : 502);
  }
  if (out.stop_reason === "refusal") return json({ error: "AI could not read this one" }, 422);
  if (out.stop_reason === "max_tokens") return json({ error: "Too much to read at once. Try fewer messages." }, 422);
  const textBlock = (out.content || []).find((b) => b.type === "text");
  try { return json({ result: JSON.parse(textBlock.text) }); }
  catch { return json({ error: "AI answer could not be read" }, 502); }
}
