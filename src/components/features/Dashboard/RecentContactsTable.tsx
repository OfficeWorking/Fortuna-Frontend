import { AppTable } from "@/components/shared/AppTable";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { recentContactsColumns as columns, type Contact } from "@/constants/dashboardConstants";

const data: Contact[] = [
    { name: "John Smith", referralBy: "Alice", email: "john@example.com", date: "02/15/2024", phoneNumber: "123-456-7890", services: "Legal" },
    { name: "Sara Lee", referralBy: "Bob", email: "sara@example.net", date: "02/10/2024", phoneNumber: "234-567-8901", services: "Finance" },
    { name: "Michael Brown", referralBy: "Carol", email: "michael@example.com", date: "02/08/2024", phoneNumber: "345-678-9012", services: "Bookkeeping" },
    { name: "Linda Green", referralBy: "David", email: "linda@example.org", date: "02/05/2024", phoneNumber: "456-789-0123", services: "Legal" },
];

export function RecentContactsTable() {
    return (
        <Card className="border-none shadow-sm">
            <CardHeader className="pb-3">
                <CardTitle className="text-base font-bold text-gray-800">Recent Contacts</CardTitle>
            </CardHeader>
            <div className="overflow-hidden rounded-b-xl border-t border-gray-50">
                <AppTable
                    data={data}
                    columns={columns}
                    striped
                    className="border-none"
                    containerClassName="bg-[#F8FAFC]"
                />
            </div>
        </Card>
    );
}
