"use client";

import { useState } from "react";
import Link from "next/link";
import { Eye, EyeOff, MessageCircle } from "lucide-react";

type AuthPageVariant = "login" | "register" | "forgot-password";

type AuthPageProps = {
  variant: AuthPageVariant;
};

const inputClassName =
  "mt-2 w-full rounded-xl border border-white/[0.08] bg-[#202522]/90 px-3.5 py-3 text-sm text-white outline-none transition placeholder:text-white/35 focus:border-[#697c69]/80 focus:ring-2 focus:ring-[#697c69]/20";

function PasswordField({
  id,
  label,
  autoComplete,
  visible,
  onToggle,
}: {
  id: string;
  label: string;
  autoComplete: string;
  visible: boolean;
  onToggle: () => void;
}) {
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium text-white/80">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          name={id}
          type={visible ? "text" : "password"}
          autoComplete={autoComplete}
          required
          className={`${inputClassName} pr-12`}
          placeholder="Enter your password"
        />
        <button
          type="button"
          onClick={onToggle}
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          className="absolute right-3 top-1/2 mt-1 -translate-y-1/2 rounded-md p-1 text-white/45 transition hover:text-white/80 focus-visible:outline-2 focus-visible:outline-[#a9c6ad]"
        >
          {visible ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    </div>
  );
}

function AuthPage({ variant }: AuthPageProps) {
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [confirmPasswordVisible, setConfirmPasswordVisible] = useState(false);

  const isLogin = variant === "login";
  const isRegister = variant === "register";
  const title = isLogin
    ? "Welcome back"
    : isRegister
      ? "Create your account"
      : "Forgot your password?";
  const description = isLogin
    ? "Sign in to pick up where your conversations left off."
    : isRegister
      ? "Join Monica and stay close to the people who matter."
      : "Enter your email and we'll help you get back into your account.";

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#090b0a] px-4 py-10 text-white sm:px-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 -top-40 h-96 w-96 rounded-full bg-[#697c69]/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-48 -right-32 h-[28rem] w-[28rem] rounded-full bg-[#697c69]/[0.07] blur-3xl"
      />

      <div className="relative w-full max-w-[440px]">
        <Link
          href="/"
          className="mb-7 inline-flex items-center gap-2.5 text-lg font-semibold tracking-tight text-white/90"
        >
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#697c69]/25 text-[#c5d3c5] ring-1 ring-white/[0.08]">
            <MessageCircle size={19} />
          </span>
          Monica
        </Link>

        <section className="rounded-2xl border border-white/[0.08] bg-[#111413]/95 p-6 shadow-2xl shadow-black/40 sm:p-8">
          <header className="mb-7">
            <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-[28px]">
              {title}
            </h1>
            <p className="mt-2 text-sm leading-6 text-white/55">{description}</p>
          </header>

          <form
            onSubmit={(event) => event.preventDefault()}
            className="space-y-5"
          >
            {isRegister && (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="firstName"
                    className="text-sm font-medium text-white/80"
                  >
                    First name
                  </label>
                  <input
                    id="firstName"
                    name="firstName"
                    type="text"
                    autoComplete="given-name"
                    required
                    className={inputClassName}
                    placeholder="First name"
                  />
                </div>
                <div>
                  <label
                    htmlFor="lastName"
                    className="text-sm font-medium text-white/80"
                  >
                    Last name
                  </label>
                  <input
                    id="lastName"
                    name="lastName"
                    type="text"
                    autoComplete="family-name"
                    required
                    className={inputClassName}
                    placeholder="Last name"
                  />
                </div>
              </div>
            )}

            <div>
              <label
                htmlFor="email"
                className="text-sm font-medium text-white/80"
              >
                Email address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                className={inputClassName}
                placeholder="you@example.com"
              />
            </div>

            {!variant.startsWith("forgot") && (
              <PasswordField
                id="password"
                label="Password"
                autoComplete={isLogin ? "current-password" : "new-password"}
                visible={passwordVisible}
                onToggle={() => setPasswordVisible((visible) => !visible)}
              />
            )}

            {isRegister && (
              <PasswordField
                id="confirmPassword"
                label="Confirm password"
                autoComplete="new-password"
                visible={confirmPasswordVisible}
                onToggle={() =>
                  setConfirmPasswordVisible((visible) => !visible)
                }
              />
            )}

            {isLogin && (
              <div className="flex items-center justify-between gap-3">
                <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm text-white/65">
                  <input
                    name="rememberMe"
                    type="checkbox"
                    className="h-4 w-4 rounded border-white/20 bg-[#202522] accent-[#697c69] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a9c6ad]"
                  />
                  Remember me
                </label>
                <Link
                  href="/forgot-password"
                  className="text-sm font-medium text-[#c5d3c5] transition hover:text-white"
                >
                  Forgot password?
                </Link>
              </div>
            )}

            {isRegister && (
              <label className="flex cursor-pointer items-start gap-2.5 text-sm leading-5 text-white/60">
                <input
                  name="terms"
                  type="checkbox"
                  required
                  className="mt-0.5 h-4 w-4 shrink-0 rounded border-white/20 bg-[#202522] accent-[#697c69] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a9c6ad]"
                />
                <span>
                  I agree to the{" "}
                  <span className="font-medium text-[#c5d3c5]">
                    Terms of Service
                  </span>{" "}
                  and{" "}
                  <span className="font-medium text-[#c5d3c5]">
                    Privacy Policy
                  </span>
                  .
                </span>
              </label>
            )}

            <button
              type="submit"
              className="w-full rounded-xl bg-[#697c69] px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-black/20 transition hover:bg-[#7b907b] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a9c6ad]"
            >
              {isLogin
                ? "Log in"
                : isRegister
                  ? "Create account"
                  : "Send reset instructions"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-white/55">
            {isLogin ? (
              <>
                Don&apos;t have an account?{" "}
                <Link
                  href="/register"
                  className="font-medium text-[#c5d3c5] transition hover:text-white"
                >
                  Sign up
                </Link>
              </>
            ) : isRegister ? (
              <>
                Already have an account?{" "}
                <Link
                  href="/login"
                  className="font-medium text-[#c5d3c5] transition hover:text-white"
                >
                  Log in
                </Link>
              </>
            ) : (
              <>
                Remembered your password?{" "}
                <Link
                  href="/login"
                  className="font-medium text-[#c5d3c5] transition hover:text-white"
                >
                  Back to login
                </Link>
              </>
            )}
          </p>
        </section>
      </div>
    </main>
  );
}

export default AuthPage;
