
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Users,
  UserPlus,
  Mail,
  ShieldCheck,
  Trash2,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Crown,
} from "lucide-react";

import API from "../services/api";
import { useAuth } from "../context/AuthContext";

function Team({ onBack }) {
  const { user } = useAuth();

  const [members, setMembers] = useState([]);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("team_member");

  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchMembers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/team");
      setMembers(response.data.members || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load team members. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMembers();
  }, []);

  const handleAddMember = async (e) => {
    e.preventDefault();

    if (!email.trim()) {
      setError("Please enter a member's email address.");
      return;
    }

    try {
      setAdding(true);
      setError("");
      setSuccess("");

      const response = await API.post("/team", {
        email: email.trim(),
        role,
      });

      setSuccess(response.data.message || "Team member added successfully!");
      setEmail("");
      setRole("team_member");

      await fetchMembers();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to add this team member."
      );
    } finally {
      setAdding(false);
    }
  };

  const handleRoleChange = async (memberId, newRole) => {
    try {
      setError("");
      setSuccess("");

      const response = await API.put(`/team/${memberId}`, {
        role: newRole,
      });

      setSuccess(response.data.message || "Member role updated!");
      await fetchMembers();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update member role."
      );
    }
  };

  const handleRemoveMember = async (memberId, memberName) => {
    const confirmed = window.confirm(
      `Are you sure you want to remove ${memberName} from this workspace?`
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      const response = await API.delete(`/team/${memberId}`);

      setSuccess(response.data.message || "Member removed successfully!");
      await fetchMembers();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to remove this member."
      );
    }
  };

  const getInitials = (name = "") =>
    name
      .split(" ")
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

  return (
    <div className="min-h-screen bg-[#f7f9fd] p-5 md:p-8">
      <div className="mx-auto max-w-7xl">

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

            <h1 className="text-3xl font-bold tracking-tight text-[#102a56]">
              Team Management
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Manage your workspace members and their responsibilities.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-blue-100 bg-white px-4 py-3 shadow-sm">
            <Users size={19} className="text-blue-600" />
            <span className="text-sm font-semibold text-slate-700">
              {members.length + 1} Workspace Members
            </span>
          </div>
        </div>

        {/* Alerts */}
        {error && (
          <div className="mb-5 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={19} />
            {error}
            <button
              onClick={() => setError("")}
              className="ml-auto font-semibold"
            >
              ×
            </button>
          </div>
        )}

        {success && (
          <div className="mb-5 flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            <CheckCircle2 size={19} />
            {success}
            <button
              onClick={() => setSuccess("")}
              className="ml-auto font-semibold"
            >
              ×
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">

          {/* Add Member */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm lg:col-span-1"
          >
            <div className="mb-6 flex items-center gap-3">
              <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                <UserPlus size={22} />
              </div>
              <div>
                <h2 className="font-bold text-[#102a56]">
                  Add Team Member
                </h2>
                <p className="text-xs text-slate-500">
                  Invite a registered user
                </p>
              </div>
            </div>

            <form onSubmit={handleAddMember} className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Email Address
                </label>
                <div className="flex items-center rounded-xl border border-slate-200 px-3 transition focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100">
                  <Mail size={18} className="text-slate-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="member@example.com"
                    className="w-full bg-transparent px-3 py-3 text-sm outline-none"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Assign Role
                </label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-blue-500"
                >
                  <option value="team_member">Team Member</option>
                  <option value="project_manager">Project Manager</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={adding}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-sm font-semibold text-white shadow-md shadow-blue-200 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {adding ? (
                  <>
                    <RefreshCw size={17} className="animate-spin" />
                    Adding Member...
                  </>
                ) : (
                  <>
                    <UserPlus size={17} />
                    Add Member
                  </>
                )}
              </button>
            </form>

            <div className="mt-5 rounded-xl bg-blue-50 p-4">
              <p className="text-xs leading-5 text-blue-800">
                <strong>Note:</strong> Members must already have a registered
                TaskFlow account before they can be added to your workspace.
              </p>
            </div>
          </motion.div>

          {/* Members List */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm lg:col-span-2"
          >
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="font-bold text-[#102a56]">
                  Workspace Members
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  People who have access to this workspace
                </p>
              </div>

              <button
                onClick={fetchMembers}
                disabled={loading}
                className="rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:bg-slate-50 hover:text-blue-600"
                title="Refresh members"
              >
                <RefreshCw
                  size={17}
                  className={loading ? "animate-spin" : ""}
                />
              </button>
            </div>

            {/* Workspace Owner */}
            <div className="mb-4 flex flex-wrap items-center gap-3 rounded-xl border border-blue-100 bg-blue-50/60 p-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-600 font-bold text-white">
                {getInitials(user?.name)}
              </div>

              <div className="min-w-0 flex-1">
                <p className="font-semibold text-slate-800">
                  {user?.name || "Workspace Owner"}
                </p>
                <p className="truncate text-xs text-slate-500">
                  {user?.email}
                </p>
              </div>

              <span className="flex items-center gap-1 rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700">
                <Crown size={13} />
                Owner
              </span>
            </div>

            {loading ? (
              <div className="flex flex-col items-center justify-center py-16 text-slate-400">
                <RefreshCw size={25} className="mb-3 animate-spin" />
                <p className="text-sm">Loading team members...</p>
              </div>
            ) : members.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 py-14 text-center">
                <div className="mb-4 rounded-full bg-slate-100 p-4">
                  <Users size={28} className="text-slate-400" />
                </div>
                <h3 className="font-semibold text-slate-700">
                  No team members yet
                </h3>
                <p className="mt-2 max-w-xs text-sm text-slate-400">
                  Add your first team member using the form to start
                  collaborating.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {members.map((member, index) => (
                  <motion.div
                    key={member._id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.04 }}
                    className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-100 p-4 transition hover:border-blue-100 hover:bg-slate-50/70"
                  >
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-700">
                      {getInitials(member.user?.name)}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold text-slate-800">
                        {member.user?.name || "Unknown Member"}
                      </p>
                      <p className="truncate text-xs text-slate-500">
                        {member.user?.email}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={member.role}
                        onChange={(e) =>
                          handleRoleChange(member._id, e.target.value)
                        }
                        className="max-w-[155px] rounded-lg border border-slate-200 bg-white px-2 py-2 text-xs font-medium text-slate-600 outline-none focus:border-blue-500"
                      >
                        <option value="team_member">Team Member</option>
                        <option value="project_manager">
                          Project Manager
                        </option>
                      </select>

                      <button
                        onClick={() =>
                          handleRemoveMember(
                            member._id,
                            member.user?.name || "this member"
                          )
                        }
                        className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                        title="Remove member"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        </div>

        {/* Role Information */}
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-slate-100 bg-white p-5">
            <div className="mb-2 flex items-center gap-2 text-blue-600">
              <ShieldCheck size={19} />
              <h3 className="font-semibold text-slate-800">
                Project Manager
              </h3>
            </div>
            <p className="text-sm leading-6 text-slate-500">
              Helps organise projects, coordinate work and manage assigned
              responsibilities.
            </p>
          </div>

          <div className="rounded-xl border border-slate-100 bg-white p-5">
            <div className="mb-2 flex items-center gap-2 text-indigo-600">
              <Users size={19} />
              <h3 className="font-semibold text-slate-800">
                Team Member
              </h3>
            </div>
            <p className="text-sm leading-6 text-slate-500">
              Collaborates on assigned projects and completes allocated tasks.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Team;
