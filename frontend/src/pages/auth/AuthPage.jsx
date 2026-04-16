import { motion } from 'framer-motion';
import { GraduationCap, ShieldCheck, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import Button from '../../components/common/Button.jsx';
import { useAuth } from '../../hooks/useAuth.jsx';
import { getDefaultRoute } from '../../utils/navigation.js';

const initialRegister = {
  name: '',
  email: '',
  password: '',
  role: 'student',
  interests: ''
};

const initialLogin = {
  email: '',
  password: ''
};

function getErrorMessage(error, fallback) {
  const responseData = error?.response?.data;

  if (typeof responseData === 'string' && responseData.trim()) {
    return responseData;
  }

  if (responseData?.message) {
    return responseData.message;
  }

  return fallback;
}

export default function AuthPage() {
  const [mode, setMode] = useState('login');
  const [loginForm, setLoginForm] = useState(initialLogin);
  const [registerForm, setRegisterForm] = useState(initialRegister);
  const { busy, login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  async function handleLogin(event) {
    event.preventDefault();

    try {
      const user = await login(loginForm);
      navigate(location.state?.from?.pathname || getDefaultRoute(user.role), { replace: true });
    } catch (error) {
      toast.error(getErrorMessage(error, 'Unable to log in right now.'));
    }
  }

  async function handleRegister(event) {
    event.preventDefault();

    try {
      const user = await register({
        ...registerForm,
        interests: registerForm.interests
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean)
      });
      navigate(getDefaultRoute(user.role), { replace: true });
    } catch (error) {
      toast.error(getErrorMessage(error, 'Unable to create your account right now.'));
    }
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_0.95fr]">
      <div className="flex items-center px-6 py-12 sm:px-10 lg:px-16">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} className="max-w-2xl">
          <div className="inline-flex rounded-full border border-emerald-100/20 bg-emerald-100/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.26em] text-emerald-100">
            Production-Ready LMS
          </div>
          <h1 className="mt-6 font-display text-5xl leading-tight text-white sm:text-6xl">
            Enroll, teach, and monitor progress from a single luminous workspace.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-slate-300">
            Course enrollment and progress tracking with real-time notifications, personalized recommendations,
            gamified engagement, and analytics for instructors and administrators.
          </p>

          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            {[
              {
                icon: Sparkles,
                title: 'Adaptive Discovery',
                text: 'Personalized course suggestions react to learner behavior.'
              },
              {
                icon: GraduationCap,
                title: 'Progress Intelligence',
                text: 'Live completion updates, assessments, and certificates.'
              },
              {
                icon: ShieldCheck,
                title: 'Role-Aware Control',
                text: 'Students, instructors, and admins get tailored power.'
              }
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="glass-panel rounded-[28px] p-5">
                  <div className="inline-flex rounded-2xl border border-white/10 bg-white/5 p-3 text-amber-200">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-display text-xl text-white">{item.title}</h3>
                  <p className="mt-2 text-sm text-slate-300">{item.text}</p>
                </div>
              );
            })}
          </div>
        </motion.div>
      </div>

      <div className="flex items-center justify-center px-6 py-12 sm:px-10 lg:px-14">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
          className="glass-panel w-full max-w-xl rounded-[36px] p-6 sm:p-8"
        >
          <div className="flex rounded-2xl border border-white/10 bg-white/5 p-1">
            {['login', 'register'].map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setMode(tab)}
                className={`flex-1 rounded-2xl px-4 py-3 text-sm font-semibold capitalize transition ${
                  mode === tab ? 'bg-white text-slate-900' : 'text-slate-300'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {mode === 'login' ? (
            <form className="mt-8 space-y-4" onSubmit={handleLogin}>
              <div>
                <label className="mb-2 block text-sm text-slate-300">Email</label>
                <input
                  className="input-shell"
                  type="email"
                  value={loginForm.email}
                  onChange={(event) => setLoginForm((state) => ({ ...state, email: event.target.value }))}
                  required
                />
              </div>
              <div>
                <label className="mb-2 block text-sm text-slate-300">Password</label>
                <input
                  className="input-shell"
                  type="password"
                  value={loginForm.password}
                  onChange={(event) => setLoginForm((state) => ({ ...state, password: event.target.value }))}
                  required
                />
              </div>
              <Button type="submit" className="mt-4 w-full" disabled={busy}>
                {busy ? 'Signing you in...' : 'Enter workspace'}
              </Button>
            </form>
          ) : (
            <form className="mt-8 grid gap-4 sm:grid-cols-2" onSubmit={handleRegister}>
              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm text-slate-300">Full name</label>
                <input
                  className="input-shell"
                  value={registerForm.name}
                  onChange={(event) => setRegisterForm((state) => ({ ...state, name: event.target.value }))}
                  required
                />
              </div>
              <div>
                <label className="mb-2 block text-sm text-slate-300">Email</label>
                <input
                  className="input-shell"
                  type="email"
                  value={registerForm.email}
                  onChange={(event) => setRegisterForm((state) => ({ ...state, email: event.target.value }))}
                  required
                />
              </div>
              <div>
                <label className="mb-2 block text-sm text-slate-300">Role</label>
                <select
                  className="input-shell"
                  value={registerForm.role}
                  onChange={(event) => setRegisterForm((state) => ({ ...state, role: event.target.value }))}
                >
                  <option value="student">Student</option>
                  <option value="instructor">Instructor</option>
                </select>
              </div>
              <div>
                <label className="mb-2 block text-sm text-slate-300">Password</label>
                <input
                  className="input-shell"
                  type="password"
                  value={registerForm.password}
                  onChange={(event) => setRegisterForm((state) => ({ ...state, password: event.target.value }))}
                  required
                />
              </div>
              <div>
                <label className="mb-2 block text-sm text-slate-300">Interests</label>
                <input
                  className="input-shell"
                  placeholder="React, Data Science, UI Design"
                  value={registerForm.interests}
                  onChange={(event) =>
                    setRegisterForm((state) => ({ ...state, interests: event.target.value }))
                  }
                />
              </div>
              <div className="sm:col-span-2">
                <Button type="submit" className="w-full" disabled={busy}>
                  {busy ? 'Creating account...' : 'Create account'}
                </Button>
              </div>
            </form>
          )}
        </motion.div>
      </div>
    </div>
  );
}
