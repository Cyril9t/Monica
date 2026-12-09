import Footer from "./Footer";
import Header from "./Header";
import Messages from "./Messages.List";

function Parent() {
    return ( 

        <div className="flex h-full min-h-0 flex-col">
            <Header />
            <div className="min-h-0 flex-1">
                <Messages />
            </div>
            <div className="mt-4 border-t border-white/10 pt-3">
            <Footer />
            </div>
        </div>
     );
}

export default Parent;
