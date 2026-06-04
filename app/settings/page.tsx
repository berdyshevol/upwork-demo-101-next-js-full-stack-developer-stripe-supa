"use client";

import { useEffect, useState } from "react";
import { PROVIDERS, ProviderId, readByok } from "@/lib/providers";

export default function SettingsPage() {
  const [provider, setProvider] = useState<ProviderId>("anthropic");
  const [apiKey, setApiKey] = useState("");
  const [model, setModel] = useState(PROVIDERS.anthropic.models[0]);
  const [saved, setSaved] = useState(false);

  // Hydrate from any previously saved BYOK blob.
  useEffect(() => {
    const existing = readByok();
    if (existing && existing.provider in PROVIDERS) {
      const p = existing.provider as ProviderId;
      setProvider(p);
      setApiKey(existing.apiKey);
      setModel(
        PROVIDERS[p].models.includes(existing.model)
          ? existing.model
          : PROVIDERS[p].models[0]
      );
    }
  }, []);

  function onProviderChange(next: ProviderId) {
    setProvider(next);
    setModel(PROVIDERS[next].models[0]); // reset to that provider's default
    setSaved(false);
  }

  function save() {
    window.localStorage.setItem(
      "byok",
      JSON.stringify({ provider, apiKey, model })
    );
    setSaved(true);
  }

  function clear() {
    window.localStorage.removeItem("byok");
    setApiKey("");
    setProvider("anthropic");
    setModel(PROVIDERS.anthropic.models[0]);
    setSaved(false);
  }

  const cfg = PROVIDERS[provider];

  return (
    <div className="space-y-6 pt-6">
      <div className="space-y-1">
        <h1 className="text-3xl font-bold tracking-tight">AI settings (BYOK)</h1>
        <p className="text-slate-300">
          The whole demo works without a key — the result summary uses a built-in
          mock. Add your own key to call a live model. Your key is stored only in
          this browser&apos;s <code>localStorage</code> and never sent to our
          server.
        </p>
      </div>

      <div className="card space-y-4">
        <div>
          <label htmlFor="provider" className="label">
            Provider
          </label>
          <select
            id="provider"
            value={provider}
            onChange={(e) => onProviderChange(e.target.value as ProviderId)}
            className="input"
          >
            {(Object.keys(PROVIDERS) as ProviderId[]).map((p) => (
              <option key={p} value={p}>
                {PROVIDERS[p].label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="apiKey" className="label">
            {cfg.keyLabel}
          </label>
          <input
            id="apiKey"
            type="password"
            value={apiKey}
            onChange={(e) => {
              setApiKey(e.target.value);
              setSaved(false);
            }}
            placeholder={`Paste your ${cfg.label} key`}
            className="input"
            autoComplete="off"
          />
        </div>

        <div>
          <label htmlFor="model" className="label">
            Model
          </label>
          <select
            id="model"
            value={model}
            onChange={(e) => {
              setModel(e.target.value);
              setSaved(false);
            }}
            className="input"
          >
            {cfg.models.map((m, i) => (
              <option key={m} value={m}>
                {m}
                {i === 0 ? " (default)" : ""}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-3">
          <button type="button" onClick={save} className="btn btn-primary">
            Save
          </button>
          <button type="button" onClick={clear} className="btn btn-ghost">
            Clear
          </button>
          {saved && <span className="text-sm text-emerald-400">Saved ✓</span>}
        </div>
      </div>
    </div>
  );
}
