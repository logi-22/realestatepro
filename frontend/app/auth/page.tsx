
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  readStore,
  saveStore,
  ADMIN_EMAIL,
  ADMIN_PASSWORD,
  DemoUser,
} from "../../lib/demo";

export default function AuthPage() {
  const router = useRouter();

  const [mode, setMode] = useState("login");
  const [role, setRole] = useState("customer");

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
  });

  function update(e: any) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function submit(e: any) {
    e.preventDefault();

    const email = form.email.trim().toLowerCase();

    // ADMIN LOGIN
    if (role === "admin") {
      if (
        email === ADMIN_EMAIL &&
        form.password === ADMIN_PASSWORD
      ) {
        saveStore("rep_session", {
          name: "Administrator",
          email: ADMIN_EMAIL,
          role: "admin",
        });

        router.push("/admin");
      } else {
        alert("Invalid admin email or password");
      }
      return;
    }

    const users = readStore<DemoUser[]>("rep_users", []);

    // SIGN UP
    if (mode === "signup") {
      if (users.some((u) => u.email === email)) {
        alert("Email already registered");
        return;
      }

      const user: DemoUser = {
        id: Date.now().toString(),
        name: form.name,
        email,
        phone: form.phone,
        password: form.password,
        role: role as "customer" | "agent",
        approved: role === "customer",
        blocked: false,
      };

      saveStore("rep_users", [...users, user]);

      alert(
        role === "agent"
          ? "Registration successful. Wait for admin approval."
          : "Registration successful. Please login."
      );

      setMode("login");
      return;
    }

    // SIGN IN
    const user = users.find(
      (u) =>
        u.email === email &&
        u.password === form.password
    );

    if (!user) {
      alert("Invalid email or password");
      return;
    }

    if (user.blocked) {
      alert("Your account has been blocked by admin.");
      return;
    }

    if (user.role === "agent" && !user.approved) {
      alert("Your account is waiting for admin approval.");
      return;
    }

    saveStore("rep_session", {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    });

    router.push("/");
  }

  return (
    <main className="auth-page">
      <div className="auth-card">
        <h1>RealEstatePro</h1>
        <h2>
          {role === "admin"
            ? "Admin Login"
            : mode === "login"
            ? "Welcome Back"
            : "Create Account"}
        </h2>

        <div className="auth-roles">
          {["customer", "agent", "admin"].map((r) => (
            <button
              type="button"
              key={r}
              className={role === r ? "selected" : ""}
              onClick={() => {
                setRole(r);
                setMode("login");
              }}
            >
              {r === "agent"
                ? "Real Estate Person"
                : r === "admin"
                ? "Admin"
                : "Customer"}
            </button>
          ))}
        </div>

        {role !== "admin" && (
          <div className="auth-switch">
            <button
              type="button"
              onClick={() => setMode("login")}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setMode("signup")}
            >
              Sign Up
            </button>
          </div>
        )}

        <form onSubmit={submit}>
          {mode === "signup" && role !== "admin" && (
            <>
              <input
                name="name"
                placeholder="Full Name"
                value={form.name}
                onChange={update}
                required
              />
              <input
                name="phone"
                placeholder="Phone Number"
                value={form.phone}
                onChange={update}
                required
              />
            </>
          )}

          <input
            name="email"
            type="email"
            placeholder="Email Address"
            value={form.email}
            onChange={update}
            required
          />

          <input
            name="password"
            type="password"
            placeholder="Password"
            value={form.password}
            onChange={update}
            required
          />

          <button type="submit" className="auth-submit">
            {role === "admin"
              ? "Admin Login"
              : mode === "login"
              ? "Sign In"
              : "Create Account"}
          </button>
        </form>

        <button
          className="back-home"
          onClick={() => router.push("/")}
        >
          ← Back to Home
        </button>
      </div>
    </main>
  );
}
