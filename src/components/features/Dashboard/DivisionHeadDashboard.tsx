import { useGetDashboardMetricsQuery } from "@/hooks/queries/useDashboardMetrics";
import { Cell, ResponsiveContainer, Tooltip, AreaChart, Area, XAxis, YAxis, CartesianGrid, BarChart, Bar } from "recharts";
import { Clock, Users, ArrowUpRight, Inbox } from "lucide-react";
import { CustomSpinner } from "@/components/shared/CustomSpinner";

const COLORS = ["#2B87C2", "#3B93C4", "#73C14F", "#84CC16", "#F59E0B", "#3B82F6", "#10B981"];

export function DivisionHeadDashboard() {
    const { data, isLoading } = useGetDashboardMetricsQuery('DH');

    const metrics = data?.metrics || {};

    return (
        <div className="space-y-6 relative">
            {isLoading && <CustomSpinner variant="modal" size={96} fixed={true} />}
            <div className="flex justify-between items-end mb-8">
                <div>
                    <h1 className="text-3xl font-extrabold bg-gradient-to-r from-[#2B87C2] to-[#73C14F] text-transparent bg-clip-text mb-2">Department overview</h1>
                    <p className="text-sm text-gray-500 font-medium">Department head view (Level 2) • Rolling 30 days</p>
                </div>
            </div>

            {/* Alert Box */}
            {metrics.teamOverdue > 0 && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center justify-between text-red-700 shadow-sm">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center shrink-0">
                            <Clock size={16} className="text-red-600" />
                        </div>
                        <div>
                            <h3 className="font-bold text-sm">{metrics.teamOverdue} overdue meeting summaries across your team</h3>
                            <p className="text-xs opacity-80 mt-0.5">Staff members have meetings unfiled for more than 48 hours • Rolling 30 days</p>
                        </div>
                    </div>
                </div>
            )}

            {metrics.inactiveTeamOverdue > 0 && (
                <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 flex items-center justify-between text-gray-700 shadow-sm mt-4">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center shrink-0">
                            <Clock size={16} className="text-gray-500" />
                        </div>
                        <div>
                            <h3 className="font-bold text-sm">{metrics.inactiveTeamOverdue} overdue meeting summaries from inactive users</h3>
                            <p className="text-xs opacity-80 mt-0.5">These forms belong to deactivated accounts in your team.</p>
                        </div>
                    </div>
                </div>
            )}

            {/* Top Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 border border-gray-200 shadow-sm flex flex-col justify-between h-[120px] relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                        <ArrowUpRight size={48} className="text-[#2B87C2]" />
                    </div>
                    <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-2"><ArrowUpRight size={14} className="text-[#2B87C2]"/> Department referrals sent</div>
                    <div className="flex items-end justify-between">
                        <div className="text-4xl font-extrabold text-gray-800">{metrics.totalSent || 0}</div>
                    </div>
                </div>
                <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 border border-gray-200 shadow-sm flex flex-col justify-between h-[120px] relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                        <Users size={48} className="text-[#2B87C2]" />
                    </div>
                    <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-2"><Users size={14} className="text-[#2B87C2]"/> Department conversion rate</div>
                    <div className="flex items-end justify-between">
                        <div className="text-4xl font-extrabold text-gray-800">{metrics.conversionRate || 0}%</div>
                    </div>
                </div>
                <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 border border-gray-200 shadow-sm flex flex-col justify-between h-[120px] relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                        <Inbox size={48} className="text-[#2B87C2]" />
                    </div>
                    <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-2"><Inbox size={14} className="text-[#2B87C2]"/> Referrals received</div>
                    <div className="flex items-end justify-between">
                        <div className="text-4xl font-extrabold text-gray-800">{metrics.totalReceived || 0}</div>
                    </div>
                </div>
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 border border-gray-200 shadow-sm col-span-2">
                    <h3 className="font-bold text-gray-800 mb-1">Incoming Workload Trend</h3>
                    <p className="text-xs text-gray-500 mb-6">Referrals received by this department over time</p>
                    <div className="h-[250px]">
                        {metrics.timeSeries?.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={metrics.timeSeries} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                    <defs>
                                        <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#2B87C2" stopOpacity={0.3}/>
                                            <stop offset="95%" stopColor="#2B87C2" stopOpacity={0}/>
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

                <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 border border-gray-200 shadow-sm">
                    <h3 className="font-bold text-gray-800 mb-1">Where we refer to</h3>
                    <p className="text-xs text-gray-500 mb-6">Outbound referrals by receiving department</p>
                    <div className="h-[250px]">
                        {metrics.outboundDivision?.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={metrics.outboundDivision} layout="vertical" margin={{ top: 0, right: 30, left: 30, bottom: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f3f4f6" />
                                    <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#9ca3af' }} />
                                    <YAxis type="category" dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#6b7280' }} width={100} />
                                    <Tooltip 
                                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                        cursor={{ fill: '#eef2ff' }}
                                    />
                                    <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                                        {metrics.outboundDivision.map((_entry: any, index: number) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="w-full min-h-full flex items-center justify-center text-gray-400 text-sm">No data available</div>
                        )}
                    </div>
                </div>
            </div>
            
            {/* Table Section */}
            <div className="bg-white/80 backdrop-blur-xl rounded-2xl border border-gray-200 shadow-sm overflow-hidden mb-8">
                <div className="p-6 border-b border-gray-100">
                    <h3 className="font-bold text-gray-800 mb-1">Meeting summary compliance - my team</h3>
                    <p className="text-xs text-gray-500">Overdue (48h+) and activity by staff member - rolling 30 days</p>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-[#2B87C2]/10 text-gray-500 font-semibold text-xs border-b border-gray-200">
                            <tr>
                                <th className="px-6 py-4">Staff member</th>
                                <th className="px-6 py-4">Summaries Filed</th>
                                <th className="px-6 py-4">Overdue Forms</th>
                                <th className="px-6 py-4">Referrals Sent</th>
                                <th className="px-6 py-4">Converted</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {metrics.compliance?.map((row: any) => (
                                <tr key={row.id} className="hover:bg-[#2B87C2]/10 transition-colors">
                                    <td className="px-6 py-4 font-semibold text-gray-800">{row.name}</td>
                                    <td className="px-6 py-4 text-gray-600">{row.filed}</td>
                                    <td className="px-6 py-4 font-bold text-red-500">{row.overdue > 0 ? row.overdue : <span className="text-gray-300">0</span>}</td>
                                    <td className="px-6 py-4 text-gray-600">{row.sent}</td>
                                    <td className="px-6 py-4 text-[#2B87C2] font-semibold">{row.converted}</td>
                                </tr>
                            ))}
                            {(!metrics.compliance || metrics.compliance.length === 0) && (
                                <tr>
                                    <td colSpan={5} className="px-6 py-8 text-center text-gray-400">No staff data found.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-8">
                <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 border border-gray-200 shadow-sm">
                    <h3 className="font-bold text-gray-800 mb-1">Top Referrers</h3>
                    <p className="text-xs text-gray-500 mb-6">Staff who send the most referrals to us</p>
                    <div className="h-[250px]">
                        {metrics.topReferrers?.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={metrics.topReferrers} layout="vertical" margin={{ top: 0, right: 0, left: 20, bottom: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f3f4f6" />
                                    <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#9ca3af' }} />
                                    <YAxis type="category" dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#6b7280' }} />
                                    <Tooltip 
                                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                        cursor={{ fill: '#eef2ff' }}
                                    />
                                    <Bar dataKey="value" fill="#73C14F" radius={[0, 4, 4, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="w-full min-h-full flex items-center justify-center text-gray-400 text-sm">No data available</div>
                        )}
                    </div>
                </div>
            
                <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 border border-gray-200 shadow-sm">
                    <h3 className="font-bold text-gray-800 mb-1">Incoming referrals</h3>
                    <p className="text-xs text-gray-500 mb-6">Recent referrals sent to my department</p>
                    <div className="space-y-4">
                        {metrics.incomingList?.map((ref: any) => (
                            <div key={ref.id} className="flex flex-col gap-1 pb-3 border-b border-gray-50 last:border-0 hover:bg-[#2B87C2]/10 p-2 rounded-lg transition-colors">
                                <div className="flex items-center justify-between">
                                    <span className="font-semibold text-sm">{ref.clientName}</span>
                                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${ref.status === 'COMPLETED' ? 'bg-green-100 text-green-700' : 'bg-[#2B87C2]/20 text-[#2B87C2]'}`}>
                                        {ref.status || "OPEN"}
                                    </span>
                                </div>
                                <div className="text-xs text-gray-500">
                                    From {ref.createdByName} <span className="ml-1 text-[10px] bg-[#2B87C2]/20 px-2 py-0.5 rounded-full text-[#2B87C2]">{ref.departmentName || "Other"}</span>
                                </div>
                            </div>
                        ))}
                        {(!metrics.incomingList || metrics.incomingList.length === 0) && (
                            <p className="text-sm text-gray-400">No recent referrals received.</p>
                        )}
                    </div>
                </div>
            </div>
            
        </div>
    );
}
