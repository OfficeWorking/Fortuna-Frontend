import * as React from "react"
import { Label, Pie, PieChart } from "recharts"

import {
    Card,
    CardContent,
    CardFooter,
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
    { department: "legal", deals: 80, fill: "var(--color-legal)" },
    { department: "finance", deals: 60, fill: "var(--color-finance)" },
    { department: "bookkeeping", deals: 40, fill: "var(--color-bookkeeping)" },
]

const chartConfig = {
    deals: {
        label: "Deals",
    },
    legal: {
        label: "Legal",
        color: "#2B87C2",
    },
    finance: {
        label: "Finance",
        color: "#73C14F",
    },
    bookkeeping: {
        label: "Bookkeeping",
        color: "#FB923C",
    },
} satisfies ChartConfig

export function TotalDealsChart() {
    const totalDeals = React.useMemo(() => {
        return chartData.reduce((acc, curr) => acc + curr.deals, 0)
    }, [])

    return (
        <Card className="flex flex-col border-none shadow-sm h-full">
            <CardHeader className="items-start pb-0">
                <CardTitle className="text-base font-bold text-gray-800">Total Deals by Department</CardTitle>
            </CardHeader>
            <CardContent className="flex-1 pb-0">
                <ChartContainer
                    config={chartConfig}
                    className="mx-auto aspect-square max-h-[250px]"
                >
                    <PieChart>
                        <ChartTooltip
                            cursor={false}
                            content={<ChartTooltipContent hideLabel />}
                        />
                        <Pie
                            data={chartData}
                            dataKey="deals"
                            nameKey="department"
                            innerRadius={60}
                            strokeWidth={5}
                        >
                            <Label
                                content={({ viewBox }) => {
                                    if (viewBox && "cx" in viewBox && "cy" in viewBox) {
                                        return (
                                            <text
                                                x={viewBox.cx}
                                                y={viewBox.cy}
                                                textAnchor="middle"
                                                dominantBaseline="middle"
                                            >
                                                <tspan
                                                    x={viewBox.cx}
                                                    y={(viewBox.cy || 0) - 10}
                                                    className="fill-muted-foreground text-xs"
                                                >
                                                    Total Deals:
                                                </tspan>
                                                <tspan
                                                    x={viewBox.cx}
                                                    y={(viewBox.cy || 0) + 15}
                                                    className="fill-foreground text-2xl font-bold"
                                                >
                                                    {totalDeals.toLocaleString()}
                                                </tspan>
                                            </text>
                                        )
                                    }
                                }}
                            />
                        </Pie>
                    </PieChart>
                </ChartContainer>
            </CardContent>
            <CardFooter className="flex-col gap-2 text-sm pt-0">
                <div className="flex items-center gap-4 text-xs font-medium text-gray-500">
                    <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-[#2B87C2]" /> Legal</div>
                    <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-[#73C14F]" /> Finance</div>
                    <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-[#FB923C]" /> Bookkeeping</div>
                </div>
            </CardFooter>
        </Card>
    )
}
