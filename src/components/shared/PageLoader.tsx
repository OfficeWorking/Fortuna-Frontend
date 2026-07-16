import { CustomSpinner } from "@/components/shared/CustomSpinner";
import { cn } from "@/lib/utils";

interface PageLoaderProps {
    className?: string;
}

export function PageLoader({ className }: PageLoaderProps) {
    return (
        <div className={cn("flex h-96 items-center justify-center", className)}>
            <CustomSpinner size={96} className={className} />
        </div>
    );
}
