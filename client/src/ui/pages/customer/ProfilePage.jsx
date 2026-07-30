import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import { changePassword, updateProfile } from "../../../api/users";

export default function ProfilePage() {
  const { user, deleteAccount } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState({ name: user?.name || "", email: user?.email || "" });
  const [pwd, setPwd] = useState({ old_password: "", new_password: "" });
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [deletePassword, setDeletePassword] = useState("");
  const [deleteErr, setDeleteErr] = useState("");
  const [deleting, setDeleting] = useState(false);

  async function saveProfile(e) {
    e.preventDefault();
    setMsg("");
    setErr("");
    try {
      await updateProfile(profile);
      setMsg("Profile updated.");
    } catch (e2) {
      setErr(e2?.response?.data?.message || "Update failed");
    }
  }

  async function savePassword(e) {
    e.preventDefault();
    setMsg("");
    setErr("");
    try {
      await changePassword(pwd);
      setPwd({ old_password: "", new_password: "" });
      setMsg("Password updated.");
    } catch (e2) {
      setErr(e2?.response?.data?.message || "Password update failed");
    }
  }

  async function handleDeleteAccount(e) {
    e.preventDefault();
    setDeleteErr("");
    if (!deletePassword) {
      setDeleteErr("Enter your password to confirm.");
      return;
    }
    if (!confirm("This will permanently delete your account. Are you sure?")) return;

    setDeleting(true);
    try {
      await deleteAccount(deletePassword);
      navigate("/");
    } catch (e2) {
      setDeleteErr(e2?.response?.data?.message || "Account deletion failed");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      <div className="rounded border bg-white p-6">
        <h1 className="text-lg font-semibold">Profile</h1>
        <form onSubmit={saveProfile} className="mt-4 space-y-3">
          <div>
            <label className="text-xs text-gray-600">Name</label>
            <input className="mt-1 w-full rounded border px-3 py-2 text-sm" value={profile.name} onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))} />
          </div>
          <div>
            <label className="text-xs text-gray-600">Email</label>
            <input className="mt-1 w-full rounded border px-3 py-2 text-sm" value={profile.email} onChange={(e) => setProfile((p) => ({ ...p, email: e.target.value }))} />
          </div>
          <button className="rounded-2xl px-4 py-2 text-sm text-white ss-btn-primary">Save</button>
        </form>
      </div>

      <div className="rounded border bg-white p-6">
        <h2 className="text-lg font-semibold">Change Password</h2>
        <form onSubmit={savePassword} className="mt-4 space-y-3">
          <div>
            <label className="text-xs text-gray-600">Old Password</label>
            <input type="password" className="mt-1 w-full rounded border px-3 py-2 text-sm" value={pwd.old_password} onChange={(e) => setPwd((p) => ({ ...p, old_password: e.target.value }))} />
          </div>
          <div>
            <label className="text-xs text-gray-600">New Password</label>
            <input type="password" className="mt-1 w-full rounded border px-3 py-2 text-sm" value={pwd.new_password} onChange={(e) => setPwd((p) => ({ ...p, new_password: e.target.value }))} />
          </div>
          <button className="rounded-2xl px-4 py-2 text-sm text-white ss-btn-primary">Update Password</button>
        </form>
      </div>

      {msg || err ? (
        <div className="md:col-span-2 rounded border bg-white p-4 text-sm">
          {msg ? <div className="text-green-700">{msg}</div> : null}
          {err ? <div className="text-red-700">{err}</div> : null}
        </div>
      ) : null}

      <div className="md:col-span-2 rounded border border-red-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-red-700">Danger Zone</h2>
        <p className="mt-1 text-sm text-gray-600">
          Deleting your account is permanent. You'll be logged out and won't be able to sign back in with these credentials.
        </p>
        <form onSubmit={handleDeleteAccount} className="mt-4 max-w-sm space-y-3">
          <div>
            <label className="text-xs text-gray-600">Confirm Password</label>
            <input
              type="password"
              className="mt-1 w-full rounded border px-3 py-2 text-sm"
              value={deletePassword}
              onChange={(e) => setDeletePassword(e.target.value)}
            />
          </div>
          {deleteErr ? <div className="text-sm text-red-700">{deleteErr}</div> : null}
          <button
            type="submit"
            disabled={deleting}
            className="rounded-2xl bg-red-600 px-4 py-2 text-sm text-white disabled:opacity-60"
          >
            {deleting ? "Deleting..." : "Delete My Account"}
          </button>
        </form>
      </div>
    </div>
  );
}
