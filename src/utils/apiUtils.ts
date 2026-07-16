export const getClientAPIUrl = () =>
  new URL(
    `${import.meta.env.VITE_BASE_API_URL}/${import.meta.env.VITE_CLIENT_ENDPOINT}`
  );

export const getReferralAPIUrl = () =>
  new URL(
    `${import.meta.env.VITE_BASE_API_URL}/${import.meta.env.VITE_REFERRAL_ENDPOINT}`
  );

export const getUserAPIUrl = () =>
  new URL(
    `${import.meta.env.VITE_BASE_API_URL}/${import.meta.env.VITE_USERS_ENDPOINT}`
  );

export const getDepartmentAPIUrl = () =>
  new URL(
    `${import.meta.env.VITE_BASE_API_URL}/${import.meta.env.VITE_DEPARTMENTS_ENDPOINT
    }`
  );

export const getServiceAPIUrl = () =>
  new URL(
    `${import.meta.env.VITE_BASE_API_URL}/${import.meta.env.VITE_SERVICES_ENDPOINT
    }`
  );

export const getDocumentAPIUrl = () =>
  new URL(
    `${import.meta.env.VITE_BASE_API_URL}/${import.meta.env.VITE_DOCUMENTS_ENDPOINT
    }`
  );

export const getTicketAPIUrl = () =>
  new URL(
    `${import.meta.env.VITE_BASE_API_URL}/api/tickets`
  );

export const getAPIUrl = () =>
  new URL(
    `${import.meta.env.VITE_BASE_API_URL}/api`
  );

export const buildQueryParams = (params: any) => {
  const query = new URLSearchParams();
  if (!params) return query.toString();
  
  if (params.page) query.append("page", String(params.page));
  if (params.limit) query.append("limit", String(params.limit));
  if (params.search) query.append("search", params.search);
  if (params.sortBy) query.append("sortBy", params.sortBy);
  if (params.sortOrder) query.append("sortOrder", params.sortOrder);
  
  if (params.filters && Object.keys(params.filters).length > 0) {
    query.append("filters", JSON.stringify(params.filters));
  }
  return query.toString();
};
