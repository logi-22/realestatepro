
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
  const [showPassword, setShowPassword] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
  });

  function update(e: React.ChangeEvent<HTMLInputElement>) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function submit(e: React.FormEvent<HTMLFormElement>) {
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

      {/* LEFT PROPERTY SHOWCASE */}
      <section className="auth-showcase">
        <div className="showcase-overlay">

          <a href="/" className="auth-brand">
            RealEstate<span>Pro</span>
          </a>

          <div className="showcase-content">
            <span className="showcase-label">
              FIND YOUR PLACE IN THE WORLD
            </span>

            <h1>
              Discover a Place
              <br />
              You'll <span>Love to Call Home.</span>
            </h1>

            <p>
              Explore exceptional properties, connect with
              trusted real estate professionals and make
              your next move with confidence.
            </p>

            <div className="showcase-features">
              <div>
                <span>✓</span>
                Verified Properties
              </div>
              <div>
                <span>✓</span>
                Trusted Professionals
              </div>
              <div>
                <span>✓</span>
                Hassle-free Enquiries
              </div>
            </div>
          </div>

          <div className="showcase-bottom">
            <span>YOUR DREAM PROPERTY STARTS HERE</span>
            <span>© 2026 RealEstatePro</span>
          </div>

        </div>
      </section>

      {/* RIGHT LOGIN SECTION */}
      <section className="auth-form-section">

        <div className="auth-card">

          <div className="auth-mobile-brand">
            RealEstate<span>Pro</span>
          </div>

          <div className="auth-heading">
            <span className="auth-eyebrow">
              {role === "admin"
                ? "ADMINISTRATION"
                : mode === "login"
                ? "WELCOME BACK"
                : "JOIN OUR COMMUNITY"}
            </span>

            <h2>
              {role === "admin"
                ? "Admin Login"
                : mode === "login"
                ? "Welcome Back!"
                : "Create Your Account"}
            </h2>

            <p>
              {role === "admin"
                ? "Sign in to manage your real estate platform."
                : mode === "login"
                ? "Sign in to continue your property journey."
                : "Create an account and discover new opportunities."}
            </p>
          </div>

          {/* ROLE SELECTOR */}
          <div className="auth-role-section">
            <label>CONTINUE AS</label>

            <div className="auth-roles">
              {["customer", "agent", "admin"].map((r) => (
                <button
                  type="button"
                  key={r}
                  className={role === r ? "selected" : ""}
                  onClick={() => {
                    setRole(r);
                    setMode("login");
                    setShowPassword(false);
                  }}
                >
                  <span className="role-icon">
                    {r === "customer"
                      ? "⌂"
                      : r === "agent"
                      ? "▥"
                      : "♙"}
                  </span>

                  <span>
                    {r === "customer"
                      ? "Customer"
                      : r === "agent"
                      ? "Agent"
                      : "Admin"}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* LOGIN / SIGNUP SWITCH */}
          {role !== "admin" && (
            <div className="auth-switch">
              <button
                type="button"
                className={mode === "login" ? "active" : ""}
                onClick={() => setMode("login")}
              >
                Sign In
              </button>

              <button
                type="button"
                className={mode === "signup" ? "active" : ""}
                onClick={() => setMode("signup")}
              >
                Sign Up
              </button>
            </div>
          )}

          {/* FORM */}
          <form className="auth-form" onSubmit={submit}>

            {mode === "signup" && role !== "admin" && (
              <>
                <div className="auth-field">
                  <label>Full Name</label>
                  <input
                    name="name"
                    type="text"
                    placeholder="Enter your full name"
                    value={form.name}
                    onChange={update}
                    required
                  />
                </div>

                <div className="auth-field">
                  <label>Phone Number</label>
                  <input
                    name="phone"
                    type="tel"
                    placeholder="Enter your phone number"
                    value={form.phone}
                    onChange={update}
                    required
                  />
                </div>
              </>
            )}

            <div className="auth-field">
              <label>Email Address</label>
              <input
                name="email"
                type="email"
                placeholder="Enter your email address"
                value={form.email}
                onChange={update}
                required
              />
            </div>

            <div className="auth-field">
              <label>Password</label>

              <div className="password-wrapper">
                <input
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={update}
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <button type="submit" className="auth-submit">
              {role === "admin"
                ? "Sign In to Admin Panel"
                : mode === "login"
                ? "Sign In to Your Account"
                : "Create Your Account"}

              <span>→</span>
            </button>

          </form>

          <div className="auth-security">
            <span>♧</span>
            Your information is protected and secure.
          </div>

          <button
            type="button"
            className="back-home"
            onClick={() => router.push("/")}
          >
            ← Back to Home
          </button>

        </div>

      </section>

    </main>
  );
}
