
import api from "./api";

// ========================================
// 1. LOGIN USER - ALL THREE ROLES
// ========================================
export async function loginUser(email, password) {
  const response = await api.post("/api/auth/login", {
    email: email.trim().toLowerCase(),
    password,
  });

  return response.data;
}

// ========================================
// 2. CITIZEN REGISTRATION
// ========================================
export async function registerCitizen(userData) {
  const response = await api.post(
    "/api/auth/register",
    userData
  );

  return response.data;
}

// ========================================
// 3. SAVE LOGIN SESSION
// ========================================
export function saveSession(user) {
  if (!user?.token || !user?.role) {
    throw new Error("Invalid login response from server.");
  }

  const validRoles = [
    "CITIZEN",
    "MUNICIPAL_ADMIN",
    "FIELD_OFFICER",
  ];

  if (!validRoles.includes(user.role)) {
    throw new Error("Unknown user role.");
  }

  sessionStorage.setItem("smartcity_token", user.token);

  sessionStorage.setItem(
    "smartcity_user",
    JSON.stringify({
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      role: user.role,
    })
  );
}

// ========================================
// 4. LOGIN FOR SPECIFIC ROLE
// ========================================
export async function loginForRole(
  email,
  password,
  expectedRole
) {
  const user = await loginUser(email, password);

  if (user.role !== expectedRole) {
    throw new Error(
      "This account cannot log in through this portal."
    );
  }

  saveSession(user);

  return user;
}

// ========================================
// 5. GET CURRENT LOGGED-IN USER
// ========================================
export function getCurrentUser() {
  try {
    const user = sessionStorage.getItem("smartcity_user");

    if (!user) {
      return null;
    }

    return JSON.parse(user);
  } catch (error) {
    console.error("Unable to read user session:", error);
    return null;
  }
}

// ========================================
// 6. GET JWT TOKEN
// ========================================
export function getToken() {
  return sessionStorage.getItem("smartcity_token");
}

// ========================================
// 7. CHECK LOGIN STATUS
// ========================================
export function isAuthenticated() {
  return Boolean(getToken() && getCurrentUser());
}

// ========================================
// 8. CHECK USER ROLE
// ========================================
export function hasRole(role) {
  const user = getCurrentUser();

  return Boolean(
    isAuthenticated() && user?.role === role
  );
}

// ========================================
// 9. DASHBOARD PATH BASED ON ROLE
// ========================================
export function getDashboardPath(role) {
  switch (role) {
    case "CITIZEN":
      return "/citizen";

    case "MUNICIPAL_ADMIN":
      return "/admin";

    case "FIELD_OFFICER":
      return "/officer";

    default:
      return "/login";
  }
}

// ========================================
// 10. LOGIN PAGE BASED ON ROLE
// ========================================
export function getLoginPath(role) {
  switch (role) {
    case "CITIZEN":
      return "/login";

    case "MUNICIPAL_ADMIN":
      return "/admin/login";

    case "FIELD_OFFICER":
      return "/officer/login";

    default:
      return "/login";
  }
}

// ========================================
// 11. LOGOUT USER
// ========================================
export function logoutUser() {
  sessionStorage.removeItem("smartcity_token");
  sessionStorage.removeItem("smartcity_user");
}
