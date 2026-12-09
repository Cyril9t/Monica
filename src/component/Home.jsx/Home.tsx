

import ChatParent from "../ChatBox/Chat.Parent";
import Parent from "../Message/Message.Parent";

function Home() {
    return ( 
        <div className="min-h-screen text-white md:h-screen md:overflow-hidden">
            <div className="mx-auto flex min-h-screen flex-col overflow-hidden bg-[#090b0a] shadow-2xl md:h-full md:min-h-0 md:flex-row">
                <aside className="flex min-h-[430px] w-full shrink-0 flex-col border-b border-white/10 p-4 sm:p-5 md:h-full md:min-h-0 md:w-[340px] md:border-b-0 md:border-r lg:w-[515px]">
                    <Parent />
                </aside>
                <main className="h-[68vh] min-h-[430px] min-w-0 flex-1 md:h-full md:min-h-0">
                    <ChatParent />
                </main>
            </div>
        </div>
     );
}

export default Home;
