import { Bar, BarChart, XAxis, YAxis } from "recharts"

import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import type { ChartConfig } from "@/components/ui/chart"
import {
    ChartContainer,
    ChartTooltip,
    ChartTooltipContent,
} from "@/components/ui/chart"

const chartData = [
    { user: "Alice", referrals: 50, fill: "var(--color-alice)" },
    { user: "Bob", referrals: 75, fill: "var(--color-bob)" },
    { user: "Carol", referrals: 90, fill: "var(--color-carol)" },
    { user: "David", referrals: 40, fill: "var(--color-david)" },
]

const chartConfig = {
    referrals: {
        label: "Referrals",
    },
    alice: {
        label: "Alice",
        color: "#2B87C2",
    },
    bob: {
        label: "Bob",
        color: "#73C14F",
    },
    carol: {
        label: "Carol",
        color: "#FB923C",
    },
    david: {
        label: "David",
        color: "#2B87C2",
    },
} satisfies ChartConfig

export function ReferralsByUserChart() {
    return (
        <Card className="border-none shadow-sm h-full">
            <CardHeader>
                <CardTitle className="text-base font-bold text-gray-800">Overall Referrals Given by Users</CardTitle>
            </CardHeader>
            <CardContent>
                <ChartContainer config={chartConfig} className="max-h-[300px] w-full">
                    <BarChart
                        accessibilityLayer
                        data={chartData}
                        layout="vertical"
                        margin={{
                            left: -20,
                        }}
                    >
                        <XAxis type="number" dataKey="referrals" hide />
                        <YAxis
                            dataKey="user"
                            type="category"
                            tickLine={false}
                            tickMargin={10}
                            axisLine={false}
                            className="font-medium text-sm"
                        />
                        <ChartTooltip
                            cursor={false}
                            content={<ChartTooltipContent hideLabel />}
                        />
                        <Bar dataKey="referrals" layout="vertical" radius={5} barSize={25} />
                    </BarChart>
                </ChartContainer>
            </CardContent>
        </Card>
    )
}
