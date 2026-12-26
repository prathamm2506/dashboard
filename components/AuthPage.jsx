"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { hasSupabaseConfig, supabase } from "@/lib/supabase";

function BrandMark() {
  return <span className="auth-mark" aria-hidden="true" />;
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="m5 12 4 4L19 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function AuthPage({ mode }) {
  const router = useRouter();
  const isSignup = mode === "signup";
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    if (!hasSupabaseConfig) {
      setMessage("Supabase is not configured. Add the public project URL and anon key to .env.local.");
      return;
    }
    setBusy(true);
    setMessage("");
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") || "").trim();
    const password = String(form.get("password") || "");
    let result;
    try {
      result = isSignup
        ? await supabase.auth.signUp({
            email,
            password,
            options: { data: { full_name: String(form.get("name") || "").trim() } },
          })
        : await supabase.auth.signInWithPassword({ email, password });
    } catch (error) {
      setBusy(false);
      setMessage(error instanceof Error ? error.message : "Unable to connect to Supabase.");
      return;
    }
    setBusy(false);
    if (result.error) {
      setMessage(result.error.message);
      return;
    }
    if (isSignup && !result.data.session) {
      setMessage("Account created. Check your email to confirm the address, then sign in.");
      return;
    }
    router.replace("/");
  }

  return (
    <main className="auth-screen">
      <section className="auth-main">
        <Link className="auth-brand" href="/" aria-label="Sales Dashboard home">
          <BrandMark />
          <span>northstar<span className="auth-brand-dot">.</span></span>
        </Link>

        <div className="auth-card-wrap">
          <div className="auth-heading">
            <div className="auth-eyebrow"><span /> SALES WORKSPACE</div>
            <h1>{isSignup ? "Create your account" : "Welcome back"}</h1>
            <p>{isSignup ? "Start making clearer decisions with your sales data." : "Sign in to pick up where your team left off."}</p>
          </div>

          <form className="auth-form" onSubmit={handleSubmit}>
            {isSignup && (
              <label className="auth-field">
                <span>Full name</span>
                <input autoComplete="name" name="name" placeholder="Jordan Lee" required />
              </label>
            )}
            <label className="auth-field">
              <span>Work email</span>
              <input autoComplete="email" name="email" type="email" placeholder="you@company.com" required />
            </label>
            <label className="auth-field">
              <span>Password</span>
              <span className="auth-password-wrap">
                <input autoComplete={isSignup ? "new-password" : "current-password"} name="password" type={showPassword ? "text" : "password"} placeholder={isSignup ? "At least 8 characters" : "Enter your password"} minLength={8} required />
                <button type="button" className="auth-show-password" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Hide password" : "Show password"}>
                  {showPassword ? "Hide" : "Show"}
                </button>
              </span>
            </label>

            {isSignup ? (
              <label className="auth-consent">
                <input type="checkbox" required />
                <span>I agree to the <a href="#terms">Terms of Service</a> and <a href="#privacy">Privacy Policy</a>.</span>
              </label>
            ) : (
              <div className="auth-options">
                <label className="auth-consent"><input type="checkbox" name="remember" /><span>Remember me</span></label>
                <a href="mailto:support@example.com?subject=Password%20reset">Forgot password?</a>
              </div>
            )}

            {message && <p className="auth-message" role="status">{message}</p>}
            <button type="submit" className="auth-submit" disabled={busy}>{busy ? "Please wait…" : isSignup ? "Create account" : "Sign in"}<span aria-hidden="true">↗</span></button>
          </form>

          <p className="auth-switch">
            {isSignup ? "Already have an account?" : "New to Northstar?"}{" "}
            <Link href={isSignup ? "/login" : "/signup"}>{isSignup ? "Sign in" : "Create an account"}</Link>
          </p>
        </div>

        <p className="auth-copyright">© 2026 Northstar Sales. All rights reserved.</p>
      </section>

      <aside className="auth-aside" aria-label="Sales dashboard highlights">
        <div className="auth-aside-top"><BrandMark /><span>Sales, in sync.</span></div>
        <div className="auth-quote">
          <div className="auth-quote-icon"><CheckIcon /></div>
          <p>One clear view of every order, opportunity, and customer.</p>
          <span>Everything your team needs to move forward.</span>
        </div>
        <div className="auth-preview" aria-hidden="true">
          <div className="auth-preview-head"><span>Revenue overview</span><span className="auth-preview-period">This month⌄</span></div>
          <div className="auth-preview-number">$48,290 <span>↗ 12.8%</span></div>
          <div className="auth-preview-caption">vs. previous month</div>
          <div className="auth-preview-chart">
            {[32, 48, 39, 61, 50, 72, 58, 84, 66, 94, 74, 100].map((height, index) => <i key={index} style={{ height: `${height}%` }} />)}
          </div>
          <div className="auth-preview-labels"><span>01</span><span>08</span><span>15</span><span>22</span><span>30</span></div>
        </div>
        <div className="auth-aside-foot"><span>01 — 03</span><span>Built for growing teams</span></div>
      </aside>
    </main>
  );
}
