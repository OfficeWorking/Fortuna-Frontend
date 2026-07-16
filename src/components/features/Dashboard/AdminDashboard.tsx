import { useGetDashboardMetricsQuery } from "@/hooks/queries/useDashboardMetrics";
import { ResponsiveContainer, Tooltip, AreaChart, Area, XAxis, YAxis, CartesianGrid, BarChart, Bar } from "recharts";
import { Clock, CheckCircle2, TrendingUp, Settings2, Save } from "lucide-react";
import { useAuthStore } from "@/stores/auth";
import { useGetConfigQuery } from "@/hooks/queries/configQueries";
import { useUpdateSyncIntervalMutation } from "@/hooks/queries/pendingFormsSummaryQueries";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CustomSpinner } from "@/components/shared/CustomSpinner";

export function AdminDashboard() {
    const { data, isLoading } = useGetDashboardMetricsQuery('ADMIN');
    const { viewMode } = useAuthStore();
    const { data: configData } = useGetConfigQuery('SYNC_INTERVAL_HOURS');
    const updateSyncMutation = useUpdateSyncIntervalMutation();
    const [intervalHours, setIntervalHours] = useState(4);

    useEffect(() => {
        if (configData?.value?.hours) {
            setIntervalHours(configData.value.hours);
        }
    }, [configData]);

    const handleSaveInterval = async () => {
        await updateSyncMutation.mutateAsync(intervalHours);
        alert("Sync interval updated successfully!");
    };

    const metrics = data?.metrics || {};

    // Flatten flow matrix for a simple table presentation
    const matrixEntries = Object.keys(metrics.matrix || {}).map(fromDiv => ({
        from: fromDiv,
        ...metrics.matrix[fromDiv]
    }));

    const allToDivs = new Set<string>();
    Object.values(metrics.matrix || {}).forEach((toMap: any) => {
        Object.keys(toMap).forEach(k => allToDivs.add(k));
    });
    const toColumns = Array.from(allToDivs);

    return (
        <div className="space-y-6 relative">
            {isLoading && <CustomSpinner variant="modal" size={96} fixed={true} />}
            <div className="flex justify-between items-end mb-8">
                <div>
                    <h1 className="text-3xl font-extrabold bg-gradient-to-r from-[#2B87C2] to-[#73C14F] text-transparent bg-clip-text mb-2">Group referral overview</h1>
                    <p className="text-sm text-gray-500 font-medium">All divisions • Admin view (Level 1) • Rolling 30 days</p>
                </div>
            </div>

            {/* Alert Box */}
            {metrics.globalOverdue > 0 && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center justify-between text-red-700 shadow-sm">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center shrink-0">
                            <Clock size={16} className="text-red-600" />
                        </div>
                        <div>
                            <h3 className="font-bold text-sm">{metrics.globalOverdue} overdue meeting summaries across the group</h3>
                            <p className="text-xs opacity-80 mt-0.5">Rolling 30 days</p>
                        </div>
                    </div>
                </div>
            )}

            {metrics.inactiveGlobalOverdue > 0 && (
                <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 flex items-center justify-between text-gray-700 shadow-sm mt-4">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center shrink-0">
                            <Clock size={16} className="text-gray-500" />
                        </div>
                        <div>
                            <h3 className="font-bold text-sm">{metrics.inactiveGlobalOverdue} overdue meeting summaries from inactive users</h3>
                            <p className="text-xs opacity-80 mt-0.5">These forms belong to deactivated accounts.</p>
                        </div>
                    </div>
                </div>
            )}

            {/* Top Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 border border-gray-200 shadow-sm flex flex-col justify-between h-[120px] relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                        <TrendingUp size={48} className="text-[#2B87C2]" />
                    </div>
                    <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-2"><TrendingUp size={14} className="text-[#2B87C2]" /> Total Referrals (Group-wide)</div>
                    <div className="flex items-end justify-between">
                        <div className="text-4xl font-extrabold text-gray-800">{metrics.totalReferrals || 0}</div>
                    </div>
                </div>
                <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 border border-gray-200 shadow-sm flex flex-col justify-between h-[120px] relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                        <CheckCircle2 size={48} className="text-[#2B87C2]" />
                    </div>
                    <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-2"><CheckCircle2 size={14} className="text-[#2B87C2]" /> Group conversion rate Organisation Wide</div>
                    <div className="flex items-end justify-between">
                        <div className="text-4xl font-extrabold text-gray-800">{metrics.groupConversionRate || 0}%</div>
                    </div>
                </div>
            </div>

            {/* Charts Section */}
            <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 border border-gray-200 shadow-sm mb-6">
                <h3 className="font-bold text-gray-800 mb-1">Global Referral Volume</h3>
                <p className="text-xs text-gray-500 mb-6">Referrals created across the group over time</p>
                <div className="h-[300px]">
                    {metrics.timeSeries?.length > 0 ? (
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={metrics.timeSeries} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#2B87C2" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#2B87C2" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#9ca3af' }} tickFormatter={(val) => val.split('-').slice(1).join('/')} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#9ca3af' }} />
                                <Tooltip
                                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                    itemStyle={{ color: '#73C14F', fontWeight: 'bold' }}
                                />
                                <Area type="monotone" dataKey="value" stroke="#2B87C2" strokeWidth={3} fillOpacity={1} fill="url(#colorValue)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="w-full min-h-full flex items-center justify-center text-gray-400 text-sm">No data available</div>
                    )}
                </div>
            </div>
            <div className="grid grid-cols-1 gap-6 mb-6">
                <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 border border-gray-200 shadow-sm ">
                    <h3 className="font-bold text-gray-800 mb-1">Referrals by division</h3>
                    <p className="text-xs text-gray-500 mb-6">Share of total sent this month</p>
                    <div className="h-[250px]">
                        {metrics.byDivision?.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={metrics.byDivision} layout="vertical" margin={{ top: 0, right: 30, left: 30, bottom: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f3f4f6" />
                                    <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#9ca3af' }} />
                                    <YAxis type="category" dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#6b7280' }} width={100} />
                                    <Tooltip
                                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                        cursor={{ fill: '#eef2ff' }}
                                    />
                                    <Bar dataKey="value" radius={[0, 4, 4, 0]} fill="#2B87C2" />
                                </BarChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="w-full min-h-full flex items-center justify-center text-gray-400 text-sm">No data available</div>
                        )}
                    </div>
                </div>
            </div>

            {/* Matrix Table */}
            <div className="bg-white/80 backdrop-blur-xl rounded-2xl border border-gray-200 shadow-sm overflow-hidden mb-8">
                <div className="p-6 border-b border-gray-100">
                    <h3 className="font-bold text-gray-800 mb-1">Division referral flow matrix</h3>
                    <p className="text-xs text-gray-500">Rows send, columns receive</p>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-[#2B87C2]/10 text-gray-500 font-semibold text-xs border-b border-gray-200">
                            <tr>
                                <th className="px-6 py-4">From / To</th>
                                {toColumns.map(col => (
                                    <th key={col} className="px-6 py-4 text-center">{col}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {matrixEntries.map((row: any) => (
                                <tr key={row.from} className="hover:bg-[#2B87C2]/10 transition-colors">
                                    <td className="px-6 py-4 font-semibold text-gray-800">{row.from}</td>
                                    {toColumns.map(col => {
                                        const val = row[col] || 0;
                                        return (
                                            <td key={col} className="px-6 py-4 text-center">
                                                {val > 0 ? (
                                                    <span className="inline-block px-2 py-1 bg-[#2B87C2]/20 text-[#2B87C2] font-bold rounded-md">
                                                        {val}
                                                    </span>
                                                ) : (
                                                    <span className="text-gray-300">-</span>
                                                )}
                                            </td>
                                        );
                                    })}
                                </tr>
                            ))}
                            {matrixEntries.length === 0 && (
                                <tr>
                                    <td colSpan={toColumns.length + 1} className="px-6 py-8 text-center text-gray-400">No flow data available.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-6 pb-8">
                {/* Leaderboard */}
                <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 border border-gray-200 shadow-sm">
                    <h3 className="font-bold text-gray-800 mb-1">Group leaderboard</h3>
                    <p className="text-xs text-gray-500 mb-6">Top referrers - sent vs converted</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {metrics.leaderboard?.map((user: any, idx: number) => (
                            <div key={user.name} className="flex items-center justify-between p-4 bg-gray-50/50 rounded-xl hover:bg-[#2B87C2]/10/80 transition-colors border border-gray-100 shadow-sm">
                                <div className="flex items-center gap-3">
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${idx === 0 ? 'bg-amber-100 text-amber-700' : idx === 1 ? 'bg-gray-200 text-gray-700' : idx === 2 ? 'bg-orange-100 text-orange-800' : 'bg-[#2B87C2]/20 text-[#2B87C2]'}`}>
                                        #{idx + 1}
                                    </div>
                                    <span className="font-semibold text-sm text-gray-800">{user.name}</span>
                                </div>
                                <div className="flex flex-col text-right">
                                    <span className="text-xs text-gray-500">Sent: <span className="font-bold text-[#2B87C2]">{user.sent}</span></span>
                                    <span className="text-xs text-gray-500">Conv: <span className="font-bold text-green-600">{user.converted}</span></span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Admin Settings Section */}
            {(viewMode === 'ADMIN' || viewMode === 'SUPER_ADMIN') && (
                <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 border border-gray-200 shadow-sm mb-8">
                    <h3 className="font-bold text-gray-800 flex items-center gap-2 mb-1">
                        <Settings2 className="text-[#2B87C2]" size={20} />
                        System Settings
                    </h3>
                    <p className="text-xs text-gray-500 mb-6">Configure background jobs and synchronization internals</p>
                    
                    <div className="flex flex-col gap-4 max-w-sm">
                        <div>
                            <label className="text-xs font-semibold text-gray-700 block mb-1">Pending Forms Sync Interval (Hours)</label>
                            <div className="flex gap-2">
                                <Input 
                                    type="number" 
                                    min="1" 
                                    value={intervalHours} 
                                    onChange={e => setIntervalHours(parseInt(e.target.value) || 1)}
                                    className="bg-gray-50"
                                />
                                <Button 
                                    onClick={handleSaveInterval} 
                                    disabled={updateSyncMutation.isPending}
                                    className="bg-[#2B87C2] hover:bg-[#206f9f]"
                                >
                                    <Save size={16} className="mr-2" /> Save
                                </Button>
                            </div>
                            <p className="text-[10px] text-gray-400 mt-1">Determines how often the backend checks Firebase RTDB for discrepancies.</p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
