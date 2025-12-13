import CourierCards from "./CourierCards";
import { Truck, Package, PackageCheck, PackageX } from "lucide-react";

const CourierCardsSection = () => {

    return (
        <div className="flex justify-between gap-4 w-full">
            <CourierCards 
                icon={<Truck className="size-6 text-white" />}
                title={'Total Deliveries'}
                value={0}
            />
            <CourierCards 
                icon={<Package className="size-6 text-yellow-200" />}
                title={'Pending Deliveries'}
                value={0}
            />
            <CourierCards 
                icon={<PackageCheck className="size-6 text-green-300" />}
                title={'Completed Deliveries'}
                value={0}
            />
        </div>
    );
};

export default CourierCardsSection;
