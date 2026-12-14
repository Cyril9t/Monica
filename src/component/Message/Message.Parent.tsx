import { useState } from "react";
import Footer from "./Footer";
import Header from "./Header";
import Messages from "./Messages.List";

function Parent() {
    const [searchQuery, setSearchQuery] = useState("");

    return ( 

        <div className="flex h-full min-h-0 flex-col">
            <Header searchQuery={searchQuery} onSearchChange={setSearchQuery} />
            <div className="min-h-0 flex-1">
                <Messages searchQuery={searchQuery} />
            </div>
            <div className="mt-4 border-t border-white/10 pt-3">
            <Footer />
            </div>
        </div>
     );
}

export default Parent;
