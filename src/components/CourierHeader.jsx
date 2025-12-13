import { useAuth } from "../contexts/AuthContext";
import { capitalizeFirst } from "../utils/helpers";
import { LogOut } from "lucide-react";
import { User2 } from "lucide-react";

const CourierHeader = ({showModal}) => {
    const { user } = useAuth();

    return (
        <div className="flex justify-between items-center fixed top-0 left-0 w-full h-fit bg-primary 
                    text-white px-10 py-4"
        >
            <img 
                src="/images/Aqua2.png" 
                alt="Logo" 
                className="h-8 cursor-pointer" 
            />

            <div className="flex items-center gap-15 w-fit h-full">
                <p className="flex items-center text-sm">
                    <span className="bg-gray-600 rounded-full p-2 mr-3">
                        <User2 className="size-4" />
                    </span>
                    {user.fname + " " + user.lname}
                    <span className="bg-primary-100 rounded-xl text-green-400 px-2 py-1 ml-5">
                        {capitalizeFirst(user.role)}
                    </span>
                </p>

                <button
                    type="button"
                    onClick={() => showModal(true)}
                    className="cursor-pointer"
                >
                    <LogOut className="size-5" />
                </button>
            </div>
        </div>
    );
};

export default CourierHeader;
