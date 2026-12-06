import Dashboard from "./pages/Dashboard";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  Sparkles,
  Workflow,
} from "lucide-react";

import API from "./services/api";
import { useAuth } from "./context/AuthContext";
import WorkspaceSetup from "./pages/WorkspaceSetup";

function App() {
  const {
    login,
    user,
    logout,
    loading: authLoading,
  } = useAuth();

  const [showDashboard, setShowDashboard] = useState(false);
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const endpoint = isLogin
        ? "/auth/login"
        : "/auth/register";

      const response = await API.post(endpoint, formData);

      const { token, user } = response.data;

      login(token, user);

      setFormData({
        name: "",
        email: "",
        password: "",
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const switchMode = () => {
    setIsLogin(!isLogin);
    setError("");
    setFormData({
      name: "",
      email: "",
      password: "",
    });
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="text-center">
          <Workflow
            size={40}
            className="mx-auto text-blue-600 mb-3 animate-pulse"
          />
          <p className="text-slate-500">Loading TaskFlow...</p>
        </div>
      </div>
    );
  }

  // Logged-in users enter workspace onboarding.
 if (user) {
  return showDashboard ? (
    <Dashboard />
  ) : (
    <WorkspaceSetup onContinue={() => setShowDashboard(true)} />
  );
}

  // Login and registration screen.
  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-4 md:p-8">
      <div className="w-full max-w-6xl min-h-[650px] grid md:grid-cols-2 rounded-3xl overflow-hidden shadow-2xl border border-slate-100">

        {/* Branding panel */}
        <div className="relative hidden md:flex flex-col justify-between bg-[#102a56] p-12 text-white overflow-hidden">

          <div className="absolute -top-24 -right-20 w-80 h-80 rounded-full bg-blue-500/20 blur-3xl" />
          <div className="absolute -bottom-24 -left-20 w-80 h-80 rounded-full bg-indigo-500/20 blur-3xl" />

          <div className="relative z-10 flex items-center gap-3">
            <div className="bg-white/10 p-3 rounded-xl">
              <Workflow size={27} />
            </div>
            <span className="text-2xl font-bold tracking-tight">
              TaskFlow
            </span>
          </div>

          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 bg-white/10 border border-white/10 rounded-full px-4 py-2 text-sm mb-7">
              <Sparkles size={15} className="text-blue-300" />
              Your work, organised.
            </div>

            <h1 className="text-4xl lg:text-5xl font-bold leading-tight mb-6">
              Great work starts
              <br />
              with a clear plan.
            </h1>

            <p className="text-blue-100/80 text-lg leading-relaxed max-w-md">
              Bring your team, projects and everyday tasks
              together in one organised workspace.
            </p>

            <div className="mt-10 space-y-4">
              {[
                "Keep every project organised",
                "Collaborate with your team",
                "Track progress with clarity",
              ].map((item) => (
                <div key={item} className="flex items-center gap-3">
                  <CheckCircle2 size={19} className="text-blue-300" />
                  <span className="text-blue-50">{item}</span>
                </div>
              ))}
            </div>
          </div>

          <p className="relative z-10 text-sm text-blue-200/60">
            Plan projects. Organise work. Track progress.
          </p>
        </div>

        {/* Authentication form */}
        <div className="flex items-center justify-center p-7 sm:p-12 lg:p-16">
          <div className="w-full max-w-md">

            <div className="md:hidden flex items-center gap-2 mb-10 text-[#102a56]">
              <Workflow size={28} />
              <span className="text-2xl font-bold">TaskFlow</span>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={isLogin ? "login" : "register"}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
              >
                <p className="text-blue-600 font-semibold text-sm mb-3">
                  {isLogin ? "WELCOME BACK" : "GET STARTED"}
                </p>

                <h2 className="text-3xl font-bold text-slate-900 mb-3">
                  {isLogin
                    ? "Sign in to TaskFlow"
                    : "Create your account"}
                </h2>

                <p className="text-slate-500 mb-8">
                  {isLogin
                    ? "Enter your details to access your workspace."
                    : "Start organising your projects and team."}
                </p>

                {error && (
                  <div className="mb-5 p-3 rounded-xl bg-red-50 border border-red-100 text-red-700 text-sm">
                    {error}
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">

                  {!isLogin && (
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Full name
                      </label>
                      <input
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="Enter your full name"
                        required
                        className="w-full rounded-xl border border-slate-200 px-4 py-3.5 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Email address
                    </label>
                    <div className="relative">
                      <Mail
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                        size={19}
                      />
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="you@example.com"
                        required
                        className="w-full rounded-xl border border-slate-200 pl-12 pr-4 py-3.5 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Password
                    </label>
                    <div className="relative">
                      <LockKeyhole
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                        size={19}
                      />
                      <input
                        type={showPassword ? "text" : "password"}
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        placeholder="Enter your password"
                        required
                        minLength={6}
                        className="w-full rounded-xl border border-slate-200 pl-12 pr-12 py-3.5 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                      >
                        {showPassword ? (
                          <EyeOff size={19} />
                        ) : (
                          <Eye size={19} />
                        )}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold py-4 rounded-xl shadow-lg shadow-blue-600/20 transition-all hover:-translate-y-0.5"
                  >
                    {loading
                      ? "Please wait..."
                      : isLogin
                        ? "Sign in"
                        : "Create account"}

                    {!loading && <ArrowRight size={19} />}
                  </button>
                </form>

                <div className="mt-8 text-center text-sm text-slate-500">
                  {isLogin
                    ? "Don't have an account?"
                    : "Already have an account?"}
                  {" "}
                  <button
                    onClick={switchMode}
                    className="font-semibold text-blue-600 hover:text-blue-800"
                  >
                    {isLogin ? "Create account" : "Sign in"}
                  </button>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
