import { Grid, ArrowUpRight } from "lucide-react";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface ServiceCardProps {
    title: string;
    totalReferrals: number;
    inProgress: number;
    converted: number;
}

export default function ServiceCard({ title, totalReferrals, inProgress, converted }: ServiceCardProps) {
    return (
        <Card className="rounded-2xl shadow-sm border border-gray-50 flex flex-col hover:shadow-md transition-shadow group overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
                <h3 className="text-lg font-bold text-gray-800">{title}</h3>
                <Grid size={18} className="text-gray-400" />
            </CardHeader>

            <CardContent className="space-y-4 pt-4">
                <div>
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Total Referrals</p>
                    <p className="text-xl font-bold text-gray-900">{totalReferrals}</p>
                </div>
                <div>
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">In Progress</p>
                    <p className="text-xl font-bold text-[#2B87C2]">{inProgress}</p>
                </div>
                <div>
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Converted</p>
                    <p className="text-xl font-bold text-[#73C14F]">{converted}</p>
                </div>
            </CardContent>

            <CardFooter className="pt-2">
                <Button
                    variant="outline"
                    className="w-full py-6 rounded-xl border border-gray-100 text-sm font-semibold text-gray-600 hover:bg-gray-50 group-hover:border-[#73C14F]/30 transition-colors"
                >
                    View Details
                    <ArrowUpRight size={16} className="text-[#73C14F] ml-2" />
                </Button>
            </CardFooter>
        </Card>
    );
}
