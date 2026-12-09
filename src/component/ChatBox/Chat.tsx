import ChatWallpaper from "./ChatWallpaper";
import { MessageCircle } from "lucide-react";

function Chats() {
    return (
        <div className="relative isolate flex h-full min-h-[430px] w-full flex-1 flex-col overflow-hidden bg-[#111413]">
            <ChatWallpaper />
            <div className="relative z-10 grid min-h-0 flex-1 place-content-center px-6 py-16 text-center">
                <div className="mx-auto mb-5 grid h-16 w-16 place-items-center rounded-2xl border border-white/10 bg-black/20 text-[#c5d3c5] shadow-lg backdrop-blur-sm">
                    <MessageCircle size={28} strokeWidth={1.5} />
                </div>
                <h2 className="text-xl font-semibold tracking-tight text-white/90">Your conversations, together.</h2>
                <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-white/50">
                    Pick a conversation from your chats to get started.
                </p>
            </div>
        </div>
    );
}

export default Chats;
