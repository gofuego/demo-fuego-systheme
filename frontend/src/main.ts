import { openConversation, sendMessage } from "./api";

const app = document.querySelector<HTMLElement>("#app")!;
app.innerHTML = `
  <h1>Dispatch AI</h1>
  <ul id="transcript" data-testid="transcript"></ul>
  <form id="composer">
    <input name="question" data-testid="question" placeholder="Ask about a shipment…" />
    <button type="submit">Send</button>
  </form>
`;

const transcript = app.querySelector<HTMLUListElement>("#transcript")!;
const form = app.querySelector<HTMLFormElement>("#composer")!;
let conversationId: string | undefined;

form.addEventListener("submit", async (ev) => {
  ev.preventDefault();
  const input = form.elements.namedItem("question") as HTMLInputElement;
  const question = input.value.trim();
  if (!question) return;
  input.value = "";
  append("user", question);

  conversationId ??= (await openConversation()).id;
  const reply = append("assistant", "");
  await sendMessage(conversationId, question, (chunk) => {
    reply.textContent += chunk;
  });
});

function append(role: string, text: string): HTMLLIElement {
  const li = document.createElement("li");
  li.dataset.role = role;
  li.textContent = text;
  transcript.appendChild(li);
  return li;
}
