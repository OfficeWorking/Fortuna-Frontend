import { Edit2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ColumnDef } from "@/components/shared/AppTable";
import type { Department, Service } from "@/types";

// Page: admin/DepartmentsAndServices.tsx - Department columns
export const getDepartmentColumns = (
    onEditClick: (item: Department) => void
): ColumnDef<Department>[] => [
    { header: "Department Name", accessorKey: "departmentName", cellClassName: "font-medium text-gray-900", sortable: true },
    { header: "Services", accessorKey: "servicesCount", sortable: true },
    { header: "Created At", accessorKey: "createdAt", sortable: true, cell: (item) => new Date(item.createdAt).toLocaleDateString() },
    {
        header: "Action",
        headerClassName: "w-[120px] text-center",
        cellClassName: "text-center",
        cell: (item) => (
            <Button
                variant="outline"
                size="sm"
                onClick={() => onEditClick(item)}
                className="h-8 gap-2 border-gray-200 rounded-xl text-xs font-bold hover:bg-gray-50 text-gray-600"
            >
                <Edit2 className="w-3.5 h-3.5" />
                Edit
            </Button>
        )
    }
];

// Page: admin/DepartmentsAndServices.tsx - Service columns
export const getServiceColumns = (
    onEditClick: (item: Service) => void
): ColumnDef<Service>[] => [
    { header: "Service Name", accessorKey: "serviceName", cellClassName: "font-medium text-gray-900", sortable: true },
    { header: "Department", accessorKey: "departmentName", sortable: true },
    { header: "Created At", accessorKey: "createdAt", sortable: true, cell: (item) => new Date(item.createdAt).toLocaleDateString() },
    {
        header: "Action",
        headerClassName: "w-[120px] text-center",
        cellClassName: "text-center",
        cell: (item) => (
            <Button
                variant="outline"
                size="sm"
                onClick={() => onEditClick(item)}
                className="h-8 gap-2 border-gray-200 rounded-xl text-xs font-bold hover:bg-gray-50 text-gray-600"
            >
                <Edit2 className="w-3.5 h-3.5" />
                Edit
            </Button>
        )
    }
];
