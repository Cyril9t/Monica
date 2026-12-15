import Link from "next/link";
import { Camera, MoreVertical, Search, UserRound } from "lucide-react";
import LogoutButton from "../Auth/LogoutButton";


const navs = [
  {
    name: "All"
  },
  {
    name: "Unread"
  },
  {
    name: "Favorite"
  },
  {
    name: "Groups"
  },
  {
    name: "New Contact"
  },
  {
    name: "Talking Stage"
  },
  {
    name: "Customers"
  }
]

interface HeaderProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
}

function Header({ searchQuery, onSearchChange }: HeaderProps) {
  return (
    <div className="mb-5 flex flex-col gap-5">
{/* header */}
      <div className="flex items-center">

        <div className="grow">
          <h1 className="text-4xl font-bold tracking-tight">Monica</h1>
          <p className="mt-1 text-xl text-white/45">Your conversations</p>
        </div>

        <div className="flex gap-2.5">
          <Link
            href="/profile"
            aria-label="Open profile"
            title="Profile"
            className="rounded-xl p-2.5 text-white/65 transition hover:bg-white/[0.07] hover:text-white focus-visible:outline-2 focus-visible:outline-[#a9c6ad]"
          >
            <UserRound size={26} />
          </Link>

          <button aria-label="New chat" className="rounded-xl p-2.5 text-white/65 transition hover:bg-white/[0.07] hover:text-white" >
            <Camera size={26} />
          </button>

          <button aria-label="More options" className="rounded-xl p-2.5 text-white/65 transition hover:bg-white/[0.07] hover:text-white">
            <MoreVertical size={26} />
          </button>

          <LogoutButton />
        </div>

      </div>
{/* search */}
    <div className="flex w-full items-center gap-2.5 rounded-xl border border-white/[0.06] bg-white/[0.04] px-3.5 py-2.5 transition focus-within:border-[#697c69]/60">
        <Search size={20} className="shrink-0 text-white/40" />
        <input
          type="search"
          placeholder="Search messages"
          aria-label="Search messages"
          value={searchQuery}
          onChange={(event) => onSearchChange(event.target.value)}
          className="w-full border-none bg-transparent text text-white outline-none placeholder:text-white/35"
        />
      </div>

{/* Nav tabs */}

<div className="flex w-full gap-1.5 overflow-x-auto pb-1 scrollbar-none">
  {navs.map((n, i) => {
    return <button key={i} className={`shrink-0 rounded-lg px-3 py-1.5 text-sm font-medium transition ${i === 0 ? "bg-[#697c69]/25 text-[#c5d3c5]" : "bg-white/[0.04] text-white/55 hover:bg-white/[0.08] hover:text-white/80"}`}>{n.name}</button>
  })}
    
</div>

    </div>
  );
}

export default Header;
