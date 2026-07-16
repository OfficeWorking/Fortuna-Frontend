import { useGetDashboardMetricsQuery } from "@/hooks/queries/useDashboardMetrics";
import { BarChart, Bar, ResponsiveContainer, Tooltip, AreaChart, Area, XAxis, YAxis, CartesianGrid } from "recharts";
import { Clock, ArrowRight, ArrowUpRight, CheckCircle2, Inbox, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { CustomSpinner } from "@/components/shared/CustomSpinner";

const COLORS = ["#2B87C2", "#3B93C4", "#73C14F", "#84CC16", "#F59E0B", "#3B82F6", "#10B981"];

export function StaffDashboard() {
    const navigate = useNavigate();
    const { data, isLoading } = useGetDashboardMetricsQuery('STAFF');

    const metrics = data?.metrics || {};

    return (
        <div className="space-y-6 relative">
            {isLoading && <CustomSpinner variant="modal" size={96} fixed={true} />}
            <div className="flex justify-between items-end mb-8">
                <div>
                    <h1 className="text-3xl font-extrabold bg-gradient-to-r from-[#2B87C2] to-[#73C14F] text-transparent bg-clip-text mb-2">My referral activity</h1>
                    <p className="text-sm text-gray-500 font-medium">Individual view (Level 3) • Rolling 30 days</p>
                </div>
            </div>

            {/* Alert Box */}
            {metrics.overdueCount > 0 && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center justify-between text-red-700 shadow-sm">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center shrink-0">
                            <Clock size={16} className="text-red-600" />
                        </div>
                        <div>
                            <h3 className="font-bold text-sm">{metrics.overdueCount} meeting summaries overdue</h3>
                            <p className="text-xs opacity-80 mt-0.5">Meetings from more than 48 hours ago still need a summary filed • Rolling 30 days</p>
                        </div>
                    </div>
                    <Button variant="ghost" onClick={() => navigate('/calendar?pending=true')} className="text-red-700 hover:text-red-800 hover:bg-red-100 font-semibold text-xs h-8">
                        File now <ArrowRight size={14} className="ml-1" />
                    </Button>
                </div>
            )}

            {/* Top Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 border border-gray-200 shadow-sm flex flex-col justify-between h-[120px] relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                        <ArrowUpRight size={48} className="text-[#2B87C2]" />
                    </div>
                    <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-2"><ArrowUpRight size={14} className="text-[#2B87C2]" /> Sent this month</div>
                    <div className="flex items-end justify-between">
                        <div className="text-4xl font-extrabold text-gray-800">{metrics.totalSent || 0}</div>
                    </div>
                </div>
                <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 border border-gray-200 shadow-sm flex flex-col justify-between h-[120px] relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                        <CheckCircle2 size={48} className="text-[#2B87C2]" />
                    </div>
                    <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-2"><CheckCircle2 size={14} className="text-[#2B87C2]" /> Converted</div>
                    <div className="flex items-end justify-between">
                        <div className="text-4xl font-extrabold text-gray-800">{metrics.converted || 0}</div>
                        <div className="text-sm font-semibold text-[#2B87C2] bg-[#2B87C2]/10 px-2 py-1 rounded-md">{metrics.conversionRate || 0}% rate</div>
                    </div>
                </div>
                <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 border border-gray-200 shadow-sm flex flex-col justify-between h-[120px] relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                        <Inbox size={48} className="text-[#2B87C2]" />
                    </div>
                    <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-2"><Inbox size={14} className="text-[#2B87C2]" /> Received</div>
                    <div className="flex items-end justify-between">
                        <div className="text-4xl font-extrabold text-gray-800">{metrics.totalReceived || 0}</div>
                    </div>
                </div>
                <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 border border-gray-200 shadow-sm flex flex-col justify-between h-[120px] relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                        <Star size={48} className="text-[#2B87C2]" />
                    </div>
                    <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-2"><Star size={14} className="text-[#2B87C2]" /> Pending Referrals created by User</div>
                    <div className="flex items-end justify-between">
                        <div className="text-4xl font-extrabold text-gray-800">{metrics.pendingSentReferrals || 0}</div>
                        {metrics.pendingSentReferrals > 0 && <div className="text-xs font-semibold text-amber-600 bg-amber-50 px-2 py-1 rounded-md">Follow up</div>}
                    </div>
                </div>
            </div>

            {/* Time Series Chart */}
            <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 border border-gray-200 shadow-sm">
                <h3 className="font-bold text-gray-800 mb-1">Referral Volume Trend</h3>
                <p className="text-xs text-gray-500 mb-6">Referrals sent over the last 30 days</p>
                <div className="h-[250px]">
                    {metrics.timeSeries?.length > 0 ? (
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={metrics.timeSeries} margin={{ top: 10, right: 10, left: -20, bottom: 60 }}>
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

            {/* Charts Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 pb-2 border border-gray-200 shadow-sm">
                    <h3 className="font-bold text-gray-800 mb-1">My referrals by division</h3>
                    <p className="text-xs text-gray-500 mb-2">Where I've sent referrals this month</p>
                    <div className="h-[250px]">
                        {metrics.byDivision?.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={metrics.byDivision.map((d: any, i: number) => ({ ...d, fill: COLORS[i % COLORS.length] }))} margin={{ top: 10, right: 10, left: -20, bottom: 60 }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                    <XAxis dataKey="name" angle={-45} textAnchor="end" tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
                                    <YAxis tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
                                    <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                                    <Bar dataKey="value" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="w-full min-h-full flex items-center justify-center text-gray-400 text-sm">No data available</div>
                        )}
                    </div>
                </div>

                <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 pb-2 border border-gray-200 shadow-sm">
                    <h3 className="font-bold text-gray-800 mb-1">My referrals by service</h3>
                    <p className="text-xs text-gray-500 mb-2">Top services I've referred clients to</p>
                    <div className="h-[250px]">
                        {metrics.topServices?.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={metrics.topServices.map((d: any, i: number) => ({ ...d, fill: COLORS[i % COLORS.length] }))} margin={{ top: 10, right: 10, left: -20, bottom: 60 }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                    <XAxis dataKey="name" angle={-45} textAnchor="end" tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
                                    <YAxis tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
                                    <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                                    <Bar dataKey="value" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="w-full min-h-full flex items-center justify-center text-gray-400 text-sm">No data available</div>
                        )}
                    </div>
                </div>
            </div>

            {/* List Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-8">
                <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 border border-gray-200 shadow-sm">
                    <h3 className="font-bold text-gray-800 mb-1">Referrals I have sent</h3>
                    <p className="text-xs text-gray-500 mb-6">Where they went and who picked them up</p>
                    <div className="space-y-4">
                        {metrics.sentList?.map((ref: any) => (
                            <div key={ref.id} className="flex flex-col gap-1 pb-3 border-b border-gray-50 last:border-0 hover:bg-[#2B87C2]/10 p-2 rounded-lg transition-colors">
                                <div className="flex items-center justify-between">
                                    <span className="font-semibold text-sm">{ref.clientName} <span className="ml-2 text-[10px] bg-[#2B87C2]/20 px-2 py-0.5 rounded-full text-[#2B87C2]">{ref.departmentName}</span></span>
                                </div>
                                <div className="text-xs text-gray-500">
                                    Assigned to {ref.assignedToName || "Unassigned"}
                                </div>
                                <div className="mt-1">
                                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${ref.status === 'COMPLETED' ? 'bg-green-100 text-green-700' : 'bg-[#2B87C2]/20 text-[#2B87C2]'}`}>
                                        {ref.status || "OPEN"}
                                    </span>
                                </div>
                            </div>
                        ))}
                        {(!metrics.sentList || metrics.sentList.length === 0) && (
                            <p className="text-sm text-gray-400">No recent referrals sent.</p>
                        )}
                    </div>
                </div>

                <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 border border-gray-200 shadow-sm">
                    <h3 className="font-bold text-gray-800 mb-1">Referrals sent to me</h3>
                    <p className="text-xs text-gray-500 mb-6">Colleagues who referred clients to me</p>
                    <div className="space-y-4">
                        {metrics.receivedList?.map((ref: any) => (
                            <div key={ref.id} className="flex flex-col gap-1 pb-3 border-b border-gray-50 last:border-0 hover:bg-[#2B87C2]/10 p-2 rounded-lg transition-colors">
                                <div className="flex items-center justify-between">
                                    <span className="font-semibold text-sm">{ref.clientName}</span>
                                </div>
                                <div className="text-xs text-gray-500">
                                    Referred by {ref.createdByName}
                                </div>
                                <div className="mt-1">
                                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${ref.status === 'COMPLETED' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                                        {ref.status || "OPEN"}
                                    </span>
                                </div>
                            </div>
                        ))}
                        {(!metrics.receivedList || metrics.receivedList.length === 0) && (
                            <p className="text-sm text-gray-400">No recent referrals received.</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
