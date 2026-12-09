"use client";

import { createContext, useContext, useState, type Dispatch, type ReactNode, type SetStateAction } from "react";

export interface ChatMessage {
  senderId: string;
  message: string;
  time?: string;
  timestamp?: string;
  status?: "sent" | "delivered" | "read";
}

export interface ChatContact {
  id: string;
  name: string;
  message: ChatMessage[];
}

interface MessageContextValue {
  initialMessages: ChatContact[];
  setInitialMessages: Dispatch<SetStateAction<ChatContact[]>>;
  currentUserId: string;
  setFriends: Dispatch<SetStateAction<ChatContact | null>>;
  friends: ChatContact | null;
  startMessage: boolean;
  setStartMessage: Dispatch<SetStateAction<boolean>>;
}

const currentUserId = "me";

const initialChatContacts: ChatContact[] = [
  {
    id: "nolan-west",
    name: "Nolan West",
    message: [
      { senderId: "senderr", message: "Hello", time: "10:30 AM" },
      { senderId: "senderr", message: "wassup", time: "10:31 AM" },
      { senderId: "senderr", message: "friends.name[0]friends.name[0]friends.name[0]friends.name[0]friends.name[0]", time: "10:32 AM" },
    ],
  },
  {
    id: "joe-donal",
    name: "Joe Donal",
    message: [{ senderId: "senderr", message: "explicabo adipisci laborum. Suscipit a, iure eveniet sit distinctio laudantium obcaecati!", time: "9:15 AM" }],
  },
  {
    id: "sgt-grey",
    name: "Sgt Grey",
    message: [{ senderId: "senderr", message: "ipsum dolor sit amet consectetur, adipisicing elit. Ea, dolores quas expedita at,", time: "Yesterday" }],
  },
  {
    id: "talia-chen",
    name: "Talia Chen",
    message: [{ senderId: "senderr", message: "quos molestiae sit natus placeat, officia", time: "Yesterday" }],
  },
];

const Message = createContext<MessageContextValue | undefined>(undefined);

export function MessageProvider({ children }: { children: ReactNode }) {
  const [friends, setFriends] = useState<ChatContact | null>(null);
  const [initialMessages, setInitialMessages] = useState(initialChatContacts);
  const [startMessage, setStartMessage] = useState(false);

  return (
    <Message.Provider value={{ initialMessages, setInitialMessages, currentUserId, setFriends, friends, startMessage, setStartMessage }}>
      {children}
    </Message.Provider>
  );
}

export function useMessage(): MessageContextValue {
  const messageContext = useContext(Message);
  if (!messageContext) throw new Error("Components must be a child of MessageProvider");
  return messageContext;
}
