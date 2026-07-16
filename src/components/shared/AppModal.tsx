import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { useModalStore, closeModal } from "@/stores/modalStore";

export function AppModal() {
    const { isOpen, content, title, description, maxWidth, maxHeight, hideCloseButton, disableBackdropClose } = useModalStore();

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && closeModal()}>
            <DialogContent
                className={`w-full p-0 border-none shadow-2xl rounded-3xl flex flex-col overflow-hidden ${hideCloseButton ? "[&>button.absolute]:hidden" : ""}`}
                style={{
                    maxWidth: maxWidth || '650px',
                    maxHeight: maxHeight ? `min(${maxHeight}, 90vh)` : '90vh',
                    height: maxHeight ? '100%' : 'auto'
                }}
                onInteractOutside={(e) => disableBackdropClose && e.preventDefault()}
            >
                <DialogTitle className="sr-only">
                    {title || "Modal content"}
                </DialogTitle>
                {(title || description) && (
                    <DialogHeader className="p-6 pb-0">
                        {title && <div className="text-2xl font-bold text-[#1E293B]">{title}</div>}
                        {description && <DialogDescription>{description}</DialogDescription>}
                    </DialogHeader>
                )}
                <div className="flex-1 flex flex-col min-h-0 ">
                    {content}
                </div>
            </DialogContent>
        </Dialog>
    );
}
