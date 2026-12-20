// The alumni registry lives in the Arobisca SMS; the website reads it over the public API.
const API_URL = import.meta.env.VITE_API_URL

export const REGISTRY_URL = `${API_URL}/registry`
// Alumni sign in (and edit their profile) on the SMS site.
export const ALUMNI_LOGIN_URL = "https://arobiscatrainingsms.com/alumni/portal/login"
export const ID_PATTERN = /^ARB-\d{4}-[A-Z0-9]{6}$/

export const getRegistry = async (path) => {
  const response = await fetch(`${REGISTRY_URL}${path}`)
  const body = await response.json().catch(() => ({}))
  if (!response.ok || body.success === false) throw new Error(body.message || "The alumni registry is unavailable right now. Please try again shortly.")
  return body
}

export const formatDate = (value, month = "long") => value
  ? new Date(value).toLocaleDateString("en-GB", { day: "numeric", month, year: "numeric" })
  : "—"

export const locationLabel = (location) => location ? [location.town, location.county].filter(Boolean).join(", ") : ""
