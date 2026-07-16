import { Button } from "@/components/ui/button";
import { closeModal } from "@/stores/modalStore";
import {
    useReferralStore,
    setCurrentStep,
    setSearchQuery,
    setSelectedClient,
    setSelectedDepartmentId,
    toggleServiceSelection,
    removeServiceSelection,
    resetForm
} from "@/stores/referralStore";
import { useGetClientsByOwnerEmailQuery, fetchClientByExactEmailQuery } from "@/hooks/api/useClientQueries";
import { useGetApprovedReferralClientsQuery } from "@/hooks/api/useReferralRequestQueries";
import { useGetAllDepartmentsQuery } from "@/hooks/queries/departmentQueries";
import { useGetServicesByDepartmentIdQuery } from "@/hooks/queries/serviceQueries";
import { useEffect, useState } from "react";
import { useAuthStore } from "@/stores/auth";
import { useCreateReferrals } from "@/hooks/api/useReferralQueries";
import { toast } from "sonner";
import { SelectClientStep } from "./Steps/SelectClientStep";
import { AssignStaffStep } from "./Steps/AssignStaffStep";
import { ReviewStep } from "./Steps/ReviewStep";
import { referralStatuses } from "@/constants/referralStatuses";

export function AddReferral({ prepopulatedData, isMandatoryFlow: propIsMandatoryFlow }: { prepopulatedData?: any, isMandatoryFlow?: boolean }) {
    const {
        currentStep,
        searchQuery,
        selectedClient,
        selectedDepartmentId,
        selectedServices,
        backgroundSummary,
    } = useReferralStore();

    const storeIsMandatoryFlow = useReferralStore((state) => state.isMandatoryFlow);
    const resolvedIsMandatoryFlow = propIsMandatoryFlow || storeIsMandatoryFlow;

    const storePrepopulatedData = useReferralStore((state) => state.prepopulatedData);
    const resolvedPrepopulatedData = prepopulatedData || storePrepopulatedData;

    const { currentUser } = useAuthStore();
    const [debouncedSearchQuery, setDebouncedSearchQuery] = useState(searchQuery);

    // 1. Initial "My Clients" list (no search term)
    const { data: myClientsData } = useGetClientsByOwnerEmailQuery(currentUser?.email);

    // 2. Search results (also constrained to owned clients)
    // Only search if query exists to save requests, default to empty array
    const { data: searchResultsData } = useGetClientsByOwnerEmailQuery(currentUser?.email, { search: debouncedSearchQuery });

    // Derived filtered clients from search results (this replaces the global search)
    const filteredClients = searchResultsData?.clients || [];

    // 3. Clients this staff member was approved to refer (via a referral request that
    // their department head approved). These are folded into "My Clients" so they can
    // be selected here even though the user does not own them.
    const { data: approvedClientsData } = useGetApprovedReferralClientsQuery();
    const approvedClients = approvedClientsData?.data?.clients || [];

    // Merge owned + approved clients, de-duplicating by id then email so an approved
    // client that also happens to be owned isn't listed twice.
    const ownedClients = myClientsData?.clients || [];
    const mergedMyClients = (() => {
        const seen = new Set<string>();
        const result: any[] = [];
        for (const c of [...ownedClients, ...approvedClients]) {
            const idKey = c?.id ? `id:${String(c.id).toLowerCase()}` : "";
            const emailKey = c?.email ? `email:${String(c.email).toLowerCase()}` : "";
            if ((idKey && seen.has(idKey)) || (emailKey && seen.has(emailKey))) continue;
            if (idKey) seen.add(idKey);
            if (emailKey) seen.add(emailKey);
            result.push(c);
        }
        return result;
    })();

    // Fetch up to 100 departments to ensure we get all active ones for the dropdown, bypassing default limit of 10
    const { data: departmentsData, isLoading: isDepartmentsLoading } = useGetAllDepartmentsQuery({ limit: 100, page: 1 } as any);
    const { data: servicesData } = useGetServicesByDepartmentIdQuery(selectedDepartmentId);

    const createReferralsMutation = useCreateReferrals();

    // Debounce client search
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearchQuery(searchQuery);
        }, 500);
        return () => clearTimeout(timer);
    }, [searchQuery]);

    // Handle Pre-population natively
    useEffect(() => {
        if (resolvedPrepopulatedData) {
            const prepopulateData = async () => {
                const initialServices = resolvedPrepopulatedData.servicesDiscussed || [];
                const defaultDepartmentId = initialServices.length > 0 ? initialServices[0].departmentId : "";
                let resolvedClientId: string | undefined = undefined;
                let resolvedHubspotId: string | undefined = undefined;
                let resolvedPhone = "N/A";
                try {
                    const res = await fetchClientByExactEmailQuery(resolvedPrepopulatedData.clientEmail);
                    const clients = res.data?.clients || [];
                    const exactMatch = clients.find((c: any) => c.email === resolvedPrepopulatedData.clientEmail);

                    if (exactMatch) {
                        if (exactMatch.phone) resolvedPhone = exactMatch.phone;
                        if (exactMatch.hubspotId) resolvedHubspotId = exactMatch.hubspotId;
                        resolvedClientId = exactMatch.id;
                    }
                } catch (error) {
                    console.error("Failed to fetch client phone during prepopulation", error);
                }

                useReferralStore.setState({
                    currentStep: 2,
                    selectedClient: {
                        id: resolvedClientId || resolvedPrepopulatedData.clientEmail,
                        clientId: resolvedClientId || resolvedPrepopulatedData.clientEmail,
                        hubspotId: resolvedHubspotId,
                        fullName: resolvedPrepopulatedData.clientName,
                        email: resolvedPrepopulatedData.clientEmail,
                        phone: resolvedPhone
                    } as any,
                    backgroundSummary: resolvedPrepopulatedData.backgroundSummary || "",
                    selectedServices: initialServices,
                    selectedDepartmentId: defaultDepartmentId
                });
            };

            prepopulateData();
        }
    }, [resolvedPrepopulatedData]);

    const handleCreate = () => {
        if (!selectedClient || selectedServices.length === 0) return;

        const referralsData = selectedServices.map(srv => {
            const rawClientId = selectedClient.clientId || selectedClient.id;
            const validClientId = (rawClientId === selectedClient.email || rawClientId === "external_client" || rawClientId === "offline_client") ? undefined : rawClientId;

            return {
                referrarName: "PENDING_ASSIGNMENT",
                referrarEmail: "pending@department.head",
                referrarPhone: "N/A",
                userServiceId: srv.serviceId,
                serviceName: srv.serviceName,
                departmentName: srv.departmentName,
                clientId: validClientId,
                clientName: selectedClient.fullName,
                clientEmail: selectedClient.email,
                clientPhone: selectedClient.phone,
                status: referralStatuses.open,
                backgroundSummary: backgroundSummary.trim()
            };
        });

        createReferralsMutation.mutate(referralsData, {
            onSuccess: () => {
                toast.success(`${selectedServices.length} Pending Referrals created successfully!`);
                resetForm();
                closeModal();
            },
            onError: (error: any) => {
                console.error("Referral creation failed:", error);
                toast.error("Failed to create referrals. Please try again.");
            }
        });
    };

    const allDepartments = departmentsData?.data?.depts || [];
    const departments = allDepartments.filter((dept: any) => dept.isActive == true);
    console.log("departments add referral", departments);
    const services = servicesData?.data?.services || [];
    const handleNext = () => {
        if (currentStep === 1 && !selectedClient) {
            toast.error("Please select a client first");
            return;
        }
        if (currentStep === 2 && selectedServices.length === 0) {
            toast.error("Please assign at least one service reference");
            return;
        }
        setCurrentStep(currentStep + 1);
    };
    const handleBack = () => setCurrentStep(currentStep - 1);

    return (
        <div className="bg-white px-8 pb-8 pt-0 h-full flex flex-col justify-start">
            <div className="flex items-center justify-between mb-2">
                <div className="flex gap-1.5">
                    {[1, 2, 3].map(step => (
                        <div
                            key={step}
                            className={`h-1.5 w-10 rounded-full transition-all duration-300 ${currentStep >= step ? "bg-[#73C14F] shadow-sm shadow-[#73C14F]/20" : "bg-gray-100"}`}
                        />
                    ))}
                </div>
                <div className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                    Step {currentStep} of 3
                </div>
            </div>

            <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
                {currentStep === 1 && (
                    <SelectClientStep
                        searchQuery={searchQuery}
                        setSearchQuery={setSearchQuery}
                        filteredClients={filteredClients}
                        myClients={mergedMyClients}
                        selectedClient={selectedClient}
                        setSelectedClient={setSelectedClient}
                    />
                )}
                {currentStep === 2 && (
                    <AssignStaffStep
                        selectedClient={selectedClient}
                        selectedDepartmentId={selectedDepartmentId}
                        setSelectedDepartmentId={setSelectedDepartmentId}
                        departments={departments}
                        isDepartmentsLoading={isDepartmentsLoading}
                        services={services}
                        toggleServiceSelection={toggleServiceSelection}
                        removeServiceSelection={removeServiceSelection}
                        selectedServices={selectedServices}
                    />
                )}
                {currentStep === 3 && (
                    <ReviewStep
                        selectedClient={selectedClient}
                        selectedServices={useReferralStore.getState().selectedServices}
                        currentUser={currentUser}
                    />
                )}
            </div>

            <div className="flex items-center justify-end gap-4 pt-4 mt-auto">
                {currentStep > (resolvedIsMandatoryFlow ? 2 : 1) && (
                    <Button
                        variant="ghost"
                        className="text-gray-500 h-12 px-8 font-bold hover:bg-gray-50 bg-white border border-gray-100 rounded-xl"
                        onClick={handleBack}
                    >
                        Back
                    </Button>
                )}
                {currentStep < 3 ? (
                    <Button
                        className="bg-[#2B87C2] hover:bg-[#236da1] text-white px-8 h-12 rounded-xl font-bold shadow-md shadow-[#2B87C2]/20 disabled:opacity-50"
                        onClick={handleNext}
                        disabled={
                            (currentStep === 1 && !selectedClient) ||
                            (currentStep === 2 && selectedServices.length === 0)
                        }
                    >
                        Next
                    </Button>
                ) : (
                    <Button
                        className="bg-[#2B87C2] hover:bg-[#236da1] text-white px-8 h-12 rounded-xl font-bold shadow-md shadow-[#2B87C2]/20 disabled:opacity-50"
                        onClick={handleCreate}
                        disabled={createReferralsMutation.isPending}
                    >
                        {createReferralsMutation.isPending ? "Creating..." : "Create Referrals"}
                    </Button>
                )}
            </div>
        </div>
    );
}
