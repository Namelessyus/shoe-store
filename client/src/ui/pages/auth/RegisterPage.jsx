import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await register(form);
      navigate("/", { replace: true });
    } catch (err) {
      setError(err?.response?.data?.message || "Registration failed");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-linen px-4 flex items-center justify-center">
      <div className="w-full max-w-md rounded-2xl border border-paleslate bg-white/70 backdrop-blur-sm p-6">
        <h1 className="text-xl font-semibold">Register</h1>
        <p className="mt-1 text-sm text-gray-600">Create a customer account.</p>
        <form onSubmit={onSubmit} className="mt-4 space-y-3">
          <div>
            <label className="text-sm text-gray-700">Name</label>
            <input
              className="mt-1 w-full rounded-xl border border-paleslate bg-white/60 px-3 py-2"
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              required
            />
          </div>
          <div>
            <label className="text-sm text-gray-700">Email</label>
            <input
              className="mt-1 w-full rounded-xl border border-paleslate bg-white/60 px-3 py-2"
              value={form.email}
              onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
              type="email"
              required
            />
          </div>
          <div>
            <label className="text-sm text-gray-700">Password</label>
            <input
              className="mt-1 w-full rounded-xl border border-paleslate bg-white/60 px-3 py-2"
              value={form.password}
              onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
              type="password"
              required
            />
          </div>
          {error ? <div className="rounded-xl border border-red-200 bg-red-50 p-2 text-sm text-red-700">{error}</div> : null}
          <button disabled={submitting} className="w-full rounded-xl px-3 py-2 text-white transition disabled:opacity-60 ss-btn-primary">
            {submitting ? "Creating..." : "Register"}
          </button>
        </form>
        <div className="mt-4 text-sm text-gray-600">
          Already have an account?{" "}
          <Link to="/login" className="text-slateblue font-semibold underline">
            Login
          </Link>
        </div>
      </div>
    </div>
  );
}
