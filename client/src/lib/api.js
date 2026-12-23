// The one place the website talks to the backend.
export async function api(path, { method = 'GET', body } = {}) {
  let response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error('Could not reach the server. Check your connection and try again.');
  }
  if (response.status === 204) return null;

  const data = await response.json().catch(() => null);
  if (!response.ok || !data) {
    const error = new Error(data?.message ?? 'Something went wrong. Please try again.');
    error.status = response.status;
    error.fields = data?.fields ?? {};
    throw error;
  }
  return data;
}
