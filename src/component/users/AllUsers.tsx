import { BotOffIcon, Loader2, SquareArrowRightExit } from "lucide-react";
import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";

function Users({setIsAddUserOpen}: any) {
        const [isLoading, setIsLoading] = useState(false)
        const [isError, setIsError] = useState("")
        const [usersList, setUsersList] = useState([])
    useEffect(() =>{
        
        const getUsers = async () => {
            setIsLoading(true)
            try {
                const user = await apiFetch("/api/users")
                const allUsers = await user.json()
                setIsLoading(false)
                console.log(allUsers)
               
                setUsersList(allUsers.users)
            } catch (error: any) {
                setIsLoading(false)
                 const errors = error?.message
                console.log(error, errors)
            }
        }

        getUsers()

    }, [])
    return ( 
        <div className="fixed h-fit ml-auto mr-auto m-15 w-100 inset-0 z-50 grid bg-black/65 p-4 backdrop-blur-sm pt-12 rounded-2xl">
               
            <button onClick={() => setIsAddUserOpen(false)} className="flex justify-end items-end pl-5"> 
            <SquareArrowRightExit size={20}/>
            </button>
            <h1 className="text-center text-3xl mb-7 ">Add users from the list</h1>
            
            {isLoading ? <div className="flex justify-center items-center"><Loader2 size={35} className="animate-spin" /> </div> : 

            <div className="flex flex-col gap-3">

                {isError? <p className="text-center text-2xl">{isError}</p>  : 
            <div>
                {usersList.map((user) => {
                    return(
            <div className="flex p-2">

                <p className="grow text-xl">{user.firstName} {" "} {user.lastName}</p>

                <div className="">

                <button className="border h-fit p-1 rounded-[9px] shadow-lg shadow-black/30 transition hover:bg-[#7b907b] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a9c6ad]">
                 Add User
                </button>

                </div>
                </div>
                    )
                })}
            </div>
}
            </div> 

            }

        </div>
     );
}

export default Users;
