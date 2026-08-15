/** Desk roles for the React web portal. App roles use Flutter only. */

export const APP_ROLES = ["citizen", "lawyer", "police"];

export const DESK_ROLES = [
  "judge",
  "court_staff",
  "court_admin",
  "super_admin",
];

export function isAppRole(role) {
  return APP_ROLES.includes(role);
}

export function isDeskRole(role) {
  return DESK_ROLES.includes(role);
}

export function getHomePath(role) {
  switch (role) {
    case "court_staff":
      return "/filings";
    case "judge":
      return "/hearings";
    case "court_admin":
      return "/staff";
    case "super_admin":
      return "/courts";
    case "citizen":
    case "lawyer":
    case "police":
      return "/use-app";
    default:
      return "/profile";
  }
}

/**
 * Where to send a user after login.
 * App roles always go to /use-app. Desk roles never reuse a stale /use-app path.
 */
export function getPostLoginPath(role, requestedPath) {
  if (isAppRole(role)) return "/use-app";

  const from = typeof requestedPath === "string" ? requestedPath : "";
  if (
    !from ||
    from === "/use-app" ||
    from === "/login" ||
    from.startsWith("/login")
  ) {
    return getHomePath(role);
  }

  return from;
}

export function formatRole(role) {
  if (!role) return "";
  return role.replaceAll("_", " ");
}
