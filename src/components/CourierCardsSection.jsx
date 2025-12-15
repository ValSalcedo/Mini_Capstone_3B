import CourierCards from "./CourierCards";
import { Truck, Package, PackageCheck, PackageX } from "lucide-react";

// The corrected component that correctly maps backend keys
const CourierCardsSection = ({ summary }) => { 

    // Extract the necessary data from the backend summary object
    const totalRevenue = summary?.total_revenue || 0; 
    const totalCount = summary?.total_count || 0;     // The total number of deliveries
    
    // Use the correct keys for pending/completed counts
    const pendingCount = summary?.pending_delivery_count || 0;
    const completedCount = summary?.completed_delivery_count || 0;
    
    // Function to format the amount to currency string
    const formatCurrency = (amount) => {
        const numericAmount = parseFloat(amount) || 0;
        
        return "₱" + numericAmount.toLocaleString('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        });
    };

    return (
        <div className="flex justify-between gap-4 w-full">
            <CourierCards 
                icon={<Truck className="size-6 text-white" />}
                // 🚨 FINAL FIX: Use a hardcoded title and the COUNT for the value
                title={'Total Deliveries'}
                value={totalCount} // Displays the number of orders (e.g., 1)
            />
            <CourierCards 
                icon={<Package className="size-6 text-yellow-200" />}
                title={'Pending Deliveries'}
                value={pendingCount} 
            />
            <CourierCards 
                icon={<PackageCheck className="size-6 text-green-300" />}
                title={'Completed Deliveries'}
                value={completedCount} 
            />
        </div>
    );
};

export default CourierCardsSection;