import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const data = [
    {
        title: "Total Referrals",
        items: [
            { label: "Legal", value: 120, color: "bg-[#2B87C2]" },
            { label: "Finance", value: 85, color: "bg-[#73C14F]" },
            { label: "Bookkeeping", value: 95, color: "bg-[#FB923C]" },
        ]
    },
    {
        title: "My Referrals",
        items: [
            { label: "Legal", value: 30, color: "bg-[#2B87C2]" },
            { label: "Finance", value: 22, color: "bg-[#73C14F]" },
            { label: "Bookkeeping", value: 18, color: "bg-[#FB923C]" },
        ]
    },
    {
        title: "Referrals In Progress",
        items: [
            { label: "Legal", value: 25, color: "bg-[#73C14F]" },
            { label: "Finance", value: 15, color: "bg-[#FB923C]" },
            { label: "Bookkeeping", value: 20, color: "bg-[#2B87C2]" },
        ]
    },
    {
        title: "Referrals Completed",
        items: [
            { label: "Legal", value: 55, color: "bg-[#2B87C2]" },
            { label: "Finance", value: 45, color: "bg-[#FB923C]" },
            { label: "Bookkeeping", value: 75, color: "bg-[#FB923C]" },
        ]
    }
];

export function SummaryCards() {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {data.map((card, idx) => (
                <Card key={idx} className="border-none shadow-sm rounded-xl bg-white">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-base font-bold text-gray-800">{card.title}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        {card.items.map((item, i) => (
                            <div key={i} className="flex items-center justify-between text-sm">
                                <div className="flex items-center gap-2">
                                    <div className={`w-3 h-3 rounded-full ${item.color}`} />
                                    <span className="text-gray-600 font-medium">{item.label}</span>
                                </div>
                                <span className="font-bold text-gray-900">{item.value}</span>
                            </div>
                        ))}
                    </CardContent>
                </Card>
            ))}
        </div>
    );
}
