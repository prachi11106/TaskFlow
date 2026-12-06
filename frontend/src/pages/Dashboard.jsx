import SettingsPage from "./Settings";
import Team from "./Team";
import { useEffect, useState } from "react";
import Projects from "./Projects";
import { motion } from "framer-motion";
import Tasks from "./Tasks";
import Calendar from "./Calendar";
import NotificationPanel from "../components/NotificationPanel";
import Help from "./Help";

import {
  Activity,
  ArrowRight,
  Bell,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  CircleHelp,
  Clock3,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  MoreHorizontal,
  Plus,
  Search,
  Settings,
  Sparkles,
  Users,
  Workflow,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import API from "../services/api";

function Dashboard() {
  const { user, logout } = useAuth();

  const [activeNav, setActiveNav] = useState("Overview");

  const [showNotifications, setShowNotifications] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  // Profile dropdown state
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const [summary, setSummary] = useState({
    totalProjects: 0,
    planning: 0,
    inProgress: 0,
    completed: 0,
    onHold: 0,
  });

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError("");

      const [statsResponse, projectsResponse] = await Promise.all([
        API.get("/projects/stats"),
        API.get("/projects"),
      ]);

      setSummary(statsResponse.data.summary);
      setProjects(projectsResponse.data.projects || []);
    } catch (err) {
      console.error("Dashboard data error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load dashboard data. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const goToOverview = () => {
    setActiveNav("Overview");
    fetchDashboardData();
  };

  if (activeNav === "Projects") {
    return <Projects onBack={goToOverview} />;
  }

  if (activeNav === "Team") {
    return <Team onBack={goToOverview} />;
  }

  if (activeNav === "My Tasks") {
    return <Tasks onBack={goToOverview} />;
  }

  if (activeNav === "Calendar") {
    return <Calendar onBack={goToOverview} />;
  }

  if (activeNav === "Settings") {
    return <SettingsPage onBack={goToOverview} />;
  }

  if (activeNav === "Help") {
    return <Help onBack={goToOverview} />;
  }

  const navigation = [
    { name: "Overview", icon: LayoutDashboard },
    { name: "Projects", icon: FolderKanban },
    { name: "My Tasks", icon: CheckCircle2 },
    { name: "Team", icon: Users },
    { name: "Calendar", icon: CalendarDays },
  ];

  const stats = [
    {
      label: "Total projects",
      value: summary.totalProjects,
      change: "In your workspace",
      icon: FolderKanban,
      color: "blue",
    },
    {
      label: "In progress",
      value: summary.inProgress,
      change: "Currently active",
      icon: Activity,
      color: "violet",
    },
    {
      label: "Completed",
      value: summary.completed,
      change: "Successfully finished",
      icon: CheckCircle2,
      color: "emerald",
    },
    {
      label: "Planning",
      value: summary.planning,
      change: "Ready to get started",
      icon: Clock3,
      color: "orange",
    },
  ];

  const colorStyles = {
    blue: "bg-blue-50 text-blue-600",
    emerald: "bg-emerald-50 text-emerald-600",
    violet: "bg-violet-50 text-violet-600",
    orange: "bg-orange-50 text-orange-600",
  };

  const getStatusStyle = (status) => {
    const styles = {
      planning: "bg-amber-50 text-amber-700",
      "in-progress": "bg-blue-50 text-blue-700",
      completed: "bg-emerald-50 text-emerald-700",
      "on-hold": "bg-slate-100 text-slate-600",
    };

    return styles[status] || "bg-slate-100 text-slate-600";
  };

  const formatStatus = (status) => {
    if (!status) return "Planning";

    return status
      .split("-")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  const formatDate = (date) => {
    if (!date) return "No deadline set";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const getProgressColor = (status) => {
    if (status === "completed") return "bg-emerald-500";
    if (status === "on-hold") return "bg-slate-400";
    if (status === "planning") return "bg-amber-500";
    return "bg-blue-500";
  };

  const getInitials = (name) => {
    if (!name) return "U";

    return name
      .split(" ")
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
  };

  const formatRole = (role) => {
    if (!role) return "Member";

    return role
      .replaceAll("_", " ")
      .replace(/\b\w/g, (letter) => letter.toUpperCase());
  };

  const handleLogout = () => {
    setShowProfileMenu(false);
    logout();
  };

  return (
    <div className="min-h-screen bg-[#f5f7fb] text-slate-800 flex">

      {/* Sidebar */}
      <aside className="hidden lg:flex w-[250px] shrink-0 bg-[#102a56] text-white flex-col min-h-screen px-5 py-7">

        <div className="flex items-center gap-3 px-2 mb-12">
          <div className="w-10 h-10 rounded-xl bg-blue-500 flex items-center justify-center shadow-lg shadow-blue-900/30">
            <Workflow size={23} />
          </div>

          <div>
            <h1 className="text-xl font-bold tracking-tight">TaskFlow</h1>
            <p className="text-[10px] text-blue-200/60 tracking-widest">
              WORKSPACE
            </p>
          </div>
        </div>

        <p className="text-[10px] uppercase tracking-[0.2em] text-blue-200/40 font-semibold px-3 mb-4">
          Workspace
        </p>

        <nav className="space-y-1">
          {navigation.map((item) => {
            const Icon = item.icon;
            const active = activeNav === item.name;

            return (
              <button
                key={item.name}
                onClick={() => setActiveNav(item.name)}
                className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm transition ${
                  active
                    ? "bg-blue-500 text-white shadow-lg shadow-blue-950/20"
                    : "text-blue-100/65 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon size={19} />
                {item.name}
              </button>
            );
          })}
        </nav>

        <div className="mt-10">
          <p className="text-[10px] uppercase tracking-[0.2em] text-blue-200/40 font-semibold px-3 mb-4">
            Preferences
          </p>

          <button
            onClick={() => setActiveNav("Settings")}
            className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm text-blue-100/65 hover:bg-white/10 hover:text-white transition"
          >
            <Settings size={19} />
            Settings
          </button>

          <button
            onClick={() => setActiveNav("Help")}
            className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm text-blue-100/65 hover:bg-white/10 hover:text-white transition"
          >
            <CircleHelp size={19} />
            Help centre
          </button>
        </div>

        <div className="mt-auto">
          <div className="rounded-2xl bg-white/[0.08] border border-white/10 p-4 mb-5">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles size={16} className="text-cyan-300" />
              <span className="text-xs font-semibold">Stay on track</span>
            </div>

            <p className="text-xs text-blue-100/60 leading-relaxed">
              Small steps every day lead to meaningful progress.
            </p>
          </div>

          <button
            onClick={logout}
            className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm text-blue-100/65 hover:bg-red-500/15 hover:text-white transition"
          >
            <LogOut size={18} />
            Sign out
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 min-w-0">

        {/* Topbar */}
        <header className="h-[76px] bg-white border-b border-slate-100 flex items-center justify-between px-5 md:px-9">

          <div className="flex items-center gap-3">
            <div className="lg:hidden w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center">
              <Workflow size={21} />
            </div>

            <div>
              <p className="text-sm font-semibold text-slate-800">
                My Workspace
              </p>
              <p className="text-[11px] text-slate-400">
                Your team's command centre
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 md:gap-5">

            {/* Search */}
            <div className="hidden md:flex items-center gap-2 bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 w-56">
              <Search size={16} className="text-slate-400" />
              <input
                placeholder="Search anything..."
                className="bg-transparent outline-none text-xs w-full"
              />
              <span className="text-[10px] text-slate-400 border border-slate-200 rounded px-1.5 py-0.5">
                /
              </span>
            </div>

            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() =>
                  setShowNotifications((previous) => !previous)
                }
                className="relative w-10 h-10 rounded-xl hover:bg-slate-50 flex items-center justify-center text-slate-500 transition"
                aria-label="Open notifications"
              >
                <Bell size={19} />

                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 min-w-4 h-4 px-1 rounded-full bg-red-500 text-white text-[9px] font-bold flex items-center justify-center">
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </span>
                )}
              </button>

              {showNotifications && (
                <NotificationPanel
                  onClose={() => setShowNotifications(false)}
                  onUnreadChange={setUnreadCount}
                />
              )}
            </div>

            {/* Profile dropdown */}
            <div className="relative border-l border-slate-100 pl-3">

              <button
                type="button"
                onClick={() =>
                  setShowProfileMenu((previous) => !previous)
                }
                className="flex items-center gap-2 rounded-xl p-1.5 hover:bg-slate-50 transition text-left"
                aria-expanded={showProfileMenu}
                aria-label="Open profile menu"
              >
                <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-bold shrink-0">
                  {getInitials(user?.name)}
                </div>

                <div className="hidden sm:block max-w-[130px]">
                  <p className="text-xs font-semibold text-slate-800 truncate">
                    {user?.name || "TaskFlow User"}
                  </p>

                  <p className="text-[10px] text-slate-400 capitalize truncate">
                    {formatRole(user?.role)}
                  </p>
                </div>

                <ChevronDown
                  size={15}
                  className={`text-slate-400 hidden sm:block transition-transform ${
                    showProfileMenu ? "rotate-180" : ""
                  }`}
                />
              </button>

              {showProfileMenu && (
                <>
                  {/* Click outside to close */}
                  <button
                    type="button"
                    aria-label="Close profile menu"
                    onClick={() => setShowProfileMenu(false)}
                    className="fixed inset-0 z-40 cursor-default"
                  />

                  {/* Dropdown panel */}
                  <div className="absolute right-0 top-full mt-3 w-72 bg-white rounded-2xl border border-slate-100 shadow-xl shadow-slate-900/10 z-50 overflow-hidden">

                    <div className="p-4 bg-gradient-to-br from-blue-50 to-indigo-50 border-b border-slate-100">
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-full bg-blue-600 text-white flex items-center justify-center text-sm font-bold shrink-0">
                          {getInitials(user?.name)}
                        </div>

                        <div className="min-w-0">
                          <p className="text-sm font-bold text-slate-900 truncate">
                            {user?.name || "TaskFlow User"}
                          </p>

                          <p className="text-xs text-slate-500 truncate mt-0.5">
                            {user?.email || "No email available"}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="p-4">
                      <p className="text-[10px] uppercase tracking-wider font-bold text-slate-400 mb-2">
                        Account role
                      </p>

                      <div className="flex items-center justify-between gap-3 bg-slate-50 rounded-xl px-3 py-3">
                        <div className="flex items-center gap-2">
                          <Users size={16} className="text-blue-600" />

                          <span className="text-xs font-semibold text-slate-700">
                            {formatRole(user?.role)}
                          </span>
                        </div>

                        <span className="text-[9px] font-semibold text-slate-400 bg-white border border-slate-200 rounded-md px-2 py-1">
                          ACTIVE
                        </span>
                      </div>

                      <p className="text-[10px] text-slate-400 mt-2 leading-relaxed">
                        Your workspace role is managed by the workspace owner.
                      </p>
                    </div>

                    <div className="border-t border-slate-100 p-2">
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-semibold text-red-600 hover:bg-red-50 transition"
                      >
                        <LogOut size={17} />
                        Sign out
                        <ArrowRight size={15} className="ml-auto" />
                      </button>
                    </div>

                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        <div className="p-5 md:p-9 max-w-[1500px] mx-auto">

          {/* Welcome */}
          <motion.section
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col md:flex-row md:items-center justify-between gap-5 mb-9"
          >
            <div>
              <p className="text-sm text-blue-600 font-semibold mb-2">
                YOUR WORKSPACE OVERVIEW
              </p>

              <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900">
                Welcome back, {user?.name?.split(" ")[0] || "there"} 👋
              </h2>

              <p className="text-sm text-slate-500 mt-2">
                Here's what's happening with your workspace today.
              </p>
            </div>

            <button
              onClick={() => setActiveNav("Projects")}
              className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl px-5 py-3 text-sm font-semibold shadow-lg shadow-blue-600/20 transition hover:-translate-y-0.5"
            >
              <Plus size={18} />
              View projects
            </button>
          </motion.section>

          {/* Error state */}
          {error && (
            <div className="bg-red-50 border border-red-100 rounded-2xl p-4 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <AlertCircle size={20} className="text-red-500 shrink-0" />
                <p className="text-sm text-red-700">{error}</p>
              </div>

              <button
                onClick={fetchDashboardData}
                className="flex items-center gap-2 text-sm font-semibold text-red-700 hover:text-red-900"
              >
                <RefreshCw size={15} />
                Try again
              </button>
            </div>
          )}

          {/* Stats */}
          <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
            {stats.map((stat, index) => {
              const Icon = stat.icon;

              return (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.08 }}
                  className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm hover:shadow-md transition"
                >
                  <div className="flex items-center justify-between mb-5">
                    <div
                      className={`w-11 h-11 rounded-xl flex items-center justify-center ${colorStyles[stat.color]}`}
                    >
                      <Icon size={21} />
                    </div>

                    <MoreHorizontal size={20} className="text-slate-300" />
                  </div>

                  <p className="text-sm text-slate-500">{stat.label}</p>

                  <div className="flex items-end justify-between gap-2 mt-1">
                    <h3 className="text-3xl font-bold text-slate-900">
                      {loading ? "—" : stat.value}
                    </h3>

                    <span className="text-[11px] text-slate-400 mb-1">
                      {stat.change}
                    </span>
                  </div>
                </motion.div>
              );
            })}
          </section>

          {/* Main dashboard grid */}
          <section className="grid grid-cols-1 xl:grid-cols-[1.55fr_1fr] gap-6">

            {/* Projects */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 md:p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="font-bold text-slate-900">Your projects</h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Live projects from your workspace
                  </p>
                </div>

                <button
                  onClick={() => setActiveNav("Projects")}
                  className="text-xs font-semibold text-blue-600 flex items-center gap-1 hover:text-blue-800"
                >
                  View all <ArrowRight size={14} />
                </button>
              </div>

              {loading ? (
                <div className="py-14 text-center">
                  <RefreshCw
                    className="animate-spin mx-auto text-blue-500 mb-3"
                    size={25}
                  />
                  <p className="text-sm text-slate-400">
                    Loading your projects...
                  </p>
                </div>
              ) : projects.length === 0 ? (
                <div className="py-12 text-center">
                  <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-500 flex items-center justify-center mx-auto mb-4">
                    <FolderKanban size={26} />
                  </div>

                  <h4 className="font-semibold text-slate-800">
                    No projects yet
                  </h4>

                  <p className="text-xs text-slate-400 mt-2 mb-5">
                    Create your first project to get started.
                  </p>

                  <button
                    onClick={() => setActiveNav("Projects")}
                    className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl px-4 py-2.5 text-xs font-semibold transition"
                  >
                    Create your first project
                  </button>
                </div>
              ) : (
                <div className="space-y-6">
                  {projects.slice(0, 4).map((project, index) => (
                    <motion.div
                      key={project._id}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.08 }}
                    >
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <div className="min-w-0">
                          <h4 className="text-sm font-semibold text-slate-800 truncate">
                            {project.name}
                          </h4>

                          <p className="text-[11px] text-slate-400 mt-1">
                            {project.priority
                              ? `${project.priority.charAt(0).toUpperCase()}${project.priority.slice(1)} priority`
                              : "No priority set"}
                            {" · "}
                            {formatStatus(project.status)}
                          </p>
                        </div>

                        <span className="text-sm font-bold text-slate-700 shrink-0">
                          {project.progress || 0}%
                        </span>
                      </div>

                      <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{
                            width: `${Math.min(
                              Math.max(project.progress || 0, 0),
                              100
                            )}%`,
                          }}
                          transition={{ duration: 0.9, delay: 0.2 }}
                          className={`h-full rounded-full ${getProgressColor(
                            project.status
                          )}`}
                        />
                      </div>

                      <div className="flex items-center justify-between mt-3 gap-3">
                        <span
                          className={`text-[10px] font-semibold rounded-full px-3 py-1 ${getStatusStyle(
                            project.status
                          )}`}
                        >
                          {formatStatus(project.status)}
                        </span>

                        <p className="text-[10px] text-slate-400 flex items-center gap-1">
                          <CalendarDays size={12} />
                          {formatDate(project.dueDate)}
                        </p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>

            {/* Workspace summary */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 md:p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="font-bold text-slate-900">
                    Project breakdown
                  </h3>

                  <p className="text-xs text-slate-400 mt-1">
                    Current project distribution
                  </p>
                </div>

                <Activity size={19} className="text-blue-500" />
              </div>

              {loading ? (
                <div className="py-12 text-center text-sm text-slate-400">
                  Loading statistics...
                </div>
              ) : (
                <div className="space-y-6">
                  {[
                    {
                      label: "Planning",
                      count: summary.planning,
                      color: "bg-amber-500",
                    },
                    {
                      label: "In progress",
                      count: summary.inProgress,
                      color: "bg-blue-500",
                    },
                    {
                      label: "Completed",
                      count: summary.completed,
                      color: "bg-emerald-500",
                    },
                    {
                      label: "On hold",
                      count: summary.onHold,
                      color: "bg-slate-400",
                    },
                  ].map((item) => {
                    const percentage =
                      summary.totalProjects > 0
                        ? (item.count / summary.totalProjects) * 100
                        : 0;

                    return (
                      <div key={item.label}>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs font-semibold text-slate-600">
                            {item.label}
                          </span>

                          <span className="text-xs font-bold text-slate-800">
                            {item.count}
                          </span>
                        </div>

                        <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${percentage}%` }}
                            transition={{ duration: 0.8 }}
                            className={`h-full rounded-full ${item.color}`}
                          />
                        </div>
                      </div>
                    );
                  })}

                  <div className="pt-5 border-t border-slate-100">
                    <p className="text-xs text-slate-400">
                      Total projects in workspace
                    </p>

                    <p className="text-3xl font-bold text-slate-900 mt-1">
                      {summary.totalProjects}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* Upcoming features */}
          <section className="mt-6 bg-white rounded-2xl border border-slate-100 shadow-sm p-5 md:p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center">
                <Sparkles size={20} />
              </div>

              <div>
                <h3 className="font-bold text-slate-900">
                  More workspace insights coming soon
                </h3>

                <p className="text-xs text-slate-400 mt-1">
                  We're building the tools to help your team work better.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { icon: CheckCircle2, label: "Task tracking" },
                { icon: Users, label: "Team collaboration" },
                { icon: CalendarDays, label: "Deadlines & milestones" },
              ].map((item) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.label}
                    className="flex items-center gap-3 p-3 rounded-xl bg-slate-50"
                  >
                    <Icon size={18} className="text-blue-500" />
                    <span className="text-xs font-medium text-slate-600">
                      {item.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>

          <footer className="py-7 text-center text-[11px] text-slate-400">
            TaskFlow · Plan projects. Organise work. Track progress.
          </footer>
        </div>
      </main>
    </div>
  );
}

export default Dashboard;