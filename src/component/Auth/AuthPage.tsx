"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, MessageCircle } from "lucide-react";
import { ClipLoader } from "react-spinners";
import { toast } from "sonner";
import { useAuth } from "../../Context/AuthProvider";

type AuthPageVariant = "login" | "register" | "forgot-password";

type AuthPageProps = {
  variant: AuthPageVariant;
};

function getApiErrorMessage(payload: unknown): string | undefined {
  if (typeof payload !== "object" || payload === null) {
    return undefined;
  }

  if ("errors" in payload && typeof payload.errors === "object" && payload.errors !== null) {
    for (const errors of Object.values(payload.errors)) {
      if (Array.isArray(errors) && typeof errors[0] === "string") {
        return errors[0];
      }
    }
  }

  return "message" in payload && typeof payload.message === "string"
    ? payload.message
    : undefined;
}

function getAccessToken(payload: unknown): string | undefined {
  if (
    typeof payload === "object" &&
    payload !== null &&
    "accessToken" in payload &&
    typeof payload.accessToken === "string"
  ) {
    return payload.accessToken;
  }
}

const inputClassName =
  "mt-2 w-full rounded-xl border border-white/[0.08] bg-[#202522]/90 px-3.5 py-3 text-sm text-white outline-none transition placeholder:text-white/35 focus:border-[#697c69]/80 focus:ring-2 focus:ring-[#697c69]/20";

function PasswordField({
  id,
  label,
  autoComplete,
  visible,
  onToggle,
  minLength,
}: {
  id: string;
  label: string;
  autoComplete: string;
  visible: boolean;
  onToggle: () => void;
  minLength?: number;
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
          minLength={minLength}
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
  const router = useRouter();
  const { setAccessToken } = useAuth();
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [confirmPasswordVisible, setConfirmPasswordVisible] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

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

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isLogin && !isRegister) return;

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "");
    const password = String(formData.get("password") ?? "");

    if (
      isRegister &&
      password !== String(formData.get("confirmPassword") ?? "")
    ) {
      toast.error("Passwords do not match.");
      return;
    }

    const payload = isRegister
      ? {
          firstName: String(formData.get("firstName") ?? ""),
          lastName: String(formData.get("lastName") ?? ""),
          email,
          password,
        }
      : { email, password };

    setIsSubmitting(true);

    try {
      let response: Response;
      try {
        response = await fetch(`/api/auth/${isLogin ? "login" : "register"}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      } catch {
        toast.error("Unable to connect. Please check your connection and try again.");
        return;
      }

      let responseBody: unknown;
      try {
        responseBody = await response.json();
      } catch {
        toast.error("The server returned an unreadable response. Please try again.");
        return;
      }

      if (!response.ok) {
        toast.error(
          getApiErrorMessage(responseBody) ??
            `Request failed (${response.status}). Please try again.`,
        );
        return;
      }

      if (isLogin) {
        const accessToken = getAccessToken(responseBody);
        if (!accessToken) {
          toast.error("The login response did not include an access token.");
          return;
        }

        setAccessToken(accessToken);
        toast.success(
          getApiErrorMessage(responseBody) ?? "You are now signed in.",
        );
        router.replace("/");
      } else {
        toast.success(
          getApiErrorMessage(responseBody) ??
            "Your account has been created. You can now log in.",
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  }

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
            onSubmit={handleSubmit}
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
                minLength={isRegister ? 8 : undefined}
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
                minLength={8}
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
              disabled={isSubmitting}
              className="w-full rounded-xl bg-[#697c69] px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-black/20 transition hover:bg-[#7b907b] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a9c6ad] disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isSubmitting ? (
                <span className="inline-flex items-center gap-2">
                  <ClipLoader color="#ffffff" size={17} aria-label="Loading" />
                  {isLogin ? "Signing in..." : "Creating account..."}
                </span>
              ) : isLogin ? (
                "Log in"
              ) : isRegister ? (
                "Create account"
              ) : (
                "Send reset instructions"
              )}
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
