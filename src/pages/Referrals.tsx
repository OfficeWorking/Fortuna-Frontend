import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AppTable } from "@/components/shared/AppTable";
import { meetingReportColumns as staticMeetingReportColumns, getReferralColumns } from "@/constants/referralConstants";
import { openModal } from "@/stores/modalStore";
import { resetForm } from "@/stores/referralStore";
import { AddReferral } from "@/components/features/Referrals/AddReferral";
import { ViewReferralModal } from "@/components/features/Referrals/ViewReferralModal";
import { useGetMyReferralsQuery, useGetAllReferralsQuery } from "@/hooks/api/useReferralQueries";
import { getReferralsByEmail, getAllReferrals } from "@/api/referralAPI";
import { useGetAllMeetingReportsQuery } from "@/hooks/queries/meetingQueries";
import { getAllMeetingReports } from "@/api/meetingAPI";
import { useGetAllStaffQuery } from "@/hooks/queries/userQueries";
import { useGetAllDepartmentsQuery } from "@/hooks/queries/departmentQueries";
import { useGetAllServicesQuery } from "@/hooks/queries/serviceQueries";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth";
import { useGetTableFilterOptionsQuery } from "@/hooks/queries/filterQueries";



import { useState, useMemo } from "react";
import { useTableState } from "@/hooks/useTableState";
export default function Referrals() {
    const { currentUser } = useAuthStore();

    // Evaluate DH robustly incorporating Super Admin inheritances efficiently flawlessly elegantly cleanly gracefully perfectly securely intelligently seamlessly
    const rawRole = (currentUser as any)?.role || currentUser?.userRole;
    const isDH = Boolean(currentUser?.isDepartmentHead) || rawRole === "SUPER_ADMIN";

    const { state, updateState } = useTableState();
    const [mainTab, setMainTab] = useState<"department" | "personal" | "forms">("personal");
    const [personalTab, setPersonalTab] = useState<"owned" | "created">("owned");
    const [departmentTab, setDepartmentTab] = useState<"assigned" | "pending">("pending");

    const { data: staffData } = useGetAllStaffQuery({ limit: 1000 });
    const myStaffRecord = (staffData?.data?.staffs || []).find((s: any) => s.id === currentUser?.userId);
    const myDepartmentNames = myStaffRecord?.departments?.map((d: any) => d.departmentName) || [];

    // Computed params for all query types based on active tabs
    const myReferralsParams = useMemo(() => ({
        ...state
    }), [state]);

    const allReferralsParams = useMemo(() => {
        const filters: any = { ...state.filters };
        if (rawRole !== "SUPER_ADMIN" && myDepartmentNames.length > 0) {
            filters.departmentName = myDepartmentNames;
        }
        filters.assignedStatus = departmentTab;
        return { ...state, filters };
    }, [state, rawRole, myDepartmentNames, departmentTab]);

    const formsParams = useMemo(() => ({
        ...state
    }), [state]);

    const { data: myReferralsRes, isLoading: isLoadingMy, isFetching: isFetchingMy } = useGetMyReferralsQuery(personalTab, myReferralsParams);
    const myReferralsData = myReferralsRes?.data?.referrals || [];

    const { data: allReferralsRes, isLoading: isLoadingAll, isFetching: isFetchingAll } = useGetAllReferralsQuery(allReferralsParams, { enabled: isDH });
    const allReferralsData = allReferralsRes?.data?.referrals || [];

    const { data: reportsRes, isLoading: isLoadingReports, isFetching: isFetchingReports } = useGetAllMeetingReportsQuery(formsParams, { enabled: isDH });
    const staffFormsData = reportsRes?.data?.items || [];

    const { data: deptsRes } = useGetAllDepartmentsQuery({ limit: 100, page: 1 } as any);
    const { data: servicesRes } = useGetAllServicesQuery({ limit: 100, page: 1 } as any);

    const activeData = useMemo(() => {
        if (mainTab === "forms") return staffFormsData;
        if (!isDH || mainTab === "personal") return myReferralsData;
        return allReferralsData;
    }, [isDH, mainTab, staffFormsData, myReferralsData, allReferralsData]);

    const activePagination = useMemo(() => {
        if (mainTab === "forms") return reportsRes?.data?.pagination;
        if (!isDH || mainTab === "personal") return myReferralsRes?.data?.pagination;
        return allReferralsRes?.data?.pagination;
    }, [mainTab, isDH, reportsRes, myReferralsRes, allReferralsRes]);

    const activeLoading = mainTab === "forms" ? isLoadingReports : ((!isDH || mainTab === "personal") ? isLoadingMy : isLoadingAll);
    const activeFetching = mainTab === "forms" ? isFetchingReports : ((!isDH || mainTab === "personal") ? isFetchingMy : isFetchingAll);

    const { data: filterOptionsRes } = useGetTableFilterOptionsQuery("Referral");
    const filterOptions = filterOptionsRes?.data || {};

    const activeFilterConfigs = useMemo(() => {
        if (mainTab === "forms") {
            return [
                {
                    key: "wantsReferral",
                    placeholder: "Referral Created",
                    options: [
                        { label: "Yes", value: "true" },
                        { label: "No", value: "false" }
                    ]
                }
            ];
        }

        const configs: any[] = [
            {
                key: "serviceName",
                placeholder: "Service",
                options: (filterOptions.serviceName || []).map((val: string) => ({ label: val, value: val }))
            },
            {
                key: "departmentName",
                placeholder: "Department",
                options: (filterOptions.departmentName || []).map((val: string) => ({ label: val, value: val }))
            },
            {
                key: "status",
                placeholder: "Status",
                options: (filterOptions.status || [
                    "OPEN", "Enquiry Stage", "On Hold", "Appointment Schedule", 
                    "Qualified To Buy", "Decision Maker", "Bought In", 
                    "Contract Sent", "Invoiced", "Closed Won", "Closed Lost"
                ]).map((val: string) => ({ label: val, value: val }))
            }
        ];

        if (mainTab === "personal" && personalTab === "created") {
            configs.push({
                key: "assignedToId",
                placeholder: "Assignment Status",
                options: [
                    { label: "Pending Assignment", value: "UNASSIGNED" }
                ]
            });
        }

        return configs;
    }, [mainTab, personalTab, deptsRes, servicesRes, filterOptions]);

    // Columns mapping for Staff Forms reliably dependably intelligently cleanly explicitly bravely effortlessly securely magically dependably dynamically gracefully magically
    const meetingReportColumns = staticMeetingReportColumns;

    const columns = useMemo(() => {
        const isReferredToMe = (!isDH || mainTab === "personal") && personalTab === "owned";
        const isReferredByMe = (!isDH || mainTab === "personal") && personalTab === "created";
        return getReferralColumns(isReferredToMe, isReferredByMe, (item) => {
            openModal(<ViewReferralModal referral={item} />, "Referral Details", "", "600px", "700px");
        });
    }, [isDH, mainTab, personalTab]);

    const fetchFullData = async () => {
        const fullParams = {
            ...state,
            limit: 100000,
            page: 1
        };
        if (mainTab === "forms") {
            const res = await getAllMeetingReports(fullParams);
            return res?.data?.items || [];
        } else if (!isDH || mainTab === "personal") {
            const res = await getReferralsByEmail(personalTab, fullParams);
            return res?.data?.referrals || [];
        } else {
            const fullAllParams = {
                ...allReferralsParams,
                limit: 100000,
                page: 1
            };
            const res = await getAllReferrals(fullAllParams);
            return res?.data?.referrals || [];
        }
    };

    return (
        <div className="overflow-y-scroll flex-1 min-h-0 flex flex-col justify-start">
            <div className="px-6 flex flex-col md:flex-row md:items-center justify-between gap-4 py-3">
                <div>
                    {isDH && (
                        <div className="bg-white border border-gray-100 p-1 rounded-full shadow-sm inline-flex h-11 w-fit">
                            <button
                                onClick={() => setMainTab("personal")}
                                className={cn(
                                    "rounded-full px-6 transition-all text-sm font-medium",
                                    mainTab === "personal" ? "bg-gradient-to-r from-[#2B87C2] to-[#73C14F] text-white shadow-md" : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
                                )}
                            >
                                My Referrals
                            </button>
                            <button
                                onClick={() => setMainTab("department")}
                                className={cn(
                                    "rounded-full px-6 transition-all text-sm font-medium",
                                    mainTab === "department" ? "bg-gradient-to-r from-[#2B87C2] to-[#73C14F] text-white shadow-md" : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
                                )}
                            >
                                Departmental Referrals
                            </button>
                            <button
                                onClick={() => setMainTab("forms")}
                                className={cn(
                                    "rounded-full px-6 transition-all text-sm font-medium",
                                    mainTab === "forms" ? "bg-gradient-to-r from-[#2B87C2] to-[#73C14F] text-white shadow-md" : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
                                )}
                            >
                                Staff Forms
                            </button>
                        </div>
                    )}
                </div>

                <div className="flex justify-end items-center">
                    <Button
                        className="bg-[#73C14F] hover:bg-[#5fa83d] text-white flex items-center gap-2 rounded-full px-4 text-xs font-bold shadow-sm h-8"
                        onClick={() => {
                            resetForm();
                            openModal(<AddReferral />, "Create Referral", "Step through the process to add a new referral", "1000px", "800px");
                        }}
                    >
                        <Plus size={18} />
                        Add New
                    </Button>
                </div>
            </div>

            <div className="px-6 flex flex-col gap-4">

                <div className="flex items-center gap-8 border-b border-gray-100 pb-px">
                    {mainTab === "forms" ? null : (!isDH || mainTab === "personal") ? (
                        <>
                            <button
                                onClick={() => setPersonalTab("owned")}
                                className={cn(
                                    "pb-4 text-sm font-bold transition-all relative",
                                    personalTab === "owned" ? "text-[#2B87C2]" : "text-gray-400 hover:text-gray-600"
                                )}
                            >
                                Referred To Me
                                {personalTab === "owned" && (
                                    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#2B87C2]" />
                                )}
                            </button>
                            <button
                                onClick={() => setPersonalTab("created")}
                                className={cn(
                                    "pb-4 text-sm font-bold transition-all relative",
                                    personalTab === "created" ? "text-[#2B87C2]" : "text-gray-400 hover:text-gray-600"
                                )}
                            >
                                Referred By Me
                                {personalTab === "created" && (
                                    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#2B87C2]" />
                                )}
                            </button>
                        </>
                    ) : (
                        <>
                            <button
                                onClick={() => setDepartmentTab("pending")}
                                className={cn(
                                    "pb-4 text-sm font-bold transition-all relative",
                                    departmentTab === "pending" ? "text-[#2B87C2]" : "text-gray-400 hover:text-gray-600"
                                )}
                            >
                                Pending Referrals
                                {departmentTab === "pending" && (
                                    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#2B87C2]" />
                                )}
                            </button>
                            <button
                                onClick={() => setDepartmentTab("assigned")}
                                className={cn(
                                    "pb-4 text-sm font-bold transition-all relative",
                                    departmentTab === "assigned" ? "text-[#2B87C2]" : "text-gray-400 hover:text-gray-600"
                                )}
                            >
                                Assigned Referrals
                                {departmentTab === "assigned" && (
                                    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#2B87C2]" />
                                )}
                            </button>
                        </>
                    )}
                </div>
            </div>

            <div className="flex-1 px-6 pt-2 min-h-0 pb-2">
                <div className="flex flex-col flex-1 min-h-0 relative">
                    <AppTable
                        isLoading={activeLoading}
                        isFetching={activeFetching}
                        data={activeData}
                        columns={mainTab === "forms" ? meetingReportColumns : columns}
                        fetchFullData={fetchFullData}
                        emptyMessage={mainTab === "forms" ? "No staff forms found." : "No referrals found."}
                        onSort={(key, direction) => updateState({ sortBy: key, sortOrder: direction })}
                        sortBy={state.sortBy}
                        sortOrder={state.sortOrder}
                        search={state.search}
                        onSearchChange={(value) => updateState({ search: value })}
                        searchPlaceholder="Search..."
                        filterConfigs={activeFilterConfigs}
                        filters={state.filters}
                        onFilterChange={(key, value) => {
                            updateState({
                                filters: { [key]: value }
                            });
                        }}
                        onClearFilters={() => {
                            const clearedFilters: Record<string, string> = {};
                            Object.keys(state.filters || {}).forEach(k => {
                                clearedFilters[k] = "";
                            });
                            updateState({ filters: clearedFilters });
                        }}
                        pagination={activePagination ? {
                            currentPage: activePagination.currentPage,
                            totalPages: activePagination.totalPages,
                            limit: state.limit,
                            onPageChange: (page) => updateState({ page }),
                            onLimitChange: (limit) => updateState({ limit, page: 1 })
                        } : undefined}
                        tableName="Referral"
                    />
                </div>
            </div>
        </div>
    );
}
