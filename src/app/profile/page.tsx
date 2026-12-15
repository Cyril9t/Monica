"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Camera, LoaderCircle, Save } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "../../Context/AuthProvider";

type Profile = {
  firstName: string;
  lastName: string;
  email: string;
  avatarUrl: string | null;
  bio: string | null;
  phoneNumber: string | null;
};

type ProfilePayload = {
  profile?: Profile;
  message?: string;
};

const inputClassName =
  "mt-2 w-full rounded-xl border border-white/[0.08] bg-[#202522]/90 px-3.5 py-3 text-sm text-white outline-none transition placeholder:text-white/35 focus:border-[#697c69]/80 focus:ring-2 focus:ring-[#697c69]/20";

function getProfile(payload: unknown): Profile | undefined {
  if (
    typeof payload === "object" &&
    payload !== null &&
    "profile" in payload &&
    typeof payload.profile === "object" &&
    payload.profile !== null
  ) {
    const profile = payload.profile as Partial<Profile>;

    if (
      typeof profile.firstName === "string" &&
      typeof profile.lastName === "string" &&
      typeof profile.email === "string"
    ) {
      return {
        firstName: profile.firstName,
        lastName: profile.lastName,
        email: profile.email,
        avatarUrl: typeof profile.avatarUrl === "string" ? profile.avatarUrl : null,
        bio: typeof profile.bio === "string" ? profile.bio : null,
        phoneNumber:
          typeof profile.phoneNumber === "string" ? profile.phoneNumber : null,
      };
    }
  }
}

function getMessage(payload: unknown): string | undefined {
  if (
    typeof payload === "object" &&
    payload !== null &&
    "message" in payload &&
    typeof payload.message === "string"
  ) {
    return payload.message;
  }
}

export default function ProfilePage() {
  const router = useRouter();
  const { accessToken, isInitializing, clearSession } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (isInitializing) return;

    if (!accessToken) {
      router.replace("/login");
      return;
    }

    let active = true;

    async function loadProfile() {
      try {
        const response = await fetch("/api/profile", {
          headers: { Authorization: `Bearer ${accessToken}` },
          cache: "no-store",
        });
        const payload = (await response.json()) as ProfilePayload;

        if (response.status === 401) {
          clearSession();
          router.replace("/login");
          return;
        }

        if (!response.ok) {
          throw new Error(getMessage(payload) ?? "Unable to load your profile.");
        }

        const loadedProfile = getProfile(payload);
        if (!loadedProfile) {
          throw new Error("The server returned an invalid profile.");
        }

        if (active) {
          setProfile(loadedProfile);
        }
      } catch (error) {
        if (active) {
          toast.error(
            error instanceof Error ? error.message : "Unable to load your profile.",
          );
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    void loadProfile();

    return () => {
      active = false;
    };
  }, [accessToken, clearSession, isInitializing, router]);

  function updateField(field: keyof Profile, value: string) {
    setProfile((current) =>
      current ? { ...current, [field]: value || null } : current,
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!profile || !accessToken) return;

    setIsSaving(true);

    try {
      const response = await fetch("/api/profile", {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          firstName: profile.firstName,
          lastName: profile.lastName,
          avatarUrl: profile.avatarUrl ?? "",
          bio: profile.bio,
          phoneNumber: profile.phoneNumber,
        }),
      });
      const payload = (await response.json()) as ProfilePayload;

      if (response.status === 401) {
        clearSession();
        router.replace("/login");
        return;
      }

      if (!response.ok) {
        throw new Error(getMessage(payload) ?? "Unable to update your profile.");
      }

      const updatedProfile = getProfile(payload);
      if (!updatedProfile) {
        throw new Error("The server returned an invalid profile.");
      }

      setProfile(updatedProfile);
      toast.success(getMessage(payload) ?? "Profile updated.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Unable to update your profile.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  if (isInitializing || isLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#090b0a]">
        <LoaderCircle className="animate-spin text-[#a9c6ad]" size={32} />
        <span className="sr-only">Loading profile</span>
      </main>
    );
  }

  if (!profile) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#090b0a] px-4">
        <div className="text-center">
          <p className="text-white/65">Your profile could not be loaded.</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-4 rounded-xl bg-[#697c69] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#7e947f]"
          >
            Try again
          </button>
        </div>
      </main>
    );
  }

  const initials =
    `${profile.firstName.charAt(0)}${profile.lastName.charAt(0)}`.toUpperCase();

  return (
    <main className="min-h-screen bg-[#090b0a] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-lg text-sm text-white/55 transition hover:text-white focus-visible:outline-2 focus-visible:outline-[#a9c6ad]"
        >
          <ArrowLeft size={18} />
          Back to messages
        </Link>

        <div className="mt-8 overflow-hidden rounded-2xl border border-white/[0.08] bg-[#111411] shadow-2xl">
          <div className="border-b border-white/[0.08] bg-gradient-to-r from-[#697c69]/25 to-transparent px-6 py-8 sm:px-8">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <div className="flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-[#a9c6ad]/40 bg-[#202522] text-2xl font-semibold text-[#dce6dc]">
                {profile.avatarUrl ? (
                  <img
                    src={profile.avatarUrl}
                    alt={`${profile.firstName} ${profile.lastName}`}
                    className="size-full object-cover"
                  />
                ) : (
                  initials
                )}
              </div>
              <div>
                <h1 className="text-3xl font-bold tracking-tight">
                  {profile.firstName} {profile.lastName}
                </h1>
                <p className="mt-1 text-sm text-white/50">{profile.email}</p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6 px-6 py-8 sm:px-8">
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="text-sm font-medium text-white/80">
                First name
                <input
                  type="text"
                  value={profile.firstName}
                  onChange={(event) => updateField("firstName", event.target.value)}
                  maxLength={100}
                  required
                  className={inputClassName}
                />
              </label>

              <label className="text-sm font-medium text-white/80">
                Last name
                <input
                  type="text"
                  value={profile.lastName}
                  onChange={(event) => updateField("lastName", event.target.value)}
                  maxLength={100}
                  required
                  className={inputClassName}
                />
              </label>
            </div>

            <label className="block text-sm font-medium text-white/80">
              Email
              <input
                type="email"
                value={profile.email}
                disabled
                className={`${inputClassName} cursor-not-allowed opacity-55`}
              />
            </label>

            <label className="block text-sm font-medium text-white/80">
              Profile image URL
              <div className="relative">
                <Camera
                  size={18}
                  className="pointer-events-none absolute left-3.5 top-[calc(50%+4px)] -translate-y-1/2 text-white/35"
                />
                <input
                  type="url"
                  value={profile.avatarUrl ?? ""}
                  onChange={(event) => updateField("avatarUrl", event.target.value)}
                  maxLength={2048}
                  placeholder="https://example.com/avatar.jpg"
                  className={`${inputClassName} pl-10`}
                />
              </div>
            </label>

            <label className="block text-sm font-medium text-white/80">
              Phone number
              <input
                type="tel"
                value={profile.phoneNumber ?? ""}
                onChange={(event) => updateField("phoneNumber", event.target.value)}
                maxLength={32}
                placeholder="+1 555 000 0000"
                className={inputClassName}
              />
            </label>

            <label className="block text-sm font-medium text-white/80">
              Bio
              <textarea
                value={profile.bio ?? ""}
                onChange={(event) => updateField("bio", event.target.value)}
                maxLength={500}
                rows={4}
                placeholder="Tell people a little about yourself"
                className={`${inputClassName} resize-none`}
              />
              <span className="mt-1 block text-right text-xs text-white/35">
                {profile.bio?.length ?? 0}/500
              </span>
            </label>

            <div className="flex justify-end border-t border-white/[0.08] pt-6">
              <button
                type="submit"
                disabled={isSaving}
                className="inline-flex items-center gap-2 rounded-xl bg-[#697c69] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#7e947f] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSaving ? (
                  <LoaderCircle size={18} className="animate-spin" />
                ) : (
                  <Save size={18} />
                )}
                {isSaving ? "Saving..." : "Save changes"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}
