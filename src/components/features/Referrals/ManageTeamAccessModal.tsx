import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { useGetMyTeamQuery, useSetTeamMemberAccessMutation } from "@/hooks/queries/departmentQueries";

type TeamMember = {
    id: string;
    fullName: string;
    email: string;
    canReferAnyClient: boolean;
};

/**
 * Opened from the Clients page by a department head the admin has allowed to manage
 * their team's client access. Lists the DH's own team members; flipping a switch
 * grants/revokes that individual's "view all clients" access. The change reflects on
 * the admin's Staff list too, since it writes the same User.canReferAnyClient flag.
 */
export function ManageTeamAccessModal() {
    const { data, isLoading } = useGetMyTeamQuery();
    const team: TeamMember[] = data?.data?.team || [];

    const setAccess = useSetTeamMemberAccessMutation({
        onSuccess: (res) => toast.success(res?.data?.msg || "Updated"),
    });

    return (
        <div className="flex flex-col gap-1 max-h-[60vh] overflow-y-auto pr-1">
            {isLoading ? (
                <p className="text-sm text-gray-500 py-6 text-center">Loading your team…</p>
            ) : team.length === 0 ? (
                <p className="text-sm text-gray-500 py-6 text-center">No team members in your department yet.</p>
            ) : (
                team.map((m) => (
                    <div
                        key={m.id}
                        className="flex items-center justify-between gap-3 py-3 px-2 border-b border-gray-100 last:border-b-0"
                    >
                        <div className="min-w-0">
                            <p className="text-sm font-medium text-gray-800 truncate">{m.fullName || "—"}</p>
                            <p className="text-xs text-gray-500 truncate">{m.email}</p>
                        </div>
                        <Switch
                            checked={!!m.canReferAnyClient}
                            disabled={setAccess.isPending}
                            onCheckedChange={(v) => setAccess.mutate({ userId: m.id, canReferAnyClient: v })}
                        />
                    </div>
                ))
            )}
        </div>
    );
}
