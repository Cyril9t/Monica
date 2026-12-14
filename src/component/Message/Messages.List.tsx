import { useEffect, useState, type FormEvent, type MouseEvent } from "react";
import { MessageSquarePlus, X } from "lucide-react";
import { useMessage, type ChatContact } from "../../Context/MessageProvider";


// const initialMessageList = [
//     {
//         name: "Nolan",
//         message: "Lorem ipsum dolor sit amet consectetur adipisicing elit. Animi iure cum, rerum assumenda fugiat voluptates "
//     },
//     {
//         name: "Officer West",
//         message: "Lorem ipsum dolor sit amet consectetur adipisicing elit. Animi iure cum, rerum assumenda fugiat voluptates "
//     },
//     {
//         name: "Lucy Chen",
//         message: "consectetur adipisicing elit. Animi iure cum, rerum assumenda fugiat voluptates "
//     },
//     {
//         name: "Sgt Gray",
//         message: " dolor sit amet consectetur adipisicing elit. Animi iure cum, rerum assumenda fugiat voluptates "
//     },
//     {
//         name: "Talia Lopez",
//         message: "Animi iure cum, rerum assumenda fugiat voluptates "
//     },
//     {
//         name: "Talia Lopez",
//         message: "Animi iure cum, rerum assumenda fugiat voluptates "
//     },
//     {
//         name: "Talia Lopez",
//         message: "Animi iure cum, rerum assumenda fugiat voluptates "
//     },
//     {
//         name: "Talia Lopez",
//         message: "Animi iure cum, rerum assumenda fugiat voluptates "
//     },
//     {
//         name: "Talia Lopez",
//         message: "Animi iure cum, rerum assumenda fugiat voluptates "
//     },
//     {
//         name: "Talia Lopez",
//         message: "Animi iure cum, rerum assumenda fugiat voluptates "
//     },
//     {
//         name: "Talia Lopez",
//         message: "Animi iure cum, rerum assumenda fugiat voluptates "
//     },
//     {
//         name: "Talia Lopez",
//         message: "Animi iure cum, rerum assumenda fugiat voluptates "
//     },
//     {
//         name: "Talia Lopez",
//         message: "Animi iure cum, rerum assumenda fugiat voluptates "
//     },
//     {
//         name: "Talia Lopez",
//         message: "Animi iure cum, rerum assumenda fugiat voluptates "
//     },
//     {
//         name: "Talia Lopez",
//         message: "Animi iure cum, rerum assumenda fugiat voluptates "
//     },
//     {
//         name: "Talia Lopez",
//         message: "Animi iure cum, rerum assumenda fugiat voluptates "
//     },
//     {
//         name: "Talia Lopez",
//         message: "Animi iure cum, rerum assumenda fugiat voluptates "
//     },
//     {
//         name: "Talia Lopez",
//         message: "Animi iure cum, rerum assumenda fugiat voluptates "
//     },
//     {
//         name: "Talia Lopez",
//         message: "Animi iure cum, rerum assumenda fugiat voluptates "
//     },
//     {
//         name: "Talia Lopez",
//         message: "Animi iure cum, rerum assumenda fugiat voluptates "
//     },
//     {
//         name: "Talia Lopez",
//         message: "Animi iure cum, rerum assumenda fugiat voluptates "
//     },
//     {
//         name: "Talia Lopez",
//         message: "Animi iure cum, rerum assumenda fugiat voluptates "
//     },
//     {
//         name: "Talia Lopez",
//         message: "Animi iure cum, rerum assumenda fugiat voluptates "
//     },
//     {
//         name: "Talia Lopez",
//         message: "Animi iure cum, rerum assumenda fugiat voluptates "
//     },
//     {
//         name: "Talia Lopez",
//         message: "Animi iure cum, rerum assumenda fugiat voluptates "
//     },
//     {
//         name: "Talia Lopez",
//         message: "Animi iure cum, rerum assumenda fugiat voluptates "
//     },
//     {
//         name: "Talia Lopez",
//         message: "Animi iure cum, rerum assumenda fugiat voluptates "
//     },
//     {
//         name: "Talia Lopez",
//         message: "Animi iure cum, rerum assumenda fugiat voluptates "
//     },
//     {
//         name: "Talia Lopez",
//         message: "Animi iure cum, rerum assumenda fugiat voluptates "
//     },
//     {
//         name: "Talia Lopez",
//         message: "Animi iure cum, rerum assumenda fugiat voluptates "
//     },
//     {
//         name: "Talia Lopez",
//         message: "Animi iure cum, rerum assumenda fugiat voluptates "
//     },
//     {
//         name: "Talia Lopez",
//         message: "Animi iure cum, rerum assumenda fugiat voluptates "
//     },
//     {
//         name: "Talia Lopez",
//         message: "Animi iure cum, rerum assumenda fugiat voluptates "
//     },
//     {
//         name: "Talia Lopez",
//         message: "Animi iure cum, rerum assumenda fugiat voluptates "
//     },
//     {
//         name: "Talia Lopez",
//         message: "Animi iure cum, rerum assumenda fugiat voluptates "
//     },
//     {
//         name: "Talia Lopez",
//         message: "Animi iure cum, rerum assumenda fugiat voluptates "
//     },
//     {
//         name: "Talia Lopez",
//         message: "Animi iure cum, rerum assumenda fugiat voluptates "
//     },
//     {
//         name: "Talia Lopez",
//         message: "Animi iure cum, rerum assumenda fugiat voluptates "
//     },
//     {
//         name: "Talia Lopez",
//         message: "Animi iure cum, rerum assumenda fugiat voluptates "
//     },
//     {
//         name: "Talia Lopez",
//         message: "Animi iure cum, rerum assumenda fugiat voluptates "
//     },
//     {
//         name: "Talia Lopez",
//         message: "Animi iure cum, rerum assumenda fugiat voluptates "
//     },
//     {
//         name: "Talia Lopez",
//         message: "Animi iure cum, rerum assumenda fugiat voluptates "
//     },
//     {
//         name: "Talia Lopez",
//         message: "Animi iure cum, rerum assumenda fugiat voluptates "
//     },
    
// ]


function Messages({ searchQuery }: { searchQuery: string }) {
    const {initialMessages: messageList, setInitialMessages, setFriends, setStartMessage} = useMessage()
    const [isAddUserOpen, setIsAddUserOpen] = useState(false);
    const [newUserName, setNewUserName] = useState("");
    const normalizedSearch = searchQuery.trim().toLowerCase();
    const visibleMessages = normalizedSearch
        ? messageList.filter((contact) =>
            contact.name.toLowerCase().includes(normalizedSearch) ||
            contact.message.some((message) => message.message.toLowerCase().includes(normalizedSearch))
        )
        : messageList;
    
    useEffect(() => {
        if (!isAddUserOpen) return undefined;

        function closeOnEscape(event: globalThis.KeyboardEvent) {
            if (event.key === "Escape") setIsAddUserOpen(false);
        }

        window.addEventListener("keydown", closeOnEscape);
        return () => window.removeEventListener("keydown", closeOnEscape);
    }, [isAddUserOpen]);

    function addUser(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const name = newUserName.trim();
        if (!name) return;

        setInitialMessages((current) => [
            { id: crypto.randomUUID(), name, message: [] } satisfies ChatContact,
            ...current,
        ]);
        setNewUserName("");
        setIsAddUserOpen(false);
    }


    const selectedMessage = (MessageSelected: ChatContact) => {
        const userId = MessageSelected.id
        const messages = messageList.find((message) => message.id === userId)
        setFriends(messages ?? null)
     
    }
    return ( 
        <div className="relative h-full min-h-0">
          <div className="h-full overflow-y-auto pb-20 scrollbar-none">

            {visibleMessages.length > 0 ? visibleMessages.map((message, i) => {
                const recent_message = message.message[message.message.length - 1]
                
                return(
            <div onClick={() => {
              selectedMessage(message)
               setStartMessage(true)
            }} 
            key={`${message.name}-${i}`} 
            className="group flex w-full cursor-pointer items-center gap-2 rounded-xl p-3 transition hover:bg-white/[0.05]">
            <button aria-label={`${message.name} avatar`} className="relative shrink-0">
                <p className="grid h-15 w-15 place-items-center rounded-full bg-[#697c69]/25 text-xl font-semibold text-[#c5d3c5] ring-1 ring-white/[0.06]">
                    {message.name[0]}
                    </p> 
            </button>
                <div className="min-w-0 flex-1">
                    <p className="truncate text-[19px] font-semibold text-white/90">{message.name}</p>
                    <p className="mt-1 line-clamp-1 text-[16px] leading-relaxed text-white/45">{recent_message?.message || "Start a conversation"}</p>
                </div>
            </div>
                )
            }) : (
              <p role="status" className="px-3 py-6 text-center text-sm text-white/45">
                No conversations found.
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={() => setIsAddUserOpen(true)}
            className="absolute bottom-4 right-3 inline-flex h-12 items-center gap-2 rounded-full bg-[#697c69] px-4 text-sm font-semibold text-white shadow-lg shadow-black/30 transition hover:bg-[#7b907b] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a9c6ad]"
            aria-label="Add user"
            title="Add user"
          >
            <MessageSquarePlus size={19} aria-hidden="true" />
            <span>Add user</span>
            </button>

          {isAddUserOpen && (
            <div
              className="fixed inset-0 z-50 grid place-items-center bg-black/65 p-4 backdrop-blur-sm"
              onMouseDown={(event: MouseEvent<HTMLDivElement>) => {
                if (event.target === event.currentTarget) setIsAddUserOpen(false);
              }}
            >
              <section
                role="dialog"
                aria-modal="true"
                aria-labelledby="add-user-title"
                className="w-full max-w-sm rounded-2xl border border-white/10 bg-[#151a17] p-5 shadow-2xl sm:p-6"
              >
                <div className="mb-5 flex items-start justify-between gap-4">
                  <div>
                    <h2 id="add-user-title" className="text-lg font-semibold text-white">Add a user</h2>
                    <p className="mt-1 text-sm text-white/50">Add someone to your conversation list.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsAddUserOpen(false)}
                    className="rounded-lg p-2 text-white/50 transition hover:bg-white/[0.07] hover:text-white focus-visible:outline-2 focus-visible:outline-[#a9c6ad]"
                    aria-label="Close add user dialog"
                  >
                    <X size={18} />
                  </button>
                </div>

                <form onSubmit={addUser}>
                  <label htmlFor="new-user-name" className="mb-2 block text-sm font-medium text-white/75">Name</label>
                  <input
                    id="new-user-name"
                    autoFocus
                    required
                    maxLength={60}
                    value={newUserName}
                    onChange={(event) => setNewUserName(event.target.value)}
                    placeholder="Enter a name"
                    className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-3 text-sm text-white outline-none transition placeholder:text-white/35 focus:border-[#697c69]"
                  />
                  <div className="mt-5 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setIsAddUserOpen(false)}
                      className="rounded-xl px-4 py-2.5 text-sm font-medium text-white/65 transition hover:bg-white/[0.06] hover:text-white"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="rounded-xl bg-[#697c69] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#7b907b] active:scale-[0.98]"
                    >
                      Add user
                    </button>
                  </div>
                </form>
              </section>
            </div>
          )}
        </div>
     );
}

export default Messages;
