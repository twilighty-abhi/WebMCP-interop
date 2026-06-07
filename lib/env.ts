export const env = {
  openAiApiKey: process.env.OPENAI_API_KEY,
  workerUrl: process.env.PLAYWRIGHT_WORKER_URL ?? "http://localhost:8788",
  baseUrl: process.env.WEBMCP_BASE_URL ?? "http://localhost:3000"
};
