import { Phone, VideoIcon } from "lucide-react";
import { useMessage } from "../../Context/MessageProvider";

function Header() {
  const {friends} = useMessage()
  return (
    <header className="flex min-h-[82px] w-full shrink-0 items-center border-b border-white/10 px-2 py-3 sm:px-4">
      <div className="group flex min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-xl p-1 transition">
        <button aria-label="John Nolan avatar" className="relative shrink-0 rounded-full">
          <p className="grid h-12 w-12 place-items-center rounded-full bg-[#697c69]/25 text-lg font-semibold text-[#c5d3c5] ring-1 ring-white/[0.08]">
            {friends?.name[0] ?? "?"}
          </p>
        </button>
        <div className="min-w-0 flex-1">
          <p className="truncate text-base font-semibold text-white/90 sm:text-[17px]">
            {friends?.name ?? "Select a conversation"}
          </p>
          <p className="mt-0.5 flex items-center gap-1.5 text-xs text-white/50">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#8fa88f]" />
            Online
          </p>
        </div>
      </div>

      <div className="ml-2">
        <div title="Voice Call" className="flex gap-2.5">
          <button aria-label="Voice call" className="rounded-xl p-2.5 text-white/65 transition hover:bg-white/[0.07] hover:text-white" >
            <Phone size={20} />
          </button>

          <button title="Video call" aria-label="Video call" className="rounded-xl p-2.5 text-white/65 transition hover:bg-white/[0.07] hover:text-white">
            <VideoIcon size={20} />
          </button>
        </div>
      </div>
    </header>
  );
}

export default Header;
