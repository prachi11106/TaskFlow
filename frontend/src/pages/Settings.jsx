
import { motion } from "framer-motion";
import { UserRound, Mail, ShieldCheck, LogOut, ArrowLeft } from "lucide-react";
import { useAuth } from "../context/AuthContext";

function Settings({ onBack }) {
  const { user, logout } = useAuth();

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
          <h1 className="text-2xl font-bold text-slate-900">Settings</h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage your account information.
          </p>

          <div className="bg-white border border-slate-100 rounded-2xl p-6 mt-7 shadow-sm">
            <h2 className="font-semibold text-slate-800 mb-6">
              Account information
            </h2>

            <div className="space-y-5">
              <div className="flex items-center gap-4">
                <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                  <UserRound size={20} />
                </div>
                <div>
                  <p className="text-xs text-slate-400">Full name</p>
                  <p className="text-sm font-semibold text-slate-800">
                    {user?.name || "Not available"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="w-11 h-11 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center">
                  <Mail size={20} />
                </div>
                <div>
                  <p className="text-xs text-slate-400">Email address</p>
                  <p className="text-sm font-semibold text-slate-800">
                    {user?.email || "Not available"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <ShieldCheck size={20} />
                </div>
                <div>
                  <p className="text-xs text-slate-400">Account role</p>
                  <p className="text-sm font-semibold text-slate-800 capitalize">
                    {user?.role?.replaceAll("_", " ") || "Member"}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-100 rounded-2xl p-6 mt-5 shadow-sm">
            <h2 className="font-semibold text-slate-800">Account actions</h2>
            <p className="text-xs text-slate-400 mt-1 mb-5">
              Sign out of your TaskFlow account.
            </p>

            <button
              onClick={logout}
              className="flex items-center gap-2 bg-red-50 hover:bg-red-100 text-red-600 px-4 py-2.5 rounded-xl text-sm font-semibold transition"
            >
              <LogOut size={17} /> Sign out
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

export default Settings;
