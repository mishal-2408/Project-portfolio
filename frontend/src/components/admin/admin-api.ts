export interface AdminApiError {
  code: string;
  message: string;
}

export type AdminApiResult<T> =
  | { ok: true; data: T; status: number }
  | { ok: false; error: AdminApiError; status: number };

export async function adminRequest<T>(
  path: string,
  options: {
    method?: "GET" | "POST" | "PATCH" | "DELETE";
    body?: unknown;
    csrfToken?: string;
  } = {},
): Promise<AdminApiResult<T>> {
  const { method = "GET", body, csrfToken } = options;
  const headers: Record<string, string> = {
    Accept: "application/json",
  };
  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }
  if (csrfToken && method !== "GET") {
    headers["X-CSRF-Token"] = csrfToken;
  }

  try {
    const response = await fetch(path, {
      method,
      headers,
      credentials: "same-origin",
      cache: "no-store",
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });

    const json = (await response.json().catch(() => null)) as
      | { data?: T; error?: AdminApiError }
      | null;

    if (!response.ok) {
      return {
        ok: false,
        status: response.status,
        error: json?.error ?? {
          code: "REQUEST_FAILED",
          message: "Request failed. Please try again.",
        },
      };
    }

    return { ok: true, status: response.status, data: json?.data as T };
  } catch {
    return {
      ok: false,
      status: 0,
      error: {
        code: "NETWORK_ERROR",
        message: "Cannot reach the API server. Confirm backend and MongoDB are running.",
      },
    };
  }
}

export async function adminUpload<T>(
  path: string,
  formData: FormData,
  csrfToken: string,
): Promise<AdminApiResult<T>> {
  try {
    const response = await fetch(path, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "X-CSRF-Token": csrfToken,
      },
      credentials: "same-origin",
      cache: "no-store",
      body: formData,
    });

    const json = (await response.json().catch(() => null)) as
      | { data?: T; error?: AdminApiError }
      | null;

    if (!response.ok) {
      return {
        ok: false,
        status: response.status,
        error: json?.error ?? {
          code: "UPLOAD_FAILED",
          message: "Upload failed. Please verify file type and size.",
        },
      };
    }

    return { ok: true, status: response.status, data: json?.data as T };
  } catch {
    return {
      ok: false,
      status: 0,
      error: {
        code: "NETWORK_ERROR",
        message: "Cannot reach the API server during upload.",
      },
    };
  }
}
