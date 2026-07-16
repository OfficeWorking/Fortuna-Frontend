import { cn } from "@/lib/utils";
import logoSrc from "@/assets/loading_logo.png";

interface CustomSpinnerProps {
    className?: string;
    size?: number;
    showText?: boolean;
    variant?: 'inline' | 'modal';
    fixed?: boolean;
}

export function CustomSpinner({ 
    className, 
    size, 
    showText = true, 
    variant = 'inline',
    fixed = false
}: CustomSpinnerProps) {
    const defaultSize = size || (variant === 'modal' ? 96 : 64);

    if (variant === 'modal') {
        const overlayClasses = fixed 
            ? "fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[9999] flex items-center justify-center p-4"
            : "absolute inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4";

        return (
            <div className={overlayClasses}>
                <div className={cn("bg-white dark:bg-slate-800 p-8 rounded-2xl shadow-2xl flex flex-col items-center justify-center gap-4 border border-gray-100 dark:border-slate-700 min-w-[280px] text-center animate-in fade-in zoom-in-95 duration-200", className)}>
                    <div 
                        className="flex items-center justify-center overflow-hidden"
                        style={{ width: defaultSize, height: defaultSize }}
                    >
                        <img 
                            src={logoSrc}
                            alt="Loading..."
                            className="w-full h-full object-contain pointer-events-none animate-pulse"
                        />
                    </div>
                    {showText && (
                        <p className="text-sm font-semibold text-gray-700 dark:text-gray-200 tracking-wide">
                            Loading... please wait
                        </p>
                    )}
                </div>
            </div>
        );
    }

    return (
        <div className={cn("flex flex-col items-center justify-center gap-2", className)}>
            <div 
                className="flex items-center justify-center overflow-hidden animate-pulse"
                style={{ width: defaultSize, height: defaultSize }}
            >
                <img 
                    src={logoSrc}
                    alt="Loading..."
                    className="w-full h-full object-contain pointer-events-none"
                />
            </div>
            {showText && (
                <p className="text-sm text-gray-500 font-medium animate-pulse">Loading... please wait</p>
            )}
        </div>
    );
}

