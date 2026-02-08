
const CHAT_ENDPOINT = "https://hackoai-worker.tariqmtaezeem.workers.dev/chat";
const IMAGE_ENDPOINT = "https://hackoai-worker.tariqmtaezeem.workers.dev/hf/img";
const VIDEO_ENDPOINT = "https://hackoai-worker.tariqmtaezeem.workers.dev/hf/vid";

export const apiService = {
  async chat(model: string, messages: { role: string; content: string }[]) {
    const response = await fetch(CHAT_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ model, messages })
    });
    if (!response.ok) throw new Error(`Chat failed: ${response.statusText}`);
    return response.json();
  },

  async generateImage(prompt: string, model: string) {
    const response = await fetch(IMAGE_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt, model })
    });
    if (!response.ok) throw new Error(`Image gen failed: ${response.statusText}`);
    return response.json();
  },

  async generateVideo(prompt: string) {
    const response = await fetch(VIDEO_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt })
    });
    if (!response.ok) throw new Error(`Video gen failed: ${response.statusText}`);
    return response.json();
  }
};
