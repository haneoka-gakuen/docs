// All interactive examples use the same site as the API console.
export const origin = document.querySelector('meta[name="haneoka-api-origin"]')?.content || "https://haneoka.org";
export const apiBase = origin + "/api/v1/";
export const embedBase = origin + "/embed/";
