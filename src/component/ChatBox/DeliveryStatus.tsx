import { Check, CheckCheck } from "lucide-react";
import type { ChatMessage } from "../../Context/MessageProvider";

export default function DeliveryStatus({ status }: { status: ChatMessage["status"] }) {
  if (status !== "sent" && status !== "delivered" && status !== "read") return null;

  const isRead = status === "read";
  const Icon = status === "sent" ? Check : CheckCheck;

  return (
    <span
      aria-label={isRead ? "Read" : status === "delivered" ? "Delivered" : "Sent"}
      title={isRead ? "Read" : status === "delivered" ? "Delivered" : "Sent"}
      className={isRead ? "text-[#a9c6ad]" : "text-white/55"}
    >
      <Icon aria-hidden="true" size={14} strokeWidth={2} />
    </span>
  );
}
