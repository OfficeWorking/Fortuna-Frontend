import { InteractionRequiredAuthError, type IPublicClientApplication } from "@azure/msal-browser";
import { loginRequest } from "@/config/auth/auth-config";

/**
 * Helper to acquire token silently or interactively
 */
export async function getGraphToken(instance: IPublicClientApplication, account: any, allowInteraction = true): Promise<string> {
    const { prompt, ...silentRequest } = loginRequest;
    const request = {
        ...silentRequest,
        account: account
    };

    try {
        const response = await instance.acquireTokenSilent(request);
        return response.accessToken;
    } catch (e) {
        if (e instanceof InteractionRequiredAuthError && allowInteraction) {
            const popupRequest = {
                ...loginRequest,
                account: account
            };
            const response = await instance.acquireTokenPopup(popupRequest);
            return response.accessToken;
        }
        throw e;
    }
}

export const graphConfig = {
    graphMeEndpoint: "https://graph.microsoft.com/v1.0/me",
};

/**
 * Fetch calendar events for a date range
 */
export async function getCalendarEvents(accessToken: string, start: Date, end: Date) {
    const startStr = start.toISOString();
    const endStr = end.toISOString();

    // Select specific fields to reduce payload and explicitly set top to bypass 10-item default pagination
    const query = `?startDateTime=${startStr}&endDateTime=${endStr}&$top=999&$select=subject,start,end,organizer,isOnlineMeeting,onlineMeetingProvider,webLink,isCancelled`;

    const headers = new Headers();
    const bearer = `Bearer ${accessToken}`;
    headers.append("Authorization", bearer);
    headers.append("Prefer", `outlook.timezone="${Intl.DateTimeFormat().resolvedOptions().timeZone}"`);

    const options = {
        method: "GET",
        headers: headers
    };

    const response = await fetch(`${graphConfig.graphMeEndpoint}/calendarView${query}`, options);
    if (!response.ok) throw new Error(`Error fetching events: ${response.statusText}`);

    return await response.json();
}

/**
 * Create a Teams meeting
 */
export async function createTeamsMeeting(accessToken: string, event: any) {
    const headers = new Headers();
    const bearer = `Bearer ${accessToken}`;

    headers.append("Authorization", bearer);
    headers.append("Content-Type", "application/json");

    const options = {
        method: "POST",
        headers: headers,
        body: JSON.stringify(event)
    };

    const response = await fetch(`${graphConfig.graphMeEndpoint}/events`, options);
    if (!response.ok) throw new Error(`Error creating meeting: ${response.statusText}`);

    return await response.json();
}



/**
 * Get a single event details
 */
export async function getEvent(accessToken: string, eventId: string) {
    const headers = new Headers();
    const bearer = `Bearer ${accessToken}`;

    headers.append("Authorization", bearer);
    headers.append("Prefer", `outlook.timezone="${Intl.DateTimeFormat().resolvedOptions().timeZone}"`);

    const options = {
        method: "GET",
        headers: headers
    };

    const response = await fetch(`${graphConfig.graphMeEndpoint}/events/${eventId}`, options);
    if (!response.ok) throw new Error(`Error fetching event: ${response.statusText}`);

    return await response.json();
}

/**
 * Update a Teams meeting
 */
export async function updateTeamsMeeting(accessToken: string, eventId: string, event: any) {
    const headers = new Headers();
    const bearer = `Bearer ${accessToken}`;

    headers.append("Authorization", bearer);
    headers.append("Content-Type", "application/json");

    const options = {
        method: "PATCH",
        headers: headers,
        body: JSON.stringify(event)
    };

    const response = await fetch(`${graphConfig.graphMeEndpoint}/events/${eventId}`, options);
    if (!response.ok) throw new Error(`Error updating meeting: ${response.statusText}`);

    return await response.json();
}

/**
 * Delete a Teams meeting
 */
export async function deleteTeamsMeeting(accessToken: string, eventId: string) {
    const headers = new Headers();
    const bearer = `Bearer ${accessToken}`;

    headers.append("Authorization", bearer);

    const options = {
        method: "DELETE",
        headers: headers
    };

    const response = await fetch(`${graphConfig.graphMeEndpoint}/events/${eventId}`, options);
    // 204 No Content is successful deletion
    if (!response.ok && response.status !== 204) {
        throw new Error(`Error deleting meeting: ${response.statusText}`);
    }

    return true;
}

/**
 * Get free/busy schedule for users
 */
export async function getSchedules(accessToken: string, schedules: string[], startTime: Date, endTime: Date) {
    const headers = new Headers();
    const bearer = `Bearer ${accessToken}`;

    headers.append("Authorization", bearer);
    headers.append("Content-Type", "application/json");
    headers.append("Prefer", 'outlook.timezone="UTC"'); // Request times in UTC

    const body = {
        schedules: schedules,
        startTime: {
            dateTime: startTime.toISOString(),
            timeZone: "UTC"
        },
        endTime: {
            dateTime: endTime.toISOString(),
            timeZone: "UTC"
        },
        availabilityViewInterval: 30 // 30 minute slots
    };

    const options = {
        method: "POST",
        headers: headers,
        body: JSON.stringify(body)
    };

    const response = await fetch(`${graphConfig.graphMeEndpoint}/calendar/getSchedule`, options);
    if (!response.ok) throw new Error(`Error fetching schedules: ${response.statusText}`);

    return await response.json();
}

/**
 * Search for users (colleagues)
 */
export async function searchUsers(accessToken: string, query: string) {
    const headers = new Headers();
    const bearer = `Bearer ${accessToken}`;
    headers.append("Authorization", bearer);

    const options = {
        method: "GET",
        headers: headers
    };

    // Simple search for users by display name or email
    const filter = `?$filter=startswith(displayName,'${query}') or startswith(mail,'${query}')&$top=10&$select=displayName,mail,userPrincipalName`;

    const response = await fetch(`${graphConfig.graphMeEndpoint}/users${filter}`, options);
    // Note: /users endpoint requires User.ReadBasic.All
    if (!response.ok) throw new Error(`Error searching users: ${response.statusText}`);

    return await response.json();
}
