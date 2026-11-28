type ExportEvent =
  | "export-start"
  | "export-complete"
  | "export-failed"
  | "export-cancelled"

export type AnalyticsEvent =
  | ExportEvent
  | "export-mp4"
  | "try-preset"
  | "change-resolution"

type EventData = Record<string, string | number | boolean>

declare global {
  interface Window {
    umami?: {
      track: (name: AnalyticsEvent, data: EventData) => Promise<unknown> | void
    }
  }
}

export function trackEvent(name: AnalyticsEvent, data: EventData): void {
  try {
    void Promise.resolve(window.umami?.track(name, data)).catch(() => {})
  } catch {
    // Analytics must never interrupt user actions, including when a tracker is blocked.
  }
}

export function trackExport(name: ExportEvent, data: EventData): void {
  trackEvent(name, data)
}
