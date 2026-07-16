import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ClientDeal } from '@/types';

export interface SelectedService {
    serviceId: string;
    serviceName: string;
    departmentId: string;
    departmentName: string;
}

interface ReferralState {
    currentStep: number;
    searchQuery: string;
    selectedClient: ClientDeal | null;
    selectedDepartmentId: string;
    selectedServices: SelectedService[];
    backgroundSummary: string;
    isMandatoryFlow: boolean;
    prepopulatedData: any | null;
}

export const useReferralStore = create<ReferralState>()(
    persist(
        (): ReferralState => ({
            currentStep: 1,
            searchQuery: '',
            selectedClient: null,
            selectedDepartmentId: '',
            selectedServices: [],
            backgroundSummary: '',
            isMandatoryFlow: false,
            prepopulatedData: null,
        }),
        {
            name: 'referral-storage',
            partialize: (state: ReferralState) => ({
                currentStep: state.currentStep,
                selectedClient: state.selectedClient,
                selectedDepartmentId: state.selectedDepartmentId,
                selectedServices: state.selectedServices,
                backgroundSummary: state.backgroundSummary,
                isMandatoryFlow: state.isMandatoryFlow,
                prepopulatedData: state.prepopulatedData,
            }),
        }
    )
);

export const setCurrentStep = (step: number) => useReferralStore.setState({ currentStep: step });
export const setSearchQuery = (query: string) => useReferralStore.setState({ searchQuery: query });
export const setSelectedClient = (client: ClientDeal | null) => useReferralStore.setState({ selectedClient: client });
export const setSelectedDepartmentId = (id: string) => useReferralStore.setState({ selectedDepartmentId: id });
export const toggleServiceSelection = (service: SelectedService) => useReferralStore.setState((state) => {
    const exists = state.selectedServices.some(s => s.serviceId === service.serviceId);
    if (exists) {
        return { selectedServices: state.selectedServices.filter(s => s.serviceId !== service.serviceId) };
    }
    return { selectedServices: [...state.selectedServices, service] };
});

export const removeServiceSelection = (serviceId: string) => useReferralStore.setState((state) => ({
    selectedServices: state.selectedServices.filter(s => s.serviceId !== serviceId)
}));

export const setBackgroundSummary = (summary: string) => useReferralStore.setState({ backgroundSummary: summary });

export const setMandatoryFlowData = (isMandatoryFlow: boolean, data: any) => useReferralStore.setState({
    isMandatoryFlow,
    prepopulatedData: data
});

export const resetForm = () => {
    useReferralStore.setState({
        currentStep: 1,
        searchQuery: '',
        selectedClient: null,
        selectedDepartmentId: '',
        selectedServices: [],
        backgroundSummary: '',
        isMandatoryFlow: false,
        prepopulatedData: null,
    });
    // Remove it from localStorage immediately too
    localStorage.removeItem('referral-storage');
};
