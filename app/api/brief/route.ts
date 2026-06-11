import { NextResponse } from "next/server";
import { generateText } from "ai";
import { createAnthropic } from "@ai-sdk/anthropic";
import { createOpenAI } from "@ai-sdk/openai";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import type { Diff } from "@/lib/diff";
import { mockBrief } from "@/lib/brief";

/**
 * BYOK live brief regeneration.
 *
 * SECURITY / BILLING MODEL: the API key arrives in the request body straight
 * from the visitor's localStorage. There is NO server-side key, NO env
 * fallback — if you don't bring a key, nothing is billed to anyone.
 *
 * provider:"mock" is a deterministic sentinel used by tests and offline
 * demos; it never touches an LLM.
 */

interface BriefRequest {
  provider: "anthropic" | "openai" | "google" | "mock";
  apiKey: string;
  model: string;
  operator: string;
  date: string;
  diff: Diff;
}

const SYSTEM_PROMPT = [
  "You are a competitive-intelligence analyst for the iGaming market.",
  "You will receive a structured JSON diff of one operator's daily game-ranking changes.",
  "Write a short plain-English daily brief (3-5 sentences) for a product manager.",
  "HARD RULE: every number you mention (positions, deltas, counts) MUST appear in the input JSON.",
  "Do not invent games, numbers, or trends that are not in the input. No markdown, prose only.",
].join(" ");

export async function POST(request: Request) {
  let body: BriefRequest;
  try {
    body = (await request.json()) as BriefRequest;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { provider, apiKey, model, operator, date, diff } = body;
  if (!provider || !operator || !date || !diff) {
    return NextResponse.json(
      { error: "Missing provider, operator, date or diff" },
      { status: 400 }
    );
  }

  if (provider === "mock") {
    return NextResponse.json({ brief: mockBrief(operator, date, diff) });
  }

  if (!apiKey || !model) {
    return NextResponse.json(
      { error: "Missing apiKey or model — configure them in Settings" },
      { status: 400 }
    );
  }

  try {
    const llm =
      provider === "anthropic"
        ? createAnthropic({ apiKey })(model)
        : provider === "openai"
          ? createOpenAI({ apiKey })(model)
          : provider === "google"
            ? createGoogleGenerativeAI({ apiKey })(model)
            : null;
    if (!llm) {
      return NextResponse.json(
        { error: `Unknown provider: ${provider}` },
        { status: 400 }
      );
    }

    const { text } = await generateText({
      model: llm,
      system: SYSTEM_PROMPT,
      prompt: [
        `Operator: ${operator}`,
        `Date: ${date} (diff vs previous day)`,
        `Diff JSON:`,
        JSON.stringify(diff, null, 2),
      ].join("\n"),
    });

    return NextResponse.json({ brief: text });
  } catch (err) {
    const message = err instanceof Error ? err.message : "LLM call failed";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
