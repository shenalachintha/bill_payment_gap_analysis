import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, Lock, User, ArrowRight, Zap } from 'lucide-react';

const LoginPage = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleQuickFill = () => {
    setUsername('admin');
    setPassword('admin123');
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!username.trim() || !password.trim()) {
      setError('Please enter both username and password.');
      return;
    }

    setIsSubmitting(true);
    const result = await login(username, password);
    setIsSubmitting(false);

    if (result.success) {
      navigate('/dashboard');
    } else {
      setError(result.message || 'Invalid username or password.');
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-950 p-4 font-sans text-slate-900">
      {/* Background Radial Lights & Mesh Gradients */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,_rgba(37,99,235,0.22),_transparent_40%),radial-gradient(circle_at_80%_80%,_rgba(6,182,212,0.18),_transparent_40%),radial-gradient(circle_at_50%_50%,_rgba(139,92,246,0.12),_transparent_50%)]" />
      <div className="absolute left-10 top-16 h-72 w-72 rounded-full bg-blue-500/10 blur-[120px]" />
      <div className="absolute bottom-16 right-10 h-80 w-80 rounded-full bg-cyan-400/10 blur-[140px]" />

      <div className="relative w-full max-w-md rounded-[2.5rem] border border-white/10 bg-slate-900/90 p-8 sm:p-10 shadow-[0_32px_100px_rgba(0,0,0,0.6)] backdrop-blur-2xl text-white">
        {/* Header Logo */}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-tr from-blue-600 via-cyan-500 to-teal-400 text-2xl font-black tracking-widest text-white shadow-xl shadow-blue-500/30 ring-4 ring-white/10">
            LECO
          </div>
          <div className="inline-flex items-center gap-2 rounded-full bg-blue-500/15 px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.24em] text-cyan-300 ring-1 ring-cyan-400/30">
            <Zap size={12} />
            Payment Gap Analytics
          </div>
          <h2 className="mt-3 text-2xl font-black tracking-tight text-white sm:text-3xl">Portal Sign In</h2>
          <p className="mt-1.5 text-xs text-slate-400">Enterprise Utility Billing & Intelligence System</p>
        </div>

        {error && (
          <div className="mb-6 flex items-center gap-3 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-3.5 text-xs font-semibold text-rose-300">
            <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-rose-500/20 text-rose-400">!</div>
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">Username</label>
            <div className="relative">
              <User size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter username (e.g. admin)"
                className="w-full rounded-2xl border border-white/10 bg-white/5 py-3.5 pl-11 pr-4 text-sm text-white placeholder:text-slate-500 outline-none transition duration-200 focus:border-cyan-400 focus:bg-white/10 focus:ring-2 focus:ring-cyan-400/30"
                disabled={isSubmitting}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">Password</label>
            <div className="relative">
              <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password (e.g. admin123)"
                className="w-full rounded-2xl border border-white/10 bg-white/5 py-3.5 pl-11 pr-4 text-sm text-white placeholder:text-slate-500 outline-none transition duration-200 focus:border-cyan-400 focus:bg-white/10 focus:ring-2 focus:ring-cyan-400/30"
                disabled={isSubmitting}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="group mt-2 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 via-cyan-500 to-teal-400 py-4 text-sm font-bold text-white shadow-xl shadow-blue-500/25 transition-all duration-200 hover:brightness-110 hover:shadow-cyan-500/40 disabled:opacity-50"
          >
            {isSubmitting ? (
              <>
                <div className="h-4 w-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                <span>Authenticating...</span>
              </>
            ) : (
              <>
                <span>Sign In to Dashboard</span>
                <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
              </>
            )}
          </button>
        </form>

        {/* Demo Credentials Auto Fill */}
        <div className="mt-8 border-t border-white/10 pt-5 text-center">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="flex items-center gap-1.5 text-slate-400">
              <ShieldCheck size={14} className="text-emerald-400" />
              Demo Account
            </span>
            <button
              type="button"
              onClick={handleQuickFill}
              className="font-mono text-[11px] font-bold uppercase tracking-wider text-cyan-400 hover:text-cyan-300 bg-cyan-400/10 px-2.5 py-1 rounded-lg border border-cyan-400/30 transition"
            >
              Fill Credentials
            </button>
          </div>
          <p className="mt-2 text-[11px] font-mono text-slate-400">
            Username: <span className="text-white font-bold">admin</span> | Password: <span className="text-white font-bold">admin123</span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
