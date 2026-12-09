import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import {  Paperclip, Send, Smile } from "lucide-react";
import ChatWallpaper from "./ChatWallpaper";
import DeliveryStatus from "./DeliveryStatus";
import { formatTime } from "./formatTime";
import { useMessage, type ChatMessage } from "../../Context/MessageProvider";

function UsersChat() {

  const {initialMessages, setInitialMessages, currentUserId, friends:selectedUser} = useMessage()
  const messages = selectedUser ? initialMessages.find((user) => user.id === selectedUser.id) ?? selectedUser : null;
  const [userMessage, setUserMessage] = useState("")
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    listRef.current?.scrollTo({
      top: listRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages]);



  function sendMessage(event: FormEvent<HTMLFormElement>) {

    event.preventDefault();
    const text = userMessage.trim();
    if (!text || !messages?.id) return;
    
const senderMessage: ChatMessage = {
    senderId: currentUserId,
    message: text,
    timestamp: new Date().toISOString(),
    time: new Date().toLocaleTimeString("en", {
        hour: "numeric",
        minute: "numeric"
    })
};

setInitialMessages(prev => 
  prev.map(user => user.id === messages.id ? {...user, message: [...user.message, senderMessage] } : user
    )
);
    setUserMessage("");
    if (fileInputRef.current) fileInputRef.current.value = "";
    requestAnimationFrame(() => {
      if (inputRef.current) inputRef.current.style.height = "auto";
      inputRef.current?.focus();
    });
  }

  function insertEmoji() {
    setUserMessage((value) => `${value}\u{1F642}`);
    inputRef.current?.focus();
  }



   

  return (
    <section className="relative isolate flex min-h-0 flex-1 flex-col overflow-hidden bg-[#111413]" aria-label={`Conversation with ${messages?.name ?? "selected contact"}`}>
      <ChatWallpaper />

      <div
        ref={listRef}
        className="relative z-10 min-h-0 flex-1 overflow-y-auto px-3 py-5 sm:px-6 sm:py-7 scrollbar-none"
        aria-live="polite"
        aria-relevant="additions"
      >
        <div className="mx-auto flex w-full  flex-col">
          {messages?.message?.map((message, index) => {
           
            const isOwn = message.senderId === currentUserId;
            
            const time = message.timestamp ? formatTime(message.timestamp) : message.time;
          
            return (
              <div
                key={index}
                className={`flex w-full ${isOwn ? "justify-end" : "justify-start"}`}
              >
                {!isOwn && (
                  <div className=" flex w-12 shrink-0 items-end sm:mr-3">
                      <span
                        role="img"
                        aria-label={`${messages.name}'s avatar`}
                        className="grid  h-11 w-11 place-items-center rounded-full bg-[#697c69]/30 text-sm font-semibold text-[#c5d3c5] ring-1 ring-white/[0.08]"
                      >
            {messages.name?.[0]}
                      </span>
                   
                  </div>
                )}
                            
                <div  
                  className={`max-w-[88%] min-w-0 rounded-3xl px-3.5 py-2.5 shadow-sm sm:max-w-[75%] sm:px-4 ${
                    isOwn
                      ? `bg-[#697c69]/35 text-white rounded-br-md mt-4`
                      : `border border-white/[0.06] bg-[#202522]/95 text-white/90  rounded-bl-md mt-4`
                  }`}
                >
                  {message.message && (
                    <p className="whitespace-pre-wrap break-words text-sm leading-relaxed sm:text-[15px]">
                      {message.message}
                    </p>
                  )}
                  
                  {(time || message.status) && (
                    <div className="mt-1.5 flex items-center justify-end gap-1.5">
                      {time && (
                        <time dateTime={message.timestamp} className="text-[10px] leading-none text-white/45">
                          {time}
                        </time>
                      )}
                       <DeliveryStatus status="read" />
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="relative z-10 border-t border-white/[0.08] bg-[#111413]/90 px-3 py-3 backdrop-blur-md sm:px-5 sm:py-4">
        <form onSubmit={sendMessage} className="mx-auto flex max-w-4xl items-end gap-2">
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
             
            aria-label="Choose an attachment"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="mb-1 grid h-10 w-10 shrink-0 place-items-center rounded-full text-white/55 transition-colors hover:bg-white/[0.07] hover:text-white active:bg-white/[0.12]"
            aria-label="Attach a file"
            title="Attach a file"
          >
            <Paperclip size={19} />
          </button>

          <div className="flex min-h-11 min-w-0 flex-1 items-end rounded-2xl border border-white/[0.08] bg-[#202522]/90 px-3 transition-colors focus-within:border-[#697c69]/65">
            <textarea
              ref={inputRef}
              onKeyDown={(event: KeyboardEvent<HTMLTextAreaElement>) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  event.currentTarget.form?.requestSubmit();
                }
              }}
              rows={1}
              placeholder="Type a message"
              value={userMessage}
  onChange={(e) => setUserMessage(e.target.value)}
              aria-label="Message"
              className="max-h-36 min-h-10 flex-1 resize-none bg-transparent py-2.5 text-sm leading-5 text-white outline-none placeholder:text-white/35"
            />
            <button
              type="button"
              onClick={insertEmoji}
              className="mb-1 ml-1 grid h-8 w-8 shrink-0 place-items-center rounded-full text-white/45 transition-colors hover:bg-white/[0.07] hover:text-white/80 active:bg-white/[0.12]"
              aria-label="Insert a smile emoji"
              title="Insert emoji"
            >
              <Smile size={18} />
            </button>
          </div>

          <button
            type="submit"
              disabled={!userMessage.trim()}
            className="mb-1 grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#697c69] text-white shadow-sm transition-colors hover:bg-[#7f947f] active:scale-95 active:bg-[#5d705d] disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:bg-[#697c69]"
            aria-label="Send message"
            title="Send message"
          >
            <Send size={17} className="translate-x-px" />
          </button>
        </form>
      </div>
    </section>
  );
}

export default UsersChat;
