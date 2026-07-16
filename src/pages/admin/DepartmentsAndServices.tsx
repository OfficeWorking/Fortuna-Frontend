import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
import { AppTable } from "@/components/shared/AppTable";
import { openModal } from "@/stores/modalStore";
import { CreateDepartmentModal } from "@/components/features/admin/CreateDepartmentModal";
import { CreateServiceModal } from "@/components/features/admin/CreateServiceModal";
import { useGetAllDepartmentsQuery } from "@/hooks/queries/departmentQueries";
import { getAllDepartments } from "@/api/departmentAPI";
import { useGetAllServicesQuery } from "@/hooks/queries/serviceQueries";
import { getAllServices } from "@/api/serviceAPI";
import { UpdateDepartmentModal } from "@/components/features/admin/UpdateDepartmentModal";
import { UpdateServiceModal } from "@/components/features/admin/UpdateServiceModal";
import { useUserStore, setRefetchStaff } from "@/stores/userStore";
import { useEffect } from "react";
import { getDepartmentColumns, getServiceColumns } from "@/constants/departmentConstants";
import { useTableState } from "@/hooks/useTableState";
import { cn } from "@/lib/utils";

export default function DepartmentsAndServices() {
    const { state, updateState } = useTableState();
    const [activeTab, setActiveTab] = useState<"departments" | "services">("departments");

    const { data: deptData, isLoading: isDeptLoading, isFetching: isDeptFetching, refetch: refetchDepts } = useGetAllDepartmentsQuery(state);
    const { data: serviceData, isLoading: isServiceLoading, isFetching: isServiceFetching, refetch: refetchServices } = useGetAllServicesQuery(state);

    const refetchStaff = useUserStore((state) => state.refetchStaff);

    useEffect(() => {
        if (refetchStaff) {
            refetchDepts();
            refetchServices();
            setRefetchStaff(false);
        }
    }, [refetchStaff]);

    const departments = deptData?.data?.depts || [];
    const deptPagination = deptData?.data?.pagination;
    const services = serviceData?.data?.services || [];
    const servicePagination = serviceData?.data?.pagination;

    const fetchFullData = async () => {
        const fullParams = {
            ...state,
            limit: 100000,
            page: 1
        };
        if (activeTab === "departments") {
            const res = await getAllDepartments(fullParams);
            return res?.data?.depts || [];
        } else {
            const res = await getAllServices(fullParams);
            return res?.data?.services || [];
        }
    };

    const deptColumns = getDepartmentColumns((item) =>
        openModal(<UpdateDepartmentModal dept={item} />, `Update Department - ${item.departmentName}`, "Management", "600px")
    );

    const serviceColumns = getServiceColumns((item) =>
        openModal(<UpdateServiceModal service={item} />, `Update Service - ${item.serviceName}`, "Management", "600px")
    );

    const handleCreate = () => {
        if (activeTab === "departments") {
            openModal(<CreateDepartmentModal />, "Create Department", "Management");
        } else {
            openModal(<CreateServiceModal />, "Create Service", "Management");
        }
    };

    return (
        <div className="space-y-2 p-2 pt-2 w-full flex-1 min-h-0 overflow-hidden flex flex-col">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div className="space-y-1">
                    <h1 className="text-xl lg:text-2xl font-bold text-gray-900">Departments & Services</h1>
                    <p className="text-sm text-gray-500">Manage your organization's departments and the services they provide.</p>
                </div>
                <Button
                    onClick={handleCreate}
                    className="bg-linear-to-r from-[#2B87C2] to-[#73C14F] hover:opacity-90 text-white px-6 rounded-xl h-11 transition-all"
                >
                    <Plus className="w-4 h-4 mr-2" />
                    {activeTab === "departments" ? "Create Department" : "Create Service"}
                </Button>
            </div>

            {/* Tabs */}
            <div className="flex items-center gap-8 border-b border-gray-100 pb-px">
                <button
                    onClick={() => setActiveTab("departments")}
                    className={cn(
                        "pb-4 text-sm font-bold transition-all relative",
                        activeTab === "departments" ? "text-[#2B87C2]" : "text-gray-400 hover:text-gray-600"
                    )}
                >
                    Departments
                    {activeTab === "departments" && (
                        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#2B87C2]" />
                    )}
                </button>
                <button
                    onClick={() => setActiveTab("services")}
                    className={cn(
                        "pb-4 text-sm font-bold transition-all relative",
                        activeTab === "services" ? "text-[#2B87C2]" : "text-gray-400 hover:text-gray-600"
                    )}
                >
                    Services
                    {activeTab === "services" && (
                        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#2B87C2]" />
                    )}
                </button>
            </div>

            {/* Filters & Table */}
            <div className="space-y-4">
                <div className="flex-1 min-h-0 relative flex flex-col">
                    <AppTable
                        isLoading={isDeptLoading || isServiceLoading}
                        isFetching={isDeptFetching || isServiceFetching}
                        data={(activeTab === "departments" ? departments : services) as any}
                        fetchFullData={fetchFullData}
                        columns={(activeTab === "departments" ? deptColumns : serviceColumns) as any}
                        striped
                        emptyMessage={activeTab === "departments" ? "No departments found." : "No services found."}
                        onSort={(key, direction) => updateState({ sortBy: key, sortOrder: direction })}
                        sortBy={state.sortBy}
                        sortOrder={state.sortOrder}
                        search={state.search}
                        onSearchChange={(value) => updateState({ search: value })}
                        searchPlaceholder={`Search ${activeTab}...`}
                        pagination={activeTab === "departments" ? (deptPagination ? {
                            currentPage: deptPagination.currentPage,
                            totalPages: deptPagination.totalPages,
                            limit: state.limit,
                            onPageChange: (page) => updateState({ page }),
                            onLimitChange: (limit) => updateState({ limit, page: 1 })
                        } : undefined) : (servicePagination ? {
                            currentPage: servicePagination.currentPage,
                            totalPages: servicePagination.totalPages,
                            limit: state.limit,
                            onPageChange: (page) => updateState({ page }),
                            onLimitChange: (limit) => updateState({ limit, page: 1 })
                        } : undefined)}
                        tableName="Department"
                    />
                </div>
            </div>
        </div>
    );
}
