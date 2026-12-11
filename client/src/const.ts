

export { COOKIE_NAME, ONE_YEAR_MS } from "@shared/const";

// Open the local Firebase authentication experience and return to the dashboard afterward.
export const startLogin = (returnTo = "/account") => {
  const query = new URLSearchParams({ returnTo });
  window.location.href = `/login?${query.toString()}`;
};
