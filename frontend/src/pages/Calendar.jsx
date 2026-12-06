
import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock3,
  ListTodo,
  RefreshCw,
} from "lucide-react";
import API from "../services/api";

const Calendar = ({ onBack }) => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentDate, setCurrentDate] = useState(new Date());

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthName = currentDate.toLocaleString("en-US", {
    month: "long",
  });

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1).getDay();

  const loadTasks = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/tasks");

      setTasks(response.data.tasks || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load calendar tasks."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTasks();
  }, []);

  const tasksByDate = useMemo(() => {
    const grouped = {};

    tasks.forEach((task) => {
      if (!task.dueDate) return;

      const date = new Date(task.dueDate);

      if (
        date.getFullYear() === year &&
        date.getMonth() === month
      ) {
        const day = date.getDate();

        if (!grouped[day]) grouped[day] = [];

        grouped[day].push(task);
      }
    });

    return grouped;
  }, [tasks, year, month]);

  const selectedTasks = Object.entries(tasksByDate)
    .flatMap(([day, items]) =>
      items.map((task) => ({ ...task, calendarDay: Number(day) }))
    )
    .sort((a, b) => a.calendarDay - b.calendarDay);

  const goToPreviousMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const goToNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  const getStatusColor = (status) => {
    const colors = {
      todo: "bg-slate-100 text-slate-600",
      "in-progress": "bg-blue-100 text-blue-700",
      review: "bg-purple-100 text-purple-700",
      completed: "bg-emerald-100 text-emerald-700",
    };

    return colors[status] || colors.todo;
  };

  return (
    <div className="min-h-screen bg-[#f5f8ff] p-4 md:p-7">
      <div className="mx-auto max-w-7xl space-y-7">

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={onBack}
              className="rounded-xl border border-slate-200 bg-white p-2.5 text-slate-600 transition hover:bg-slate-50"
            >
              <ArrowLeft size={19} />
            </button>

            <div>
              <div className="flex items-center gap-2">
                <CalendarDays className="text-blue-600" size={23} />
                <h1 className="text-2xl font-bold text-[#102a56]">
                  Calendar
                </h1>
              </div>
              <p className="mt-1 text-sm text-slate-500">
                Keep track of deadlines and upcoming tasks.
              </p>
            </div>
          </div>

          <button
            onClick={loadTasks}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">

          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm md:p-7"
          >
            <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-[#102a56]">
                  {monthName} {year}
                </h2>
                <p className="mt-1 text-sm text-slate-400">
                  Monthly task schedule
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={goToToday}
                  className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Today
                </button>

                <button
                  onClick={goToPreviousMonth}
                  className="rounded-lg border border-slate-200 p-2 hover:bg-slate-50"
                >
                  <ChevronLeft size={17} />
                </button>

                <button
                  onClick={goToNextMonth}
                  className="rounded-lg border border-slate-200 p-2 hover:bg-slate-50"
                >
                  <ChevronRight size={17} />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center">
              {weekdays.map((day) => (
                <div
                  key={day}
                  className="py-3 text-xs font-semibold text-slate-400"
                >
                  {day}
                </div>
              ))}

              {Array.from({ length: firstDay }).map((_, index) => (
                <div key={`empty-${index}`} className="min-h-20" />
              ))}

              {Array.from({ length: daysInMonth }, (_, index) => {
                const day = index + 1;
                const isToday =
                  new Date().getDate() === day &&
                  new Date().getMonth() === month &&
                  new Date().getFullYear() === year;

                const dayTasks = tasksByDate[day] || [];

                return (
                  <div
                    key={day}
                    className={`min-h-20 rounded-xl border p-2 text-left transition md:min-h-24 ${
                      isToday
                        ? "border-blue-300 bg-blue-50"
                        : "border-slate-100 hover:bg-slate-50"
                    }`}
                  >
                    <span
                      className={`inline-flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold ${
                        isToday
                          ? "bg-blue-600 text-white"
                          : "text-slate-600"
                      }`}
                    >
                      {day}
                    </span>

                    <div className="mt-1 space-y-1">
                      {dayTasks.slice(0, 2).map((task) => (
                        <div
                          key={task._id}
                          title={task.title}
                          className="truncate rounded-md bg-blue-100 px-1.5 py-1 text-[10px] font-medium text-blue-700"
                        >
                          {task.title}
                        </div>
                      ))}

                      {dayTasks.length > 2 && (
                        <p className="text-[10px] text-slate-400">
                          +{dayTasks.length - 2} more
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-6 flex flex-wrap gap-4 border-t border-slate-100 pt-5 text-xs text-slate-500">
              <span className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-blue-500" />
                Task deadline
              </span>
              <span className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-blue-200" />
                Today
              </span>
            </div>
          </motion.section>

          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm md:p-6"
          >
            <div className="mb-5 flex items-center gap-2">
              <ListTodo className="text-blue-600" size={21} />
              <h2 className="text-lg font-bold text-[#102a56]">
                Scheduled Tasks
              </h2>
            </div>

            {loading ? (
              <div className="py-12 text-center text-sm text-slate-400">
                Loading tasks...
              </div>
            ) : error ? (
              <div className="py-8 text-center">
                <p className="text-sm text-red-500">{error}</p>
                <button
                  onClick={loadTasks}
                  className="mt-3 text-sm font-semibold text-blue-600"
                >
                  Try again
                </button>
              </div>
            ) : selectedTasks.length === 0 ? (
              <div className="py-12 text-center">
                <CalendarDays
                  size={35}
                  className="mx-auto mb-3 text-slate-300"
                />
                <p className="font-medium text-slate-600">
                  No deadlines this month
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Tasks with due dates will appear here.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {selectedTasks.map((task) => (
                  <div
                    key={task._id}
                    className="rounded-xl border border-slate-100 p-4 transition hover:border-blue-200"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-800">
                          {task.title}
                        </p>
                        <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-400">
                          <Clock3 size={13} />
                          {monthName} {task.calendarDay}, {year}
                        </p>
                      </div>

                      <span
                        className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold ${getStatusColor(task.status)}`}
                      >
                        {task.status?.replace("-", " ")}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.section>

        </div>
      </div>
    </div>
  );
};

export default Calendar;
