import { create } from "zustand";

interface ServiceState {
    services: any[];
    selectedService: any | null;
}

export const useServiceStore = create<ServiceState>(() => ({
    services: [],
    selectedService: null,
}));

export const setServices = (services: any[]) => useServiceStore.setState({ services });
export const setSelectedService = (service: any | null) => useServiceStore.setState({ selectedService: service });
