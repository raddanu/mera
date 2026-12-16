export function track(
  event: string,
  details: Record<string, string | number> = {},
) {
  const w = window as Window & { dataLayer?: object[] };
  (w.dataLayer ??= []).push({ event, ...details });
}
