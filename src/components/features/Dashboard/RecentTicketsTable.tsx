import { AppTable } from "@/components/shared/AppTable";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { recentTicketsColumns as columns, type Ticket } from "@/constants/dashboardConstants";

const data: Ticket[] = [
    { id: "#4521", name: "Kevin Taylor", department: "Finance", status: "Open", date: "02/14/2024" },
    { id: "#4518", name: "Emma Davis", department: "Legal", status: "In Progress", date: "02/12/2024" },
    { id: "#4515", name: "James Wilson", department: "Bookkeeping", status: "Resolved", date: "02/11/2024" },
    { id: "#4512", name: "Nancy Clark", department: "Legal", status: "Open", date: "02/09/2024" },
];

export function RecentTicketsTable() {
    return (
        <Card className="border-none shadow-sm">
            <CardHeader className="pb-3">
                <CardTitle className="text-base font-bold text-gray-800">Recent Tickets</CardTitle>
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
