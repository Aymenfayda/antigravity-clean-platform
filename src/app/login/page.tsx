'use client';

import { useFormState, useFormStatus } from 'react-dom';
import { loginAction } from './actions';
import { Zap, Lock, User, AlertCircle } from 'lucide-react';

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="w-full py-2.5 bg-brand-600 hover:bg-brand-700 text-white font-semibold
                 rounded-lg transition-colors text-sm flex items-center justify-center gap-2
                 disabled:opacity-60 disabled:cursor-not-allowed mt-2"
    >
      {pending ? (
        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
      ) : (
        <Lock className="w-4 h-4" />
      )}
      {pending ? 'Connexion…' : 'Se connecter'}
    </button>
  );
}

export default function LoginPage() {
  const [state, formAction] = useFormState(loginAction, null);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-brand-950 to-gray-900 flex items-center justify-center p-4">
      {/* Background pattern */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-brand-600/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl" />
      </div>

      <div className="relative w-full max-w-sm">
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-14 h-14 bg-brand-600 rounded-2xl flex items-center justify-center mb-4 shadow-lg shadow-brand-600/30">
            <Zap className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Fast Cleaner</h1>
          <p className="text-gray-400 text-sm mt-1">Plateforme de nettoyage produits</p>
        </div>

        {/* Card */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8 shadow-2xl">
          <h2 className="text-lg font-semibold text-white mb-1">Connexion</h2>
          <p className="text-sm text-gray-400 mb-6">Accès réservé à l'équipe</p>

          <form action={formAction} className="space-y-4">
            {/* Team ID */}
            <div>
              <label className="block text-xs font-medium text-gray-300 mb-1.5">
                Identifiant équipe
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <input
                  type="text"
                  name="team_id"
                  placeholder="TEAM KATA"
                  required
                  autoComplete="username"
                  className="w-full pl-9 pr-3 py-2.5 bg-white/5 border border-white/10 rounded-lg text-white
                             placeholder-gray-600 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500
                             focus:border-transparent transition-all"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-medium text-gray-300 mb-1.5">
                Mot de passe
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <input
                  type="password"
                  name="password"
                  placeholder="••••••••"
                  required
                  autoComplete="current-password"
                  className="w-full pl-9 pr-3 py-2.5 bg-white/5 border border-white/10 rounded-lg text-white
                             placeholder-gray-600 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500
                             focus:border-transparent transition-all"
                />
              </div>
            </div>

            {/* Error */}
            {state?.error && (
              <div className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
                <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
                <p className="text-sm text-red-400">{state.error}</p>
              </div>
            )}

            <SubmitButton />
          </form>
        </div>

        <p className="text-center text-xs text-gray-600 mt-6">
          © 2026 Aymen — Fast Cleaner
        </p>
      </div>
    </div>
  );
}
