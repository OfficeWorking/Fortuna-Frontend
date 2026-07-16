import { create } from 'zustand';
import type { ReactNode } from 'react';

interface ModalState {
    isOpen: boolean;
    content: ReactNode | null;
    title?: string;
    description?: string;
    maxWidth?: string;
    maxHeight?: string;
    hideCloseButton?: boolean;
    disableBackdropClose?: boolean;
}

export const useModalStore = create<ModalState>(() => ({
    isOpen: false,
    content: null,
    title: '',
    description: '',
    maxWidth: '',
    maxHeight: '',
    hideCloseButton: false,
    disableBackdropClose: false
}));

export const openModal = (
    content: ReactNode, 
    title = '', 
    description = '', 
    maxWidth = '', 
    maxHeight = '', 
    hideCloseButton = false, 
    disableBackdropClose = false
) =>
    useModalStore.setState({
        isOpen: true,
        content,
        title,
        description,
        maxWidth,
        maxHeight,
        hideCloseButton,
        disableBackdropClose
    });

export const closeModal = () =>
    useModalStore.setState({ 
        isOpen: false, 
        content: null, 
        title: '', 
        description: '', 
        maxWidth: '', 
        maxHeight: '',
        hideCloseButton: false,
        disableBackdropClose: false
    });
