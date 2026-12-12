const API_URL = process.env.EXPO_PUBLIC_API_URL;

export async function api(path, { method = 'GET', body, token } = {}) {
  const headers = { Accept: 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  const isForm = body instanceof FormData;
  // For FormData, do NOT set Content-Type; fetch adds it with the correct boundary
  if (body && !isForm) headers['Content-Type'] = 'application/json';

  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: body ? (isForm ? body : JSON.stringify(body)) : undefined,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const error = new Error(data.message || 'Something went wrong');
    error.status = res.status;
    error.errors = data.errors || {};
    throw error;
  }
  return data;
}