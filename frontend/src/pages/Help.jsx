
import { motion } from "framer-motion";
import { ArrowLeft, CircleHelp, FolderKanban, CheckCircle2, Users, CalendarDays, Mail } from "lucide-react";

function Help({ onBack }) {
  const faqs = [
    {
      question: "How do I create a project?",
      answer: "Open Projects from the sidebar and select the option to create a new project."
    },
    {
      question: "How do I manage my tasks?",
      answer: "Open My Tasks to create tasks, assign them, set deadlines and update their status."
    },
    {
      question: "How can I add team members?",
      answer: "Go to Team and add members using their registered email address."
    },
    {
      question: "Where can I see deadlines?",
      answer: "Open Calendar to view tasks scheduled by their due dates."
    }
  ];

  const topics = [
    { icon: FolderKanban, label: "Projects" },
    { icon: CheckCircle2, label: "Task management" },
    { icon: Users, label: "Team collaboration" },
    { icon: CalendarDays, label: "Calendar & deadlines" }
  ];

  return (
    <div className="min-h-screen bg-[#f5f7fb] p-5 md:p-9">
      <div className="max-w-4xl mx-auto">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-sm text-slate-500 hover:text-blue-600 mb-6"
        >
          <ArrowLeft size={17} /> Back to Overview
        </button>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="bg-[#102a56] rounded-2xl p-7 md:p-9 text-white">
            <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center mb-5">
              <CircleHelp size={25} />
            </div>
            <h1 className="text-2xl font-bold">Help Centre</h1>
            <p className="text-sm text-blue-100/70 mt-2">
              Find quick answers and learn how to use TaskFlow.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6">
            {topics.map((topic) => {
              const Icon = topic.icon;
              return (
                <div
                  key={topic.label}
                  className="bg-white border border-slate-100 rounded-xl p-4 text-center"
                >
                  <Icon size={22} className="text-blue-600 mx-auto mb-2" />
                  <p className="text-xs font-medium text-slate-600">
                    {topic.label}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="bg-white border border-slate-100 rounded-2xl p-6 mt-6 shadow-sm">
            <h2 className="font-bold text-slate-900 mb-5">
              Frequently asked questions
            </h2>

            <div className="divide-y divide-slate-100">
              {faqs.map((faq) => (
                <div key={faq.question} className="py-4 first:pt-0 last:pb-0">
                  <h3 className="text-sm font-semibold text-slate-800">
                    {faq.question}
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed mt-2">
                    {faq.answer}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white border border-slate-100 rounded-2xl p-6 mt-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <Mail size={20} />
              </div>
              <div>
                <h2 className="font-semibold text-slate-800">
                  Need more help?
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Contact your workspace administrator for assistance.
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

export default Help;
