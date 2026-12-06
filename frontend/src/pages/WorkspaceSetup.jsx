
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Circle,
  Command,
  Layers3,
  LoaderCircle,
  Lock,
  Orbit,
  Sparkles,
  Users,
  Workflow,
  Zap,
  Plus,
  LogIn,
} from "lucide-react";

import API from "../services/api";

const floatingCards = [
  {
    title: "Design homepage",
    label: "IN PROGRESS",
    color: "bg-blue-400",
    rotate: -7,
    x: -35,
    y: 5,
  },
  {
    title: "Team meeting",
    label: "UPCOMING",
    color: "bg-violet-400",
    rotate: 5,
    x: 25,
    y: 105,
  },
  {
    title: "Launch project",
    label: "COMPLETED",
    color: "bg-emerald-400",
    rotate: -4,
    x: -15,
    y: 205,
  },
];

function WorkspaceSetup({ onContinue }) {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
  });

  const [inviteCode, setInviteCode] = useState("");
  const [mode, setMode] = useState("create");

  const [workspace, setWorkspace] = useState(null);
  const [checking, setChecking] = useState(true);
  const [creating, setCreating] = useState(false);
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchWorkspace = async () => {
      try {
        const response = await API.get("/workspaces/my-workspace");
        setWorkspace(response.data.workspace);
      } catch (err) {
        if (err.response?.status !== 404) {
          setError(
            err.response?.data?.message ||
              "We couldn't check your workspace. Please try again."
          );
        }
      } finally {
        setChecking(false);
      }
    };

    fetchWorkspace();
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setError("");

    if (!formData.name.trim()) {
      setError("Give your workspace a name before continuing.");
      return;
    }

    setCreating(true);

    try {
      const response = await API.post("/workspaces", {
        name: formData.name.trim(),
        description: formData.description.trim(),
      });

      setWorkspace(response.data.workspace);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Workspace creation failed. Please try again."
      );
    } finally {
      setCreating(false);
    }
  };

  const handleJoin = async (e) => {
    e.preventDefault();
    setError("");

    if (!inviteCode.trim()) {
      setError("Enter the invitation code shared by your workspace owner.");
      return;
    }

    setJoining(true);

    try {
      const response = await API.post("/workspaces/join", {
        inviteCode: inviteCode.trim().toUpperCase(),
      });

      setWorkspace(response.data.workspace);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "We couldn't join this workspace. Check the invitation code and try again."
      );
    } finally {
      setJoining(false);
    }
  };

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#07152f] text-white">
        <div className="text-center">
          <LoaderCircle
            className="animate-spin mx-auto mb-4 text-blue-400"
            size={34}
          />
          <p className="text-blue-100/70 text-sm">
            Preparing your workspace...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#07152f] text-white overflow-hidden relative selection:bg-blue-500/40">
      {/* Background atmosphere */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute w-[500px] h-[500px] rounded-full bg-blue-600/20 blur-[130px] -top-48 -left-40" />
        <div className="absolute w-[450px] h-[450px] rounded-full bg-indigo-600/20 blur-[130px] -bottom-40 right-0" />

        <div
          className="absolute inset-0 opacity-[0.12]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(148,163,184,0.18) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.18) 1px, transparent 1px)",
            backgroundSize: "55px 55px",
            maskImage: "linear-gradient(to bottom, black, transparent 90%)",
          }}
        />
      </div>

      {/* Navigation */}
      <header className="relative z-10 flex items-center justify-between px-6 md:px-12 py-6 border-b border-white/[0.08]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-500/15 border border-blue-300/20 flex items-center justify-center">
            <Workflow size={23} className="text-blue-300" />
          </div>

          <span className="text-xl font-bold tracking-tight">TaskFlow</span>

          <span className="hidden sm:block text-xs text-blue-200/40 border-l border-white/15 pl-3 ml-1">
            WORKSPACE SETUP
          </span>
        </div>

        <div className="flex items-center gap-2 text-xs sm:text-sm text-blue-100/60">
          <Lock size={14} />
          Your space, your rules
        </div>
      </header>

      <main className="relative z-10 max-w-7xl mx-auto px-6 md:px-12 py-12 md:py-16">
        <div className="grid lg:grid-cols-[1fr_0.95fr] gap-16 lg:gap-10 items-center">
          {/* Left content */}
          <motion.section
            initial={{ opacity: 0, x: -25 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7 }}
            className="max-w-xl"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-300/20 bg-blue-400/10 px-4 py-2 text-sm text-blue-200 mb-8">
              <Sparkles size={15} />
              <span>Your team's next chapter starts here</span>
            </div>

            <AnimatePresence mode="wait">
              {workspace ? (
                <motion.div
                  key="existing"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                >
                  <p className="text-blue-300 text-sm font-semibold tracking-[0.2em] mb-4">
                    SPACE ESTABLISHED
                  </p>

                  <h1 className="text-4xl sm:text-5xl font-bold leading-tight tracking-tight mb-5">
                    You're all
                    <span className="block text-transparent bg-clip-text bg-gradient-to-r from-blue-300 via-cyan-200 to-violet-300">
                      set to create.
                    </span>
                  </h1>

                  <p className="text-blue-100/60 text-lg leading-relaxed mb-8">
                    Your workspace is ready. This is where your team's ideas
                    turn into progress.
                  </p>

                  <div className="rounded-2xl border border-emerald-300/20 bg-emerald-400/10 p-5 mb-7">
                    <div className="flex items-center gap-3 mb-2">
                      <CheckCircle2
                        className="text-emerald-300"
                        size={22}
                      />
                      <span className="font-semibold text-emerald-100">
                        Workspace connected successfully
                      </span>
                    </div>

                    <p className="text-white text-xl font-semibold">
                      {workspace.name}
                    </p>

                    {workspace.description && (
                      <p className="text-blue-100/60 text-sm mt-1">
                        {workspace.description}
                      </p>
                    )}

                    {workspace.inviteCode && (
                      <div className="mt-5 pt-4 border-t border-white/10">
                        <p className="text-xs text-blue-100/50 mb-2">
                          WORKSPACE INVITATION CODE
                        </p>
                        <div className="flex items-center justify-between gap-3">
                          <span className="font-mono text-lg tracking-[0.2em] text-cyan-200">
                            {workspace.inviteCode}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              navigator.clipboard.writeText(
                                workspace.inviteCode
                              )
                            }
                            className="text-xs rounded-lg bg-white/10 hover:bg-white/20 px-3 py-2 transition"
                          >
                            Copy code
                          </button>
                        </div>
                        <p className="text-[11px] text-blue-100/40 mt-2">
                          Share this code with people you want to invite.
                        </p>
                      </div>
                    )}
                  </div>

                  <button
                    onClick={onContinue}
                    className="group flex items-center gap-3 rounded-xl bg-blue-600 hover:bg-blue-500 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition-all hover:-translate-y-0.5"
                  >
                    Go to my dashboard
                    <ArrowRight
                      size={18}
                      className="transition-transform group-hover:translate-x-1"
                    />
                  </button>
                </motion.div>
              ) : (
                <motion.div
                  key="welcome"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                >
                  <p className="text-blue-300 text-sm font-semibold tracking-[0.2em] mb-4">
                    YOUR WORKSPACE STARTS HERE
                  </p>

                  <h1 className="text-4xl sm:text-6xl font-bold leading-[1.08] tracking-tight mb-6">
                    Great things
                    <br />
                    need a place
                    <span className="block text-transparent bg-clip-text bg-gradient-to-r from-blue-300 via-cyan-200 to-violet-300">
                      to happen.
                    </span>
                  </h1>

                  <p className="text-blue-100/60 text-lg leading-relaxed max-w-md">
                    Start your own workspace or join a team that's already
                    bringing ideas to life. Your work belongs here.
                  </p>

                  <div className="mt-10 flex flex-wrap gap-5">
                    <div className="flex items-center gap-2 text-sm text-blue-100/70">
                      <Layers3 size={17} className="text-blue-300" />
                      Organised projects
                    </div>
                    <div className="flex items-center gap-2 text-sm text-blue-100/70">
                      <Users size={17} className="text-violet-300" />
                      Connected teams
                    </div>
                    <div className="flex items-center gap-2 text-sm text-blue-100/70">
                      <Zap size={17} className="text-cyan-300" />
                      Clear progress
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.section>

          {/* Animated workspace preview */}
          <motion.section
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.15 }}
            className="relative min-h-[440px] flex items-center justify-center"
          >
            <div className="absolute w-[330px] h-[330px] sm:w-[430px] sm:h-[430px] rounded-full border border-blue-300/10" />
            <div className="absolute w-[260px] h-[260px] sm:w-[350px] sm:h-[350px] rounded-full border border-blue-300/10" />

            <motion.div
              animate={{ rotate: 360 }}
              transition={{
                duration: 55,
                repeat: Infinity,
                ease: "linear",
              }}
              className="absolute w-[390px] h-[390px] sm:w-[490px] sm:h-[490px]"
            >
              <div className="absolute top-5 left-1/2 w-3 h-3 rounded-full bg-cyan-300 shadow-[0_0_20px_5px_rgba(103,232,249,0.5)]" />
              <div className="absolute bottom-12 right-8 w-2 h-2 rounded-full bg-violet-300 shadow-[0_0_15px_4px_rgba(196,181,253,0.5)]" />
            </motion.div>

            <div className="relative w-full max-w-[430px] h-[420px]">
              <motion.div
                animate={{ y: [0, -9, 0] }}
                transition={{
                  duration: 5,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="absolute left-1/2 -translate-x-1/2 top-12 w-[90%] max-w-[390px] rounded-3xl border border-white/15 bg-white/[0.08] backdrop-blur-2xl p-5 shadow-[0_25px_100px_rgba(0,0,0,0.35)]"
              >
                <div className="flex items-center justify-between mb-7">
                  <div className="flex items-center gap-2">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center">
                      <Command size={19} />
                    </div>
                    <div>
                      <p className="text-sm font-semibold">Your workspace</p>
                      <p className="text-[10px] text-blue-100/50">
                        A new beginning
                      </p>
                    </div>
                  </div>
                  <Orbit size={20} className="text-blue-200/60" />
                </div>

                <div className="rounded-2xl bg-[#0b2044]/80 border border-white/10 p-4 mb-4">
                  <p className="text-[10px] tracking-[0.18em] text-blue-200/50 mb-2">
                    LIVE PREVIEW
                  </p>
                  <h3 className="text-xl font-bold break-words">
                    {workspace?.name ||
                      formData.name ||
                      "Your next big idea"}
                  </h3>
                  <p className="text-xs text-blue-100/50 mt-1 line-clamp-2">
                    {workspace?.description ||
                      formData.description ||
                      "A space for plans, people and possibilities."}
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-2 mb-4">
                  {[
                    { icon: Layers3, value: "Projects" },
                    { icon: Users, value: "People" },
                    { icon: Zap, value: "Progress" },
                  ].map((item) => (
                    <div
                      key={item.value}
                      className="rounded-xl bg-white/[0.06] border border-white/[0.07] p-3 text-center"
                    >
                      <item.icon
                        size={17}
                        className="mx-auto text-blue-300 mb-2"
                      />
                      <p className="text-[10px] text-blue-100/60">
                        {item.value}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <div className="flex -space-x-2">
                    {["bg-blue-400", "bg-violet-400", "bg-cyan-400"].map(
                      (color, index) => (
                        <div
                          key={index}
                          className={`w-7 h-7 rounded-full border-2 border-[#12284d] ${color}`}
                        />
                      )
                    )}
                  </div>
                  <p className="text-[10px] text-blue-100/50">
                    Better work, together.
                  </p>
                </div>
              </motion.div>

              {floatingCards.map((card, index) => (
                <motion.div
                  key={card.title}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{
                    opacity: 1,
                    scale: 1,
                    y: [0, -7, 0],
                  }}
                  transition={{
                    opacity: { delay: 0.4 + index * 0.2 },
                    scale: { delay: 0.4 + index * 0.2 },
                    y: {
                      duration: 4 + index,
                      repeat: Infinity,
                      ease: "easeInOut",
                    },
                  }}
                  style={{
                    left: `calc(50% + ${card.x}px)`,
                    top: `${card.y + 15}px`,
                    rotate: card.rotate,
                  }}
                  className="absolute z-20 w-44 sm:w-48 rounded-xl border border-white/15 bg-[#142b50]/95 backdrop-blur-xl p-3 shadow-2xl"
                >
                  <div className="flex items-center gap-2 mb-3">
                    <span className={`w-2 h-2 rounded-full ${card.color}`} />
                    <span className="text-[9px] tracking-wider text-blue-100/50">
                      {card.label}
                    </span>
                  </div>
                  <p className="text-xs font-semibold">{card.title}</p>
                  <div className="mt-3 flex items-center justify-between">
                    <div className="flex -space-x-1">
                      <div className="w-5 h-5 rounded-full bg-blue-400 border border-[#142b50]" />
                      <div className="w-5 h-5 rounded-full bg-violet-400 border border-[#142b50]" />
                    </div>
                    {index === 2 ? (
                      <Check size={14} className="text-emerald-300" />
                    ) : (
                      <Circle size={13} className="text-blue-200/50" />
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.section>
        </div>

        {/* Create / Join workspace */}
        <AnimatePresence>
          {!workspace && (
            <motion.section
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.3 }}
              className="relative z-20 mt-16 w-full max-w-3xl mx-auto"
            >
              <div className="rounded-3xl border border-white/10 bg-white/[0.06] backdrop-blur-xl p-6 sm:p-8 shadow-2xl">
                <div className="flex items-center justify-between mb-7">
                  <div>
                    <p className="text-xs tracking-[0.18em] text-blue-300 font-semibold mb-2">
                      STEP 01 / 03
                    </p>
                    <h2 className="text-xl font-bold">
                      How would you like to get started?
                    </h2>
                  </div>

                  <div className="hidden sm:flex gap-1.5">
                    <span className="w-7 h-1.5 rounded-full bg-blue-400" />
                    <span className="w-7 h-1.5 rounded-full bg-white/15" />
                    <span className="w-7 h-1.5 rounded-full bg-white/15" />
                  </div>
                </div>

                {/* Mode selection */}
                <div className="grid sm:grid-cols-2 gap-3 mb-7">
                  <button
                    type="button"
                    onClick={() => {
                      setMode("create");
                      setError("");
                    }}
                    className={`text-left rounded-2xl border p-4 transition-all ${
                      mode === "create"
                        ? "border-blue-400 bg-blue-500/15 shadow-lg shadow-blue-500/10"
                        : "border-white/10 bg-[#091a36]/50 hover:border-white/25"
                    }`}
                  >
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-10 h-10 rounded-xl bg-blue-400/15 flex items-center justify-center">
                        <Plus size={21} className="text-blue-300" />
                      </div>
                      <span className="font-semibold">Create a workspace</span>
                    </div>
                    <p className="text-xs text-blue-100/50 leading-relaxed">
                      Start a new space and invite your team.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setMode("join");
                      setError("");
                    }}
                    className={`text-left rounded-2xl border p-4 transition-all ${
                      mode === "join"
                        ? "border-violet-400 bg-violet-500/15 shadow-lg shadow-violet-500/10"
                        : "border-white/10 bg-[#091a36]/50 hover:border-white/25"
                    }`}
                  >
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-10 h-10 rounded-xl bg-violet-400/15 flex items-center justify-center">
                        <LogIn size={21} className="text-violet-300" />
                      </div>
                      <span className="font-semibold">Join a workspace</span>
                    </div>
                    <p className="text-xs text-blue-100/50 leading-relaxed">
                      Already have an invitation code? Join your team.
                    </p>
                  </button>
                </div>

                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-5 rounded-xl border border-red-300/20 bg-red-400/10 px-4 py-3 text-sm text-red-200"
                  >
                    {error}
                  </motion.div>
                )}

                <AnimatePresence mode="wait">
                  {mode === "create" ? (
                    <motion.form
                      key="create-form"
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 10 }}
                      onSubmit={handleCreate}
                      className="space-y-5"
                    >
                      <div>
                        <label className="block text-sm font-medium text-blue-100/80 mb-2">
                          What should we call your workspace?
                        </label>

                        <input
                          type="text"
                          name="name"
                          value={formData.name}
                          onChange={handleChange}
                          placeholder="e.g. Creative Studio, Team Alpha..."
                          maxLength={100}
                          required
                          className="w-full rounded-xl border border-white/10 bg-[#091a36]/80 px-4 py-4 text-white placeholder:text-blue-100/30 outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-400/10"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-blue-100/80 mb-2">
                          What's this space for?
                          <span className="text-blue-100/35 ml-2 font-normal">
                            Optional
                          </span>
                        </label>

                        <textarea
                          name="description"
                          value={formData.description}
                          onChange={handleChange}
                          placeholder="A short description of what your team will work on..."
                          rows={3}
                          maxLength={500}
                          className="w-full resize-none rounded-xl border border-white/10 bg-[#091a36]/80 px-4 py-4 text-white placeholder:text-blue-100/30 outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-400/10"
                        />

                        <p className="text-right text-[11px] text-blue-100/35 mt-1">
                          {formData.description.length}/500
                        </p>
                      </div>

                      <button
                        type="submit"
                        disabled={creating || !formData.name.trim()}
                        className="group w-full flex items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-400 hover:to-indigo-400 disabled:opacity-50 disabled:cursor-not-allowed px-5 py-4 font-semibold text-white shadow-lg shadow-blue-600/20 transition-all hover:-translate-y-0.5"
                      >
                        {creating ? (
                          <>
                            <LoaderCircle size={19} className="animate-spin" />
                            Creating your space...
                          </>
                        ) : (
                          <>
                            Create my workspace
                            <ArrowRight
                              size={19}
                              className="transition-transform group-hover:translate-x-1"
                            />
                          </>
                        )}
                      </button>
                    </motion.form>
                  ) : (
                    <motion.form
                      key="join-form"
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -10 }}
                      onSubmit={handleJoin}
                      className="space-y-5"
                    >
                      <div>
                        <label className="block text-sm font-medium text-blue-100/80 mb-2">
                          Enter your workspace invitation code
                        </label>

                        <input
                          type="text"
                          value={inviteCode}
                          onChange={(e) =>
                            setInviteCode(e.target.value.toUpperCase())
                          }
                          placeholder="e.g. A1B2C3D4"
                          maxLength={30}
                          required
                          className="w-full rounded-xl border border-white/10 bg-[#091a36]/80 px-4 py-4 text-white font-mono tracking-[0.2em] placeholder:text-blue-100/30 placeholder:tracking-normal placeholder:font-sans outline-none transition focus:border-violet-400 focus:ring-4 focus:ring-violet-400/10"
                        />
                      </div>

                      <div className="rounded-xl border border-violet-300/15 bg-violet-400/10 p-4">
                        <p className="text-sm text-violet-100/80">
                          <Users size={16} className="inline mr-2" />
                          Ask your workspace owner to share their invitation
                          code with you.
                        </p>
                      </div>

                      <button
                        type="submit"
                        disabled={joining || !inviteCode.trim()}
                        className="group w-full flex items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-violet-500 to-blue-500 hover:from-violet-400 hover:to-blue-400 disabled:opacity-50 disabled:cursor-not-allowed px-5 py-4 font-semibold text-white shadow-lg shadow-violet-600/20 transition-all hover:-translate-y-0.5"
                      >
                        {joining ? (
                          <>
                            <LoaderCircle size={19} className="animate-spin" />
                            Joining workspace...
                          </>
                        ) : (
                          <>
                            Join my team
                            <ArrowRight
                              size={19}
                              className="transition-transform group-hover:translate-x-1"
                            />
                          </>
                        )}
                      </button>
                    </motion.form>
                  )}
                </AnimatePresence>

                <p className="text-center text-xs text-blue-100/35 mt-5">
                  You can customise your workspace as your team grows.
                </p>
              </div>
            </motion.section>
          )}
        </AnimatePresence>

        <footer className="relative z-10 mt-16 pt-6 border-t border-white/[0.08] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-blue-100/35">
          <p>TaskFlow · Plan projects. Organise work. Track progress.</p>
          <p>One space. Many possibilities.</p>
        </footer>
      </main>
    </div>
  );
}

export default WorkspaceSetup;
