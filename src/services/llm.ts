import OpenAI from "openai";
import "dotenv/config";

// One client for every call, so every call gets the same safety settings.
// Created on first use so importing modules in unit tests works without an API key.
let instance: OpenAI | undefined;
function getClient() {
  return (instance ??= new OpenAI({
    // Retries rate limits (429), server errors (5xx), timeouts and dropped
    // connections, waiting longer each time. It never retries a 400: a bad request
    // stays bad however often you send it.
    maxRetries: 3,
    // Gives up on one attempt after 30 seconds instead of waiting for minutes.
    timeout: 30_000,
  }));
}

export const client = new Proxy({} as OpenAI, {
  get(_target, prop, receiver) {
    const target = getClient();
    const value = Reflect.get(target, prop, target);
    return typeof value === "function" ? value.bind(target) : value;
  },
});

// The model that writes answers, and a cheaper one for small jobs (rewriting,
// reranking, judging). Both default to OPENAI_MODEL.
export const ANSWER_MODEL = process.env.OPENAI_MODEL || "gpt-4.1-mini";
export const SMALL_MODEL = process.env.OPENAI_SMALL_MODEL || ANSWER_MODEL;
