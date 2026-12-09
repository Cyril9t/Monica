
import { useMessage } from "../../Context/MessageProvider";
import Chats from "./Chat";
import Header from "./header";
import UsersChat from "./usersChat";

function ChatParent() {
    const {startMessage} = useMessage()
    return ( 
        <div className="flex h-full min-h-0 flex-col">
            {startMessage ? 
                <div className="flex h-full min-h-0 flex-col">

                    <Header />
                    <UsersChat />
                </div>
            :
             <Chats /> }
            
            
        </div>
     );
}

export default ChatParent;
