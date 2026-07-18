import { getStore } from "@netlify/blobs";

const store = getStore("onaan-orders");

export async function savePending(pending) {
  await store.setJSON(`pending/${pending.id}`, pending);
}

export async function getPending(id) {
  return id ? await store.get(`pending/${id}`, { type: "json" }) : null;
}

export async function saveOrder(order) {
  await store.setJSON(`orders/${order.id}`, order);
}

export async function getOrder(id) {
  return id ? await store.get(`orders/${id}`, { type: "json" }) : null;
}

export async function saveSessionMapping(sessionId, mapping) {
  await store.setJSON(`sessions/${sessionId}`, mapping);
}

export async function getSessionMapping(sessionId) {
  return sessionId ? await store.get(`sessions/${sessionId}`, { type: "json" }) : null;
}

export async function listOrders(limit = 100) {
  const result = await store.list({ prefix: "orders/" });
  const keys = (result.blobs || []).map((blob) => blob.key).slice(-limit);
  const orders = (await Promise.all(keys.map((key) => store.get(key, { type: "json" })))).filter(Boolean);
  return orders.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
}
