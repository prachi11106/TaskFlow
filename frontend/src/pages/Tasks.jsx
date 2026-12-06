
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Plus,
  Search,
  CheckCircle2,
  Clock3,
  AlertCircle,
  CalendarDays,
  Pencil,
  Trash2,
  X,
  ListTodo,
  RefreshCw,
  FolderKanban,
  CircleDot,
  Eye,
  LayoutGrid,
  UserRound,
  MessageCircle,
  Send,
} from "lucide-react";

import API from "../services/api";

const initialForm = {
  title: "",
  description: "",
  project: "",
  assignedTo: "",
  priority: "medium",
  status: "todo",
  dueDate: "",
};

const statusLabels = {
  todo: "To Do",
  "in-progress": "In Progress",
  review: "In Review",
  completed: "Completed",
};

const columns = [
  {
    id: "todo",
    title: "To Do",
    icon: CircleDot,
    color: "border-slate-300",
    header: "bg-slate-100",
  },
  {
    id: "in-progress",
    title: "In Progress",
    icon: Clock3,
    color: "border-blue-300",
    header: "bg-blue-50",
  },
  {
    id: "review",
    title: "In Review",
    icon: Eye,
    color: "border-orange-300",
    header: "bg-orange-50",
  },
  {
    id: "completed",
    title: "Completed",
    icon: CheckCircle2,
    color: "border-green-300",
    header: "bg-green-50",
  },
];

const priorityStyles = {
  low: "bg-slate-100 text-slate-600",
  medium: "bg-blue-50 text-blue-700",
  high: "bg-orange-50 text-orange-700",
  urgent: "bg-red-50 text-red-700",
};

function Tasks({ onBack }) {
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [members, setMembers] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [updatingTask, setUpdatingTask] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterProject, setFilterProject] = useState("all");

  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [form, setForm] = useState(initialForm);

  // Comment states
  const [activeTask, setActiveTask] = useState(null);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState("");
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [commentSaving, setCommentSaving] = useState(false);

  // Fetch tasks, projects and team members
  const fetchData = async () => {
    setLoading(true);
    setError("");

    const results = await Promise.allSettled([
      API.get("/tasks"),
      API.get("/projects"),
      API.get("/team"),
    ]);

    const [taskResult, projectResult, memberResult] = results;

    if (taskResult.status === "fulfilled") {
      setTasks(taskResult.value.data.tasks || []);
    } else {
      setError(
        taskResult.reason?.response?.data?.message ||
          "Unable to load tasks."
      );
    }

    if (projectResult.status === "fulfilled") {
      setProjects(projectResult.value.data.projects || []);
    } else {
      setError(
        (current) =>
          current ||
          projectResult.reason?.response?.data?.message ||
          "Unable to load projects."
      );
    }

    if (memberResult.status === "fulfilled") {
      setMembers(memberResult.value.data.members || []);
    } else {
      setMembers([]);
    }

    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Open create form
  const openCreateForm = () => {
    setEditingTask(null);

    setForm({
      ...initialForm,
      project: projects[0]?._id || "",
    });

    setShowForm(true);
    setError("");
    setSuccess("");
  };

  // Open edit form
  const openEditForm = (task) => {
    setEditingTask(task);

    setForm({
      title: task.title || "",
      description: task.description || "",
      project: task.project?._id || "",
      assignedTo: task.assignedTo?._id || "",
      priority: task.priority || "medium",
      status: task.status || "todo",
      dueDate: task.dueDate
        ? new Date(task.dueDate).toISOString().split("T")[0]
        : "",
    });

    setShowForm(true);
    setError("");
    setSuccess("");
  };

  // Form input changes
  const handleChange = (e) => {
    setForm((current) => ({
      ...current,
      [e.target.name]: e.target.value,
    }));
  };

  // Create or update task
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const payload = {
        ...form,
        assignedTo: form.assignedTo || null,
        dueDate: form.dueDate || null,
      };

      if (editingTask) {
        await API.put(`/tasks/${editingTask._id}`, payload);
        setSuccess("Task updated successfully!");
      } else {
        await API.post("/tasks", payload);
        setSuccess("Task created successfully!");
      }

      setShowForm(false);
      setEditingTask(null);
      setForm(initialForm);

      await fetchData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to save task. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  // Delete task
  const handleDelete = async (task) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${task.title}"?`
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      await API.delete(`/tasks/${task._id}`);

      setSuccess("Task deleted successfully!");
      await fetchData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to delete task."
      );
    }
  };

  // Move task to another Kanban column
  const updateStatus = async (taskId, status) => {
    try {
      setUpdatingTask(taskId);
      setError("");
      setSuccess("");

      await API.put(`/tasks/${taskId}`, { status });

      setTasks((current) =>
        current.map((task) =>
          task._id === taskId
            ? {
                ...task,
                status,
                completedAt:
                  status === "completed"
                    ? new Date().toISOString()
                    : null,
              }
            : task
        )
      );

      setSuccess(`Task moved to ${statusLabels[status]}!`);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update task status."
      );
    } finally {
      setUpdatingTask(null);
    }
  };

  // Open task comments
  const openComments = async (task) => {
    setActiveTask(task);
    setComments([]);
    setCommentText("");
    setCommentsLoading(true);
    setError("");

    try {
      const response = await API.get(
        `/tasks/${task._id}/comments`
      );

      setComments(response.data.comments || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load task comments."
      );
    } finally {
      setCommentsLoading(false);
    }
  };

  // Add a comment
  const handleAddComment = async (e) => {
    e.preventDefault();

    if (!commentText.trim() || !activeTask) return;

    try {
      setCommentSaving(true);
      setError("");

      const response = await API.post(
        `/tasks/${activeTask._id}/comments`,
        { text: commentText.trim() }
      );

      if (response.data.comment) {
        setComments((current) => [
          ...current,
          response.data.comment,
        ]);

        setTasks((current) =>
          current.map((task) =>
            task._id === activeTask._id
              ? {
                  ...task,
                  comments: [
                    ...(task.comments || []),
                    response.data.comment,
                  ],
                }
              : task
          )
        );
      } else {
        const refreshed = await API.get(
          `/tasks/${activeTask._id}/comments`
        );

        setComments(refreshed.data.comments || []);
      }

      setCommentText("");
      setSuccess("Comment added successfully!");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to add comment."
      );
    } finally {
      setCommentSaving(false);
    }
  };

  // Search and filter
  const filteredTasks = tasks.filter((task) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      task.title?.toLowerCase().includes(searchText) ||
      task.description?.toLowerCase().includes(searchText);

    const matchesStatus =
      filterStatus === "all" || task.status === filterStatus;

    const matchesProject =
      filterProject === "all" ||
      task.project?._id === filterProject;

    return matchesSearch && matchesStatus && matchesProject;
  });

  // Statistics
  const counts = {
    total: tasks.length,
    todo: tasks.filter((task) => task.status === "todo").length,
    inProgress: tasks.filter(
      (task) => task.status === "in-progress"
    ).length,
    review: tasks.filter((task) => task.status === "review").length,
    completed: tasks.filter(
      (task) => task.status === "completed"
    ).length,
  };

  const formatDate = (date) => {
    if (!date) return "No deadline";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const isOverdue = (date, status) => {
    if (!date || status === "completed") return false;

    const due = new Date(date);
    due.setHours(23, 59, 59, 999);

    return due < new Date();
  };

  // Task card
  const TaskCard = ({ task, index }) => (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.035 }}
      className="group rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-md"
    >
      <div className="mb-3 flex items-start justify-between gap-2">
        <span
          className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${
            priorityStyles[task.priority] || priorityStyles.medium
          }`}
        >
          {task.priority || "medium"}
        </span>

        <div className="flex gap-1 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100">
          <button
            onClick={() => openEditForm(task)}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-blue-50 hover:text-blue-600"
            title="Edit task"
          >
            <Pencil size={15} />
          </button>

          <button
            onClick={() => handleDelete(task)}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
            title="Delete task"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>

      <h3 className="break-words text-sm font-bold leading-5 text-[#102a56]">
        {task.title}
      </h3>

      <p className="mt-2 line-clamp-3 min-h-9 text-xs leading-5 text-slate-500">
        {task.description || "No description provided"}
      </p>

      <div className="mt-4 space-y-2 border-t border-slate-100 pt-3">
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <FolderKanban size={14} className="shrink-0 text-blue-500" />
          <span className="truncate">
            {task.project?.name || "No project"}
          </span>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-500">
          <CalendarDays size={14} className="shrink-0" />
          <span
            className={
              isOverdue(task.dueDate, task.status)
                ? "font-semibold text-red-600"
                : ""
            }
          >
            {isOverdue(task.dueDate, task.status)
              ? "Overdue · "
              : ""}
            {formatDate(task.dueDate)}
          </span>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-500">
          <UserRound size={14} className="shrink-0" />
          <span className="truncate">
            {task.assignedTo?.name || "Unassigned"}
          </span>
        </div>
      </div>

      {/* Comments button */}
      <button
        onClick={() => openComments(task)}
        className="mt-4 flex w-full items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-semibold text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600"
      >
        <span className="flex items-center gap-2">
          <MessageCircle size={15} />
          View discussion
        </span>

        <span className="rounded-full bg-white px-2 py-0.5 text-[10px]">
          {task.comments?.length || 0}
        </span>
      </button>

      <div className="mt-4">
        <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-slate-400">
          Move task
        </label>

        <select
          value={task.status}
          disabled={updatingTask === task._id}
          onChange={(e) =>
            updateStatus(task._id, e.target.value)
          }
          className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-600 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:opacity-50"
        >
          {Object.entries(statusLabels).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>
    </motion.div>
  );

  return (
    <div className="min-h-screen bg-[#f7f9fd] p-4 md:p-8">
      <div className="mx-auto max-w-[1600px]">

        {/* Header */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <button
              onClick={onBack}
              className="mb-4 flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-blue-600"
            >
              <ArrowLeft size={17} />
              Back to Dashboard
            </button>

            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
                <LayoutGrid size={24} />
              </div>

              <div>
                <h1 className="text-2xl font-bold tracking-tight text-[#102a56] md:text-3xl">
                  Task Board
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                  Plan, organise and track your team's work.
                </p>
              </div>
            </div>
          </div>

          <button
            onClick={openCreateForm}
            disabled={projects.length === 0}
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-200 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus size={18} />
            Create Task
          </button>
        </div>

        {/* Alerts */}
        {error && (
          <div className="mb-5 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={18} className="shrink-0" />
            <span>{error}</span>
            <button
              onClick={() => setError("")}
              className="ml-auto"
            >
              <X size={17} />
            </button>
          </div>
        )}

        {success && (
          <div className="mb-5 flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            <CheckCircle2 size={18} className="shrink-0" />
            <span>{success}</span>
            <button
              onClick={() => setSuccess("")}
              className="ml-auto"
            >
              <X size={17} />
            </button>
          </div>
        )}

        {/* Statistics */}
        <div className="mb-7 grid grid-cols-2 gap-3 lg:grid-cols-5">
          {[
            {
              label: "Total Tasks",
              value: counts.total,
              icon: ListTodo,
              color: "bg-blue-50 text-blue-600",
            },
            {
              label: "To Do",
              value: counts.todo,
              icon: CircleDot,
              color: "bg-slate-100 text-slate-600",
            },
            {
              label: "In Progress",
              value: counts.inProgress,
              icon: Clock3,
              color: "bg-blue-50 text-blue-600",
            },
            {
              label: "In Review",
              value: counts.review,
              icon: Eye,
              color: "bg-orange-50 text-orange-600",
            },
            {
              label: "Completed",
              value: counts.completed,
              icon: CheckCircle2,
              color: "bg-green-50 text-green-600",
            },
          ].map((item, index) => {
            const Icon = item.icon;

            return (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.06 }}
                className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm md:p-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-xs text-slate-500 md:text-sm">
                      {item.label}
                    </p>
                    <h2 className="mt-2 text-2xl font-bold text-[#102a56] md:text-3xl">
                      {item.value}
                    </h2>
                  </div>

                  <div className={`rounded-xl p-2.5 ${item.color}`}>
                    <Icon size={20} />
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Filters */}
        <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm md:flex-row">
          <div className="flex flex-1 items-center gap-3 rounded-xl border border-slate-200 px-3">
            <Search size={18} className="text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search tasks..."
              className="w-full py-3 text-sm outline-none"
            />
          </div>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
          >
            <option value="all">All Statuses</option>
            {Object.entries(statusLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>

          <select
            value={filterProject}
            onChange={(e) => setFilterProject(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
          >
            <option value="all">All Projects</option>
            {projects.map((project) => (
              <option key={project._id} value={project._id}>
                {project.name}
              </option>
            ))}
          </select>

          <button
            onClick={fetchData}
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-600 transition hover:bg-slate-50 hover:text-blue-600 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        {/* Kanban Board */}
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#102a56]">
              Project Workflow
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              {filteredTasks.length} matching tasks across your board
            </p>
          </div>
        </div>

        {loading ? (
          <div className="rounded-2xl border border-slate-100 bg-white py-20 text-center text-slate-400">
            <RefreshCw
              size={28}
              className="mx-auto mb-3 animate-spin"
            />
            Loading your task board...
          </div>
        ) : (
          <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2 2xl:grid-cols-4">
            {columns.map((column) => {
              const Icon = column.icon;

              const columnTasks = filteredTasks.filter(
                (task) => task.status === column.id
              );

              return (
                <div
                  key={column.id}
                  className={`min-w-0 overflow-hidden rounded-2xl border-t-4 ${column.color} border border-slate-200 bg-[#eef2f8]`}
                >
                  <div className={`flex items-center justify-between p-4 ${column.header}`}>
                    <div className="flex items-center gap-2">
                      <Icon size={17} className="text-slate-600" />
                      <h3 className="text-sm font-bold text-slate-700">
                        {column.title}
                      </h3>
                    </div>

                    <span className="rounded-full bg-white px-2.5 py-1 text-xs font-bold text-slate-600 shadow-sm">
                      {columnTasks.length}
                    </span>
                  </div>

                  <div className="flex min-h-[250px] flex-col gap-3 p-3">
                    {columnTasks.length === 0 ? (
                      <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white/50 px-3 py-10 text-center">
                        <ListTodo
                          size={25}
                          className="mb-2 text-slate-300"
                        />
                        <p className="text-xs font-medium text-slate-400">
                          No tasks here
                        </p>
                      </div>
                    ) : (
                      columnTasks.map((task, index) => (
                        <TaskCard
                          key={task._id}
                          task={task}
                          index={index}
                        />
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Create / Edit Modal */}
        {showForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/40 p-4 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              className="my-auto w-full max-w-xl rounded-2xl bg-white p-6 shadow-2xl"
            >
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-[#102a56]">
                    {editingTask ? "Edit Task" : "Create New Task"}
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Fill in the task details below.
                  </p>
                </div>

                <button
                  onClick={() => setShowForm(false)}
                  className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Task Title *
                  </label>
                  <input
                    name="title"
                    value={form.title}
                    onChange={handleChange}
                    placeholder="e.g. Design homepage"
                    maxLength={150}
                    required
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Description
                  </label>
                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    rows={3}
                    placeholder="Describe what needs to be done..."
                    className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Project *
                    </label>
                    <select
                      name="project"
                      value={form.project}
                      onChange={handleChange}
                      required
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-blue-500"
                    >
                      <option value="">Select project</option>
                      {projects.map((project) => (
                        <option key={project._id} value={project._id}>
                          {project.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Assign To
                    </label>
                    <select
                      name="assignedTo"
                      value={form.assignedTo}
                      onChange={handleChange}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-blue-500"
                    >
                      <option value="">Unassigned</option>
                      {members.map((member) => (
                        <option
                          key={member._id}
                          value={member.user?._id}
                        >
                          {member.user?.name || member.user?.email}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Priority
                    </label>
                    <select
                      name="priority"
                      value={form.priority}
                      onChange={handleChange}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-blue-500"
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                      <option value="urgent">Urgent</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Status
                    </label>
                    <select
                      name="status"
                      value={form.status}
                      onChange={handleChange}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-blue-500"
                    >
                      {Object.entries(statusLabels).map(([value, label]) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Due Date
                  </label>
                  <input
                    type="date"
                    name="dueDate"
                    value={form.dueDate}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                  />
                </div>

                <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={saving || projects.length === 0}
                    className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                  >
                    {saving && (
                      <RefreshCw size={16} className="animate-spin" />
                    )}
                    {editingTask ? "Save Changes" : "Create Task"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}

        {/* Task Comments Modal */}
        {activeTask && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, y: 15, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              className="flex max-h-[85vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-slate-100 p-5">
                <div>
                  <div className="flex items-center gap-2">
                    <MessageCircle size={19} className="text-blue-600" />
                    <h2 className="text-lg font-bold text-[#102a56]">
                      Task Discussion
                    </h2>
                  </div>
                  <p className="mt-1 max-w-xs truncate text-xs text-slate-500">
                    {activeTask.title}
                  </p>
                </div>

                <button
                  onClick={() => setActiveTask(null)}
                  className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="min-h-[220px] flex-1 space-y-4 overflow-y-auto p-5">
                {commentsLoading ? (
                  <div className="py-12 text-center text-sm text-slate-400">
                    <RefreshCw size={22} className="mx-auto mb-3 animate-spin" />
                    Loading discussion...
                  </div>
                ) : comments.length === 0 ? (
                  <div className="py-12 text-center">
                    <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-blue-500">
                      <MessageCircle size={22} />
                    </div>
                    <p className="text-sm font-semibold text-slate-700">
                      No comments yet
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      Start the conversation about this task.
                    </p>
                  </div>
                ) : (
                  comments.map((comment) => (
                    <div key={comment._id} className="flex gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">
                        {(comment.user?.name || "U")
                          .charAt(0)
                          .toUpperCase()}
                      </div>

                      <div className="min-w-0 flex-1 rounded-xl bg-slate-50 p-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-xs font-bold text-[#102a56]">
                            {comment.user?.name || "User"}
                          </p>

                          <p className="text-[10px] text-slate-400">
                            {comment.createdAt
                              ? new Date(comment.createdAt).toLocaleString(
                                  "en-IN",
                                  {
                                    day: "numeric",
                                    month: "short",
                                    hour: "numeric",
                                    minute: "2-digit",
                                  }
                                )
                              : ""}
                          </p>
                        </div>

                        <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-5 text-slate-600">
                          {comment.text}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <form
                onSubmit={handleAddComment}
                className="border-t border-slate-100 p-4"
              >
                <textarea
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Write a comment..."
                  maxLength={1000}
                  rows={3}
                  className="w-full resize-none rounded-xl border border-slate-200 p-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />

                <div className="mt-3 flex items-center justify-between">
                  <span className="text-[10px] text-slate-400">
                    {commentText.length}/1000 characters
                  </span>

                  <button
                    type="submit"
                    disabled={
                      commentSaving ||
                      !commentText.trim() ||
                      commentsLoading
                    }
                    className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {commentSaving ? (
                      <RefreshCw size={14} className="animate-spin" />
                    ) : (
                      <Send size={14} />
                    )}
                    Post Comment
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Tasks;
