// Thin client for the Dispatch AI API (backend/api/dispatch.openapi.yaml).

export interface Message {
  role: "user" | "assistant" | "tool";
  content: string;
  sent_at: string;
}

export interface Conversation {
  id: string;
  status: "open" | "resolved" | "escalated";
  shipment_id?: string;
  messages?: Message[];
}

const base = import.meta.env.VITE_API_BASE ?? "/api";

export async function openConversation(shipmentId?: string): Promise<Conversation> {
  const res = await fetch(`${base}/conversations`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(shipmentId ? { shipment_id: shipmentId } : {}),
  });
  if (!res.ok) throw new Error(`openConversation: ${res.status}`);
  return res.json();
}

// Streams the assistant reply as SSE chunks (ADR-006).
export async function sendMessage(
  conversationId: string,
  content: string,
  onChunk: (text: string) => void,
): Promise<void> {
  const res = await fetch(`${base}/conversations/${conversationId}/messages`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content }),
  });
  if (!res.ok || !res.body) throw new Error(`sendMessage: ${res.status}`);
  const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    onChunk(value);
  }
}
