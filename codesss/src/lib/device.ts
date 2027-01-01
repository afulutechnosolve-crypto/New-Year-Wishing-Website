/** Crude but reliable server-side device classification from the User-Agent. */
export function deviceFromUserAgent(ua: string | null): string {
  if (!ua) return "Unknown";
  if (/iPad|Tablet|PlayBook|Silk/i.test(ua)) return "Tablet";
  if (/Mobi|Android|iPhone|iPod|Windows Phone|BlackBerry/i.test(ua))
    return "Mobile";
  if (/SmartTV|TV/i.test(ua)) return "TV";
  return "Desktop";
}
