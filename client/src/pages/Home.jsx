import React, { useEffect, useState } from 'react';
import { Calendar, Server, ShieldCheck, Zap, ArrowRight, CheckCircle2, RefreshCw } from 'lucide-react';

export default function Home() {
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const checkHealth = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/health');
      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
      const data = await res.json();
      setHealth(data);
    } catch (err) {
      console.error('Health check failed:', err);
      setError(err.message || 'Failed to connect to backend server');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkHealth();
  }, []);

  return (
    <div className="flex-1 flex flex-col justify-center items-center px-6 py-12 relative overflow-hidden bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(120,119,198,0.25),rgba(255,255,255,0))]">
      {/* Glow Effects */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-indigo-600/20 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-80 h-80 bg-violet-600/15 blur-[100px] rounded-full pointer-events-none" />

      <div className="max-w-3xl w-full text-center space-y-8 relative z-10">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-sm font-medium">
          <Calendar className="w-4 h-4" />
          <span>EventSphere Scaffold Ready</span>
        </div>

        {/* Title & Description */}
        <div className="space-y-4">
          <h1 className="text-5xl sm:text-6xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-200 to-indigo-300 bg-clip-text text-transparent">
            EventSphere Portal
          </h1>
          <p className="text-lg sm:text-xl text-slate-400 max-w-2xl mx-auto leading-relaxed">
            Full-stack Event Management Portal scaffold initialized with Vite + React, Tailwind CSS, Express backend, and Supabase integration.
          </p>
        </div>

        {/* Health Check Status Card */}
        <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 backdrop-blur-xl shadow-2xl space-y-4 max-w-lg mx-auto text-left">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-indigo-600/20 text-indigo-400">
                <Server className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-semibold text-white">Backend Health Check</h3>
                <p className="text-xs text-slate-400">Proxy: GET /api/health</p>
              </div>
            </div>
            <button
              onClick={checkHealth}
              disabled={loading}
              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors disabled:opacity-50"
              title="Refresh Health Check"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>

          <div className="pt-2 border-t border-slate-800/80">
            {loading ? (
              <div className="flex items-center gap-2 text-slate-400 text-sm py-2">
                <RefreshCw className="w-4 h-4 animate-spin text-indigo-400" />
                <span>Checking backend connection...</span>
              </div>
            ) : error ? (
              <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm">
                ⚠️ {error}
              </div>
            ) : (
              <div className="flex items-center justify-between p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span className="font-medium">Status: {health?.status}</span>
                </div>
                <span className="text-xs text-emerald-500/70 font-mono">
                  {health?.timestamp ? new Date(health.timestamp).toLocaleTimeString() : ''}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Feature Pill Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 text-left">
          <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800/60 flex items-start gap-3">
            <Zap className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-semibold text-slate-200">Vite + React</h4>
              <p className="text-xs text-slate-400 mt-0.5">Fast HMR client with React Router</p>
            </div>
          </div>
          <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800/60 flex items-start gap-3">
            <Server className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-semibold text-slate-200">Express API</h4>
              <p className="text-xs text-slate-400 mt-0.5">Node.js server on port 5000</p>
            </div>
          </div>
          <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800/60 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-semibold text-slate-200">Supabase DB</h4>
              <p className="text-xs text-slate-400 mt-0.5">Configured client ready to use</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
