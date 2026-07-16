import * as React from "react";
import { Check, ChevronsUpDown, X, Search, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";
import { getAllStaff } from "@/api/userAPI";
import { getAllClients } from "@/api/clientsAPI";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export interface Attendee {
    label: string;
    value: string; // email
    image?: string;
    type: "staff" | "client" | "external";
}

interface AttendeeSelectorProps {
    value: string[];
    onChange: (value: string[]) => void;
}

export function AttendeeSelector({ value, onChange }: AttendeeSelectorProps) {
    const [open, setOpen] = React.useState(false);
    const [inputValue, setInputValue] = React.useState("");
    const [searchResults, setSearchResults] = React.useState<Attendee[]>([]);
    const [loading, setLoading] = React.useState(false);
    const [width, setWidth] = React.useState(0);
    const containerRef = React.useRef<HTMLDivElement>(null);

    React.useEffect(() => {
        const updateWidth = () => {
            if (containerRef.current) {
                setWidth(containerRef.current.offsetWidth);
            }
        };

        updateWidth();
        window.addEventListener("resize", updateWidth);
        return () => window.removeEventListener("resize", updateWidth);
    }, []);

    React.useEffect(() => {
        const query = inputValue.trim();
        if (query.length < 2) {
            setSearchResults([]);
            setLoading(false);
            return;
        }

        setLoading(true);

        const timer = setTimeout(async () => {
            try {
                const [staffRes, clientsRes] = await Promise.all([
                    getAllStaff({ search: query }),
                    getAllClients(query),
                ]);

                const staffList = (staffRes.data?.staffs || []).map((u: any) => ({
                    label: u.fullName || u.email,
                    value: u.email,
                    image: u.profilePicUrl,
                    type: "staff" as const,
                }));

                const clientList = (clientsRes.data?.clients || []).map((c: any) => ({
                    label: c.fullName || c.email,
                    value: c.email,
                    image: undefined,
                    type: "client" as const,
                }));

                setSearchResults([...staffList, ...clientList]);
            } catch (error) {
                console.error("Failed to fetch attendees", error);
            } finally {
                setLoading(false);
            }
        }, 500);

        return () => clearTimeout(timer);
    }, [inputValue]);

    const handleSelect = (email: string) => {
        if (value.includes(email)) {
            onChange(value.filter((v) => v !== email));
        } else {
            onChange([...value, email]);
        }
    };

    const handleRemove = (email: string) => {
        onChange(value.filter((v) => v !== email));
    };

    const handleCreateOption = () => {
        if (inputValue && !value.includes(inputValue)) {
            onChange([...value, inputValue]);
            setInputValue("");
        }
    };

    const isValidEmail = (email: string) => {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    const getInitials = (name: string) => {
        return name
            .split(" ")
            .map((n) => n[0])
            .join("")
            .toUpperCase()
            .slice(0, 2);
    };

    return (
        <div className="flex flex-col gap-2" ref={containerRef}>
            <div className="flex flex-wrap gap-1">
                {value.map((email) => (
                    <Badge key={email} variant="secondary" className="gap-1 pr-0.5">
                        {email}
                        <button
                            className="ml-1 ring-offset-background rounded-full outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 hover:bg-secondary/80"
                            onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                    handleRemove(email);
                                }
                            }}
                            onMouseDown={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                            }}
                            onClick={() => handleRemove(email)}
                        >
                            <X className="h-3 w-3 text-muted-foreground hover:text-foreground" />
                        </button>
                    </Badge>
                ))}
            </div>
            <Popover open={open} onOpenChange={setOpen} modal={true}>
                <PopoverTrigger asChild>
                    <Button
                        variant="outline"
                        role="combobox"
                        aria-expanded={open}
                        className="w-full justify-between h-11 bg-white border-gray-200 rounded-xl px-4 text-sm hover:bg-white"
                    >
                        {value.length > 0 ? `${value.length} selected` : "Select attendees..."}
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                </PopoverTrigger>
                <PopoverContent className="p-0 z-[100]" style={{ width }} align="start" side="bottom">
                    <div className="flex flex-col p-2 gap-2">
                        <div className="relative">
                            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search staff, clients or enter email..."
                                value={inputValue}
                                onChange={(e) => setInputValue(e.target.value)}
                                className="pl-9 h-9"
                                autoFocus
                            />
                        </div>

                        <div className="max-h-[300px] overflow-y-auto pointer-events-auto flex flex-col gap-1 p-1">
                            {loading && (
                                <div className="py-6 text-center text-sm text-muted-foreground flex items-center justify-center gap-2">
                                    <Loader2 className="h-4 w-4 animate-spin text-[#2B87C2]" /> Loading...
                                </div>
                            )}

                            {!loading && (
                                <>
                                    {/* Add external option (always visible when valid email typed and not already selected) */}
                                    {isValidEmail(inputValue) && !value.includes(inputValue) && (
                                        <div
                                            className="px-2 py-1.5 cursor-pointer hover:bg-accent hover:text-accent-foreground rounded-sm text-sm border-b border-border/50 mb-1 font-medium text-left"
                                            onClick={handleCreateOption}
                                        >
                                            Add external: <strong className="text-[#2B87C2]">{inputValue}</strong>
                                        </div>
                                    )}

                                    {/* Empty State (when no search results and not typing a new valid email) */}
                                    {searchResults.length === 0 && !isValidEmail(inputValue) && (
                                        <div className="py-6 text-center text-sm text-muted-foreground">
                                            No attendee found.
                                        </div>
                                    )}

                                    {/* Results List */}
                                    {searchResults.map((person) => (
                                        <div
                                            key={person.value + person.type}
                                            onClick={() => handleSelect(person.value)}
                                            className={cn(
                                                "flex items-center gap-3 p-2 rounded-sm cursor-pointer hover:bg-accent hover:text-accent-foreground text-sm group transition-colors",
                                                value.includes(person.value) && "bg-accent/50"
                                            )}
                                        >
                                            <Check
                                                className={cn(
                                                    "mr-1 h-4 w-4 shrink-0 transition-opacity",
                                                    value.includes(person.value) ? "opacity-100" : "opacity-0"
                                                )}
                                            />
                                            <Avatar className="h-8 w-8 shrink-0 border border-border/50">
                                                <AvatarImage src={person.image} />
                                                <AvatarFallback>{getInitials(person.label)}</AvatarFallback>
                                            </Avatar>
                                            <div className="flex flex-col min-w-0 text-left">
                                                <span className="font-medium truncate">{person.label}</span>
                                                <span className="text-xs text-muted-foreground truncate">{person.value}</span>
                                            </div>
                                        </div>
                                    ))}
                                </>
                            )}
                        </div>
                    </div>
                </PopoverContent>
            </Popover>
        </div>
    );
}
