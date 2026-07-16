import React, { useState, useEffect, useRef } from "react";
import { Check, ChevronsUpDown, X, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";
import { getAllStaff } from "@/api/userAPI";
import { useQuery } from "@tanstack/react-query";

interface RecipientSelectProps {
  value: string[]; // e.g., ["global:admin", "user:123"]
  onChange: (value: string[]) => void;
}

// Predefined Roles
const GLOBAL_ROLES = [
  { value: "global:super_admin", label: "@All Super Admins" },
  { value: "global:admin", label: "@All Admins" },
  { value: "global:staff", label: "@All Staff" },
  { value: "global:dh", label: "@All Departmental Heads" },
];

const CONTEXT_ROLES = [
  { value: "context:creator", label: "@Creator (Context)" },
  { value: "context:assignee", label: "@Assignee (Context)" },
  { value: "context:dh", label: "@Department Head (Context)" },
];

export function RecipientSelect({ value, onChange }: RecipientSelectProps) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [popoverWidth, setPopoverWidth] = useState<number>(0);
  const [inputValue, setInputValue] = useState("");

  // Fetch users
  const { data: staffData } = useQuery({
    queryKey: ["all-staff"],
    queryFn: () => getAllStaff(),
  });

  const staffList = staffData?.data?.staffs || [];
  
  const userOptions = staffList.map((user: any) => ({
    value: `user:${user.id}`,
    label: `${user.fullName} (${user.email})`,
  }));

  const customEmails = value
    .filter((val) => !val.startsWith("global:") && !val.startsWith("context:") && !val.startsWith("user:"))
    .map((email) => ({
      value: email,
      label: email,
    }));

  const allOptions = [...GLOBAL_ROLES, ...CONTEXT_ROLES, ...userOptions, ...customEmails];

  const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(inputValue);
  const isExistingEmail = allOptions.some(opt => opt.value === inputValue);
  const showCustomEmail = isEmail && !isExistingEmail;

  useEffect(() => {
    if (triggerRef.current) {
      setPopoverWidth(triggerRef.current.offsetWidth);
    }
  }, [open]);

  const handleSelect = (currentValue: string) => {
    if (value.includes(currentValue)) {
      onChange(value.filter((val) => val !== currentValue));
    } else {
      onChange([...value, currentValue]);
    }
  };

  const handleRemove = (valToRemove: string, e: React.MouseEvent) => {
    e.stopPropagation();
    onChange(value.filter((val) => val !== valToRemove));
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          ref={triggerRef}
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between h-auto min-h-11 rounded-xl bg-gray-50/50 border-gray-200 font-normal py-2"
        >
          <div className="flex flex-wrap gap-1">
            {value.length === 0 && <span className="text-muted-foreground">Select recipients...</span>}
            {value.map((val) => {
              const option = allOptions.find((opt) => opt.value === val);
              if (!option) return null;
              
              // Color coding based on type
              let badgeStyle = "bg-blue-100 text-blue-800 hover:bg-blue-200";
              if (val.startsWith("global:")) badgeStyle = "bg-purple-100 text-purple-800 hover:bg-purple-200";
              if (val.startsWith("context:")) badgeStyle = "bg-green-100 text-green-800 hover:bg-green-200";
              
              return (
                <Badge
                  key={val}
                  variant="secondary"
                  className={cn("mr-1 mb-1 font-medium px-2 py-0.5", badgeStyle)}
                >
                  {option.label}
                  <div
                    className="ml-1 ring-offset-background rounded-full outline-hidden focus:ring-2 focus:ring-ring focus:ring-offset-2 cursor-pointer"
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        handleRemove(val, e as any);
                      }
                    }}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                    }}
                    onClick={(e) => handleRemove(val, e)}
                  >
                    <X className="h-3 w-3 text-muted-foreground hover:text-foreground" />
                  </div>
                </Badge>
              );
            })}
          </div>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent 
        className="p-0" 
        style={{ width: popoverWidth > 0 ? `${popoverWidth}px` : 'auto' }}
        align="start"
      >
        <Command>
          <CommandInput 
            placeholder="Search roles, users or type email..." 
            value={inputValue}
            onValueChange={setInputValue}
          />
          <CommandEmpty>No recipient found.</CommandEmpty>
          <CommandList className="max-h-64 overflow-y-auto">
            {showCustomEmail && (
              <CommandGroup heading="Custom Email">
                <CommandItem
                  value={inputValue}
                  onSelect={() => {
                    handleSelect(inputValue);
                    setInputValue("");
                  }}
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Add "{inputValue}"
                </CommandItem>
              </CommandGroup>
            )}
            <CommandGroup heading="Global Roles (All Users in Role)">
              {GLOBAL_ROLES.map((role) => (
                <CommandItem
                  key={role.value}
                  value={role.label}
                  onSelect={() => handleSelect(role.value)}
                >
                  <Check
                    className={cn(
                      "mr-2 h-4 w-4",
                      value.includes(role.value) ? "opacity-100" : "opacity-0"
                    )}
                  />
                  {role.label}
                </CommandItem>
              ))}
            </CommandGroup>
            <CommandGroup heading="Contextual Roles (Dynamic per Event)">
              {CONTEXT_ROLES.map((role) => (
                <CommandItem
                  key={role.value}
                  value={role.label}
                  onSelect={() => handleSelect(role.value)}
                >
                  <Check
                    className={cn(
                      "mr-2 h-4 w-4",
                      value.includes(role.value) ? "opacity-100" : "opacity-0"
                    )}
                  />
                  {role.label}
                </CommandItem>
              ))}
            </CommandGroup>
            <CommandGroup heading="Specific Staff Members">
              {userOptions.map((user: any) => (
                <CommandItem
                  key={user.value}
                  value={user.label}
                  onSelect={() => handleSelect(user.value)}
                >
                  <Check
                    className={cn(
                      "mr-2 h-4 w-4",
                      value.includes(user.value) ? "opacity-100" : "opacity-0"
                    )}
                  />
                  {user.label}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
