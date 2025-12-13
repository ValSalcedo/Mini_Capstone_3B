import { Truck } from "lucide-react";

const CourierCards = ({ title, value, icon }) => {

    return (
        <div className="w-full h-30 bg-white border border-primary/60 shadow-md shadow-gray-400 rounded-md p-3
                    overflow-x-hidden text-nowrap"
        >
            <div className="flex items-center gap-3">
                <div className="flex justify-center items-center size-10 bg-primary rounded-full">
                    {icon}
                </div>
                <p className="font-medium truncate">{title}</p>
            </div>
            <p className="text-3xl font-medium text-primary truncate mt-3 ml-3">
                {value}
            </p>
        </div>
    );
};

export default CourierCards;
