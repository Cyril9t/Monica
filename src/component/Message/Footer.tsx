import { MessageSquareTextIcon, MessageCircleDashedIcon, Users2, Phone } from "lucide-react";

const tabs = [
    {
        icon: <MessageSquareTextIcon size={22} />,
        name: "Chats",
    },
    {
        icon: <MessageCircleDashedIcon size={22} />,
        name: "Updates",
    },
    {
        icon: <Users2 size={22} />,
        name: "Community",
    },
    {
        icon: <Phone size={22} />,
        name: "Calls",
    },
]

function Footer() {
    return ( 

        <nav aria-label="Main navigation" className="flex w-full gap-1">
            {
                tabs.map((t, i) => {
                    return(

            <button key={i} className={`flex w-full flex-col items-center gap-1 rounded-xl py-2 transition ${i === 0 ? "text-[#c5d3c5]" : "text-white/45 hover:bg-white/[0.05] hover:text-white/75"}`}>
                <span className="flex items-center justify-center">
                    {t.icon}
                </span>
                <span className="text-[15px] font-medium">
                    {t.name}
                    </span>
            </button>
                    )
                })
            }
        </nav>
     );
}

export default Footer;
