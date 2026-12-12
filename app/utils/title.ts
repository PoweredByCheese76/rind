/**
 * The browser tab's title, the same way in every app: "Accounts · Cheddar",
 * and just "Cheddar" on the app's first page. A title that already names the
 * app is left alone.
 */
export function cheeseTitle(title: string | null | undefined, name: string): string {
  if (!title || title === name) return name
  return title.includes(name) ? title : `${title} · ${name}`
}
