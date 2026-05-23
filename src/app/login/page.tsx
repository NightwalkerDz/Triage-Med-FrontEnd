"use client";

import axios from "axios";
import { useState } from "react";
import { clearAuth } from "@/lib/auth-storage";
import { useAuth } from "@/providers/AuthProvider";

export default function LoginPage() {
  const { login } = useAuth();
  const [identifiant, setIdentifiant] = useState("admin");
  const [password, setPassword] = useState("admin");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    clearAuth();
    try {
      await login(identifiant.trim(), password);
    } catch (err) {
      if (axios.isAxiosError(err)) {
        if (!err.response) {
          setError(
            "Impossible de joindre l'API Laravel. Démarrez le backend : cd backend puis php artisan serve"
          );
        } else if (err.response.status === 422) {
          setError("Identifiant ou mot de passe incorrect.");
        } else {
          setError(
            (err.response.data as { message?: string })?.message ??
              `Erreur serveur (${err.response.status}).`
          );
        }
      } else {
        setError("Erreur de connexion inattendue.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-1 items-center justify-center bg-gradient-to-br from-slate-50 to-medical-50 px-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-lg">
        <div className="mb-8 text-center">
          <span className="inline-flex h-14 w-14 items-center justify-center rounded-xl bg-medical-600 text-xl font-bold text-white">
            TM
          </span>
          <h1 className="mt-4 text-2xl font-bold text-slate-900">Triage-Med</h1>
          <p className="mt-1 text-sm text-slate-500">
            Connexion personnel soignant
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block">
            <span className="text-sm font-medium text-slate-700">
              Identifiant
            </span>
            <input
              type="text"
              required
              autoComplete="username"
              className="input-field mt-1"
              value={identifiant}
              onChange={(e) => setIdentifiant(e.target.value)}
            />
          </label>
          <label className="block">
            <span className="text-sm font-medium text-slate-700">
              Mot de passe
            </span>
            <input
              type="password"
              required
              autoComplete="current-password"
              className="input-field mt-1"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>

          {error && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          )}

          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? "Connexion…" : "Se connecter"}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-slate-400">
          Compte admin : admin / admin
        </p>
      </div>
    </div>
  );
}
