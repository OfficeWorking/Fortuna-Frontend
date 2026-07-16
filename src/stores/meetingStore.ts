import { create } from 'zustand';

interface MeetingState {
    pendingForms: any[];
    setPendingForms: (forms: any[]) => void;
    activeMeeting: any | null;
    setActiveMeeting: (meeting: any | null) => void;
}

export const useMeetingStore = create<MeetingState>((set) => ({
    pendingForms: [],
    setPendingForms: (forms) => set({ pendingForms: forms }),
    activeMeeting: null,
    setActiveMeeting: (meeting) => set({ activeMeeting: meeting })
}));
