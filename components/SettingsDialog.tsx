"use client";

import { useState } from "react";
import {
  PROVIDER_MODELS,
  readByok,
  writeByok,
  type ByokConfig,
  type Provider,
} from "@/lib/byok";

const PROVIDERS = Object.keys(PROVIDER_MODELS) as Array<
  Exclude<Provider, "mock">
>;

export default function SettingsDialog() {
  const [open, setOpen] = useState(false);
  const [provider, setProvider] =
    useState<Exclude<Provider, "mock">>("anthropic");
  const [model, setModel] = useState(PROVIDER_MODELS.anthropic.models[0]);
  const [apiKey, setApiKey] = useState("");

  function openDialog() {
    const existing = readByok();
    if (existing && existing.provider !== "mock") {
      const p = (PROVIDERS as string[]).includes(existing.provider)
        ? (existing.provider as Exclude<Provider, "mock">)
        : "anthropic";
      setProvider(p);
      setModel(
        PROVIDER_MODELS[p].models.includes(existing.model)
          ? existing.model
          : PROVIDER_MODELS[p].models[0]
      );
      setApiKey(existing.apiKey);
    }
    setOpen(true);
  }

  function selectProvider(p: Exclude<Provider, "mock">) {
    setProvider(p);
    setModel(PROVIDER_MODELS[p].models[0]);
  }

  function save() {
    const config: ByokConfig = { provider, apiKey, model };
    writeByok(config);
    setOpen(false);
  }

  return (
    <>
      <button
        type="button"
        data-testid="settings-button"
        onClick={openDialog}
        aria-label="Settings"
        title="BYOK settings"
        className="text-slate-300 hover:text-white text-lg leading-none"
      >
        ⚙
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          onClick={() => setOpen(false)}
        >
          <div
            data-testid="settings-dialog"
            role="dialog"
            aria-label="BYOK settings"
            className="w-full max-w-md rounded-xl border border-slate-700 bg-slate-900 p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-base font-semibold text-slate-100">
              Bring your own key
            </h2>
            <p className="mt-1 text-xs text-slate-400 leading-relaxed">
              Your key is stored only in this browser
              (localStorage.byok) and sent only with your explicit
              &ldquo;Regenerate&rdquo; request. The demo has no server-side
              keys.
            </p>

            <label className="mt-4 block text-xs font-medium text-slate-300">
              Provider
              <select
                data-testid="provider-select"
                value={provider}
                onChange={(e) =>
                  selectProvider(e.target.value as Exclude<Provider, "mock">)
                }
                className="mt-1 w-full rounded-md border border-slate-700 bg-slate-800 px-2 py-1.5 text-sm text-slate-100"
              >
                {PROVIDERS.map((p) => (
                  <option key={p} value={p}>
                    {PROVIDER_MODELS[p].label}
                  </option>
                ))}
              </select>
            </label>

            <label className="mt-3 block text-xs font-medium text-slate-300">
              Model
              <select
                data-testid="model-select"
                value={model}
                onChange={(e) => setModel(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-700 bg-slate-800 px-2 py-1.5 text-sm text-slate-100"
              >
                {PROVIDER_MODELS[provider].models.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </label>

            <label className="mt-3 block text-xs font-medium text-slate-300">
              API key
              <input
                data-testid="api-key-input"
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="sk-…"
                autoComplete="off"
                className="mt-1 w-full rounded-md border border-slate-700 bg-slate-800 px-2 py-1.5 text-sm text-slate-100 placeholder:text-slate-600"
              />
            </label>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-md px-3 py-1.5 text-sm text-slate-300 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                data-testid="settings-save"
                onClick={save}
                className="rounded-md bg-emerald-500 px-3 py-1.5 text-sm font-medium text-slate-950 hover:bg-emerald-400"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
