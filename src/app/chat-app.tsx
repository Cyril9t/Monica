"use client";

import Home from "../component/Home.jsx/Home";
import { MessageProvider } from "../Context/MessageProvider";

export default function ChatApp() {
  return (
    <MessageProvider>
      <Home />
    </MessageProvider>
  );
}
