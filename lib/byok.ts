/**
 * BYOK (bring-your-own-key) settings, persisted as a single JSON blob in
 * localStorage.byok = { provider, apiKey, model }.
 *
 * The visitor's key is sent ONLY with their explicit "Regenerate" request and
 * is never stored server-side — the demo never bills anyone but the visitor.
 */

export type Provider = "anthropic" | "openai" | "google" | "mock";

export interface ByokConfig {
  provider: Provider;
  apiKey: string;
  model: string;
}

export const PROVIDER_MODELS: Record<
  Exclude<Provider, "mock">,
  { label: string; models: string[] }
> = {
  anthropic: {
    label: "Anthropic",
    models: ["claude-haiku-4-5", "claude-sonnet-4-6"],
  },
  openai: { label: "OpenAI", models: ["gpt-4o-mini", "gpt-4o"] },
  google: { label: "Google", models: ["gemini-2.0-flash"] },
};

export const BYOK_STORAGE_KEY = "byok";

export function readByok(): ByokConfig | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(BYOK_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ByokConfig>;
    if (!parsed.provider || !parsed.apiKey || !parsed.model) return null;
    return parsed as ByokConfig;
  } catch {
    return null;
  }
}

export function writeByok(config: ByokConfig): void {
  localStorage.setItem(BYOK_STORAGE_KEY, JSON.stringify(config));
  window.dispatchEvent(new Event("byok-changed"));
}
