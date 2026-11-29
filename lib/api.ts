const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

type AuthType = "customer" | "admin" | "none";

interface ApiOptions extends RequestInit {
  auth?: AuthType;
}

export async function apiRequest<T = any>(
  endpoint: string,
  options: ApiOptions = {}
): Promise<T> {
  const { auth = "none", headers: customHeaders, ...fetchOptions } = options;

  const headers = new Headers(customHeaders);

  if (
    fetchOptions.body &&
    !(fetchOptions.body instanceof FormData) &&
    !headers.has("Content-Type")
  ) {
    headers.set("Content-Type", "application/json");
  }

  if (auth !== "none" && typeof window !== "undefined") {
    const token = localStorage.getItem(
      auth === "customer" ? "customerToken" : "adminToken"
    );

    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...fetchOptions,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || `Request failed: ${response.status}`);
  }

  return data as T;
}

export { API_URL };
