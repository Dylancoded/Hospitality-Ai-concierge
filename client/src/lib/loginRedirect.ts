export function getPostLoginPath(search: string) {
  const returnTo = new URLSearchParams(search).get("returnTo");
  return returnTo === "/admin" || returnTo === "/concierge-dashboard" ? returnTo : "/account";
}
