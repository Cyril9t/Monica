"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { ClipLoader } from "react-spinners";
import { toast } from "sonner";
import { useAuth } from "../../Context/AuthProvider";
import { apiFetch } from "@/lib/api";

function getResponseMessage(payload: unknown): string | undefined {
  if (
    typeof payload === "object" &&
    payload !== null &&
    "message" in payload &&
    typeof payload.message === "string"
  ) {
    return payload.message;
  }
}

export default function LogoutButton() {
  const router = useRouter();
  const { clearSession } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  async function handleLogout() {
    setIsLoggingOut(true);

    try {
      let response: Response;
      try {
        response = await apiFetch("/api/auth/logout", { method: "POST" });
      } catch {
        toast.error("Unable to connect. Please try again.");
        return;
      }

      let responseBody: unknown;
      try {
        responseBody = await response.json();
      } catch {
        toast.error(
          "The server returned an unreadable response. Please try again.",
        );
        return;
      }

      console.log("Logout server response:", {
        status: response.status,
        body: responseBody,
      });

      const message = getResponseMessage(responseBody);
      if (!response.ok) {
        toast.error(message ?? "Unable to log out. Please try again.");
        return;
      }

      clearSession();
      toast.success(message ?? "You have been logged out.");
      router.replace("/login");
    } finally {
      setIsLoggingOut(false);
    }
  }

  return (
    <button
      type="button"
      title="Log out"
      aria-label="Log out"
      aria-busy={isLoggingOut}
      disabled={isLoggingOut}
      onClick={handleLogout}
      className="rounded-xl p-2.5 text-white/65 transition hover:bg-white/[0.07] hover:text-white focus-visible:outline-2 focus-visible:outline-[#a9c6ad] disabled:cursor-not-allowed disabled:opacity-60"
    >
      {isLoggingOut ? (
        <ClipLoader color="#ffffff" size={19} aria-label="Logging out" />
      ) : (
        <LogOut size={20} />
      )}
    </button>
  );
}
