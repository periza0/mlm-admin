const TOKEN_KEY = "mlm:admin-token";
const LAST_ACTIVITY_KEY = "mlm:admin-last-activity";
const LEGACY_TOKEN_KEY = "token";
const ACTIVITY_THROTTLE_MS = 60_000;

export const ADMIN_IDLE_TIMEOUT_MS = 30 * 60 * 1000;

export function clearAdminSession() {
  sessionStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(LAST_ACTIVITY_KEY);
  localStorage.removeItem(LEGACY_TOKEN_KEY);
}

export function clearLegacyToken() {
  localStorage.removeItem(LEGACY_TOKEN_KEY);
}

export function isAdminSessionExpired() {
  const lastActivity = Number(sessionStorage.getItem(LAST_ACTIVITY_KEY));
  return !lastActivity || Date.now() - lastActivity >= ADMIN_IDLE_TIMEOUT_MS;
}

export function getAdminToken() {
  const token = sessionStorage.getItem(TOKEN_KEY);

  if (!token || isAdminSessionExpired()) {
    clearAdminSession();
    return null;
  }

  return token;
}

export function startAdminSession(token) {
  clearAdminSession();
  sessionStorage.setItem(TOKEN_KEY, token);
  sessionStorage.setItem(LAST_ACTIVITY_KEY, String(Date.now()));
}

export function touchAdminSession() {
  if (!sessionStorage.getItem(TOKEN_KEY)) {
    return;
  }

  const lastActivity = Number(sessionStorage.getItem(LAST_ACTIVITY_KEY));
  if (Date.now() - lastActivity >= ACTIVITY_THROTTLE_MS) {
    sessionStorage.setItem(LAST_ACTIVITY_KEY, String(Date.now()));
  }
}

export async function authenticatedFetch(url, options = {}) {
  const token = getAdminToken();
  if (!token) {
    window.location.replace("/login");
    throw new Error("Your admin session has expired.");
  }

  const response = await fetch(url, {
    ...options,
    headers: {
      ...options.headers,
      Authorization: `Bearer ${token}`,
    },
  });

  if (response.status === 401) {
    clearAdminSession();
    window.location.replace("/login");
    throw new Error("Your admin session has expired.");
  }

  touchAdminSession();
  return response;
}
