import type {
  AuthUser,
  EditableContentMap,
  SiteSettings,
  SupportTicket,
  TicketStatus,
} from "@/types/panel";

export type BootstrapResponse = {
  currentUser?: AuthUser;
  users?: AuthUser[];
  tickets?: SupportTicket[];
  siteSettings: SiteSettings;
  editableContent: EditableContentMap;
  googleEnabled: boolean;
};

export type BackendMutationResult = {
  ok: boolean;
  error?: string;
};

function getApiBaseUrl() {
  if (typeof window !== "undefined") {
    const runtimeValue = (
      window as typeof window & {
        __NEXT_PUBLIC_API_URL__?: string;
      }
    ).__NEXT_PUBLIC_API_URL__;

    if (runtimeValue) {
      return runtimeValue;
    }
  }

  return process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8080";
}

function buildHeaders(currentUserId?: string) {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (currentUserId) {
    headers["X-User-ID"] = currentUserId;
  }

  return headers;
}

async function request<T>(path: string, init?: RequestInit, currentUserId?: string): Promise<T | null> {
  try {
    const response = await fetch(`${getApiBaseUrl()}${path}`, {
      ...init,
      headers: {
        ...buildHeaders(currentUserId),
        ...(init?.headers ?? {}),
      },
      credentials: "include",
      cache: "no-store",
    });

    if (!response.ok) {
      return null;
    }

    return (await response.json()) as T;
  } catch {
    return null;
  }
}

async function requestMutation(path: string, init: RequestInit, currentUserId?: string): Promise<BackendMutationResult> {
  try {
    const response = await fetch(`${getApiBaseUrl()}${path}`, {
      ...init,
      headers: {
        ...buildHeaders(currentUserId),
        ...(init.headers ?? {}),
      },
      credentials: "include",
      cache: "no-store",
    });

    if (response.ok) {
      return { ok: true };
    }

    try {
      const payload = (await response.json()) as { error?: string };
      return { ok: false, error: payload.error || "Request failed." };
    } catch {
      return { ok: false, error: "Request failed." };
    }
  } catch {
    return { ok: false, error: "Network error." };
  }
}

export function getGoogleAuthStartUrl() {
  return `${getApiBaseUrl()}/api/v1/auth/google/start`;
}

export async function getGoogleAuthStatus() {
  return request<{ enabled: boolean }>("/api/v1/auth/google/status");
}

export async function getBackendBootstrap(currentUserId?: string) {
  return request<BootstrapResponse>("/api/v1/app/bootstrap", undefined, currentUserId);
}

export async function getBackendCurrentUser() {
  const response = await request<{ user: AuthUser }>("/api/v1/auth/me");
  return response?.user ?? null;
}

export async function syncBackendUser(
  payload: Pick<
    AuthUser,
    "id" | "fullName" | "username" | "email" | "phone" | "googleEmail" | "primaryAuthMethod" | "profile"
  >,
) {
  const response = await request<{ user: AuthUser }>(
    "/api/v1/auth/sync",
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );

  return response?.user ?? null;
}

function toSyncPayload(
  user: Pick<
    AuthUser,
    "id" | "fullName" | "username" | "email" | "phone" | "googleEmail" | "primaryAuthMethod" | "profile"
  >,
) {
  return {
    id: user.id,
    fullName: user.fullName,
    username: user.username,
    email: user.email,
    phone: user.phone,
    googleEmail: user.googleEmail,
    primaryAuthMethod: user.primaryAuthMethod,
    profile: user.profile,
  };
}

export async function ensureBackendUserSession(
  user: AuthUser,
): Promise<{ currentUserId: string; currentUser: AuthUser | null; bootstrap: BootstrapResponse | null }> {
  if (user.role === "admin") {
    const bootstrap = await getBackendBootstrap(user.id);
    return {
      currentUserId: user.id,
      currentUser: bootstrap?.currentUser ?? user,
      bootstrap,
    };
  }

  const syncedUser = await syncBackendUser(toSyncPayload(user));
  const currentUserId = syncedUser?.id ?? user.id;
  const bootstrap = await getBackendBootstrap(currentUserId);

  return {
    currentUserId,
    currentUser: bootstrap?.currentUser ?? syncedUser ?? user,
    bootstrap,
  };
}

export async function logoutBackendSession() {
  return request<{ ok: boolean }>(
    "/api/v1/auth/logout",
    {
      method: "POST",
    },
  );
}

export async function saveBackendSiteSettings(currentUserId: string, payload: SiteSettings) {
  const response = await request<{ siteSettings: SiteSettings }>(
    "/api/v1/admin/site-settings",
    {
      method: "PUT",
      body: JSON.stringify(payload),
    },
    currentUserId,
  );

  return response?.siteSettings ?? null;
}

export async function saveBackendEditableContent(
  currentUserId: string,
  key: keyof EditableContentMap,
  locale: string,
  value: string,
) {
  return request<{ ok: boolean }>(
    `/api/v1/admin/content/${key}`,
    {
      method: "PUT",
      body: JSON.stringify({ locale, value }),
    },
    currentUserId,
  );
}

export async function createBackendTicket(
  currentUserId: string,
  payload: {
    subject: string;
    message: string;
    productId?: string;
    productName?: string;
    attachments?: Array<{ name: string; type: string; src: string; sizeLabel: string }>;
  },
) {
  const response = await request<{ ticket: SupportTicket }>(
    "/api/v1/support/tickets",
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
    currentUserId,
  );

  return response?.ticket ?? null;
}

export async function replyBackendTicket(
  currentUserId: string,
  ticketId: string,
  payload: {
    message: string;
    status?: TicketStatus;
    attachments?: Array<{ name: string; type: string; src: string; sizeLabel: string }>;
  },
) {
  const response = await request<{ ticket: SupportTicket }>(
    `/api/v1/support/tickets/${ticketId}/messages`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
    currentUserId,
  );

  return response?.ticket ?? null;
}

export async function adminReplyBackendTicket(
  currentUserId: string,
  ticketId: string,
  payload: {
    message: string;
    status?: TicketStatus;
    attachments?: Array<{ name: string; type: string; src: string; sizeLabel: string }>;
  },
) {
  const response = await request<{ ticket: SupportTicket }>(
    `/api/v1/admin/tickets/${ticketId}/messages`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
    currentUserId,
  );

  return response?.ticket ?? null;
}

export async function setBackendTicketStatus(
  currentUserId: string,
  ticketId: string,
  status: TicketStatus,
) {
  const response = await request<{ ticket: SupportTicket }>(
    `/api/v1/admin/tickets/${ticketId}/status`,
    {
      method: "PATCH",
      body: JSON.stringify({ status }),
    },
    currentUserId,
  );

  return response?.ticket ?? null;
}

export async function deleteBackendTicket(currentUserId: string, ticketId: string) {
  return requestMutation(
    `/api/v1/admin/tickets/${ticketId}`,
    {
      method: "DELETE",
    },
    currentUserId,
  );
}

export async function saveBackendCategory(
  currentUserId: string,
  payload: { id?: string; name: string; locale: string },
) {
  return requestMutation(
    "/api/v1/admin/categories",
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
    currentUserId,
  );
}

export async function deleteBackendCategory(currentUserId: string, categoryId: string) {
  return requestMutation(
    `/api/v1/admin/categories/${categoryId}`,
    {
      method: "DELETE",
    },
    currentUserId,
  );
}

export async function saveBackendProduct(
  currentUserId: string,
  payload: {
    id?: string;
    locale: string;
    name: string;
    teaser: string;
    highlight: string;
    price: number;
    type: string;
    material: string;
    size: string;
    origin: string;
    imageFile: string;
    imageSrc: string;
  },
) {
  return requestMutation(
    "/api/v1/admin/products",
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
    currentUserId,
  );
}

export async function deleteBackendProduct(currentUserId: string, productId: string) {
  return requestMutation(
    `/api/v1/admin/products/${productId}`,
    {
      method: "DELETE",
    },
    currentUserId,
  );
}
