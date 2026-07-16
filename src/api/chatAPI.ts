import { requestApi } from "./apiRequestClient";
import { httpMethods } from "../constants/apiRequest";
import { getAPIUrl } from "../utils/apiUtils";

export const getAuthToken = async () => {
    const url = `${getAPIUrl()}/chat/auth`;
    const res = await requestApi({
        url,
        method: httpMethods.POST,
        tokenRequired: true,
    });
    const json = await res.json();
    return json.data.token;
};
