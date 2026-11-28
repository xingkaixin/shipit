// @vitest-environment happy-dom

import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { App } from "@/App"
import { TooltipProvider } from "@/components/ui/tooltip"
import { I18nProvider } from "@/i18n/i18n"
import { EN_MESSAGES } from "@/i18n/messages"
import { PALETTE_REGISTRY } from "@/video/palette-registry"
import { BACKGROUND_REGISTRY } from "@/video/background-registry"

function renderApp() {
  return render(
    <I18nProvider>
      <TooltipProvider>
        <App />
      </TooltipProvider>
    </I18nProvider>
  )
}

beforeEach(() => {
  window.localStorage.clear()
  window.history.replaceState(null, "", "/")
  document.documentElement.className = ""
  Object.defineProperty(document, "fonts", {
    configurable: true,
    value: { check: () => true, load: () => Promise.resolve([]) },
  })
})

afterEach(() => {
  cleanup()
  delete window.umami
  vi.restoreAllMocks()
})

describe("App", () => {
  it("switches language URLs without losing the current draft", () => {
    window.history.replaceState(null, "", "/?utm_source=example#release-editor")
    renderApp()
    fireEvent.change(
      screen.getByLabelText(EN_MESSAGES["content.productName"]),
      {
        target: { value: "My release" },
      }
    )
    fireEvent.click(screen.getByRole("button", { name: "日本語" }))

    expect(window.location.pathname).toBe("/ja/")
    expect(window.location.search).toBe("?utm_source=example")
    expect(window.location.hash).toBe("#release-editor")
    expect(document.documentElement.lang).toBe("ja")
    expect(screen.getByDisplayValue("My release")).toBeTruthy()
  })

  it("honors the requested language even with an old saved preference", () => {
    window.localStorage.setItem("shipit-locale", "en")
    window.history.replaceState(null, "", "/zh-cn/")
    renderApp()

    expect(document.documentElement.lang).toBe("zh-CN")
    expect(screen.getByRole("button", { name: /导出 MP4/ })).toBeTruthy()
  })

  it("shows one inspector panel at a time and switches from the rail", () => {
    renderApp()

    const rail = screen.getByRole("navigation", {
      name: EN_MESSAGES["inspector.rail"],
    })

    expect(
      screen.queryByRole("button", {
        name: new RegExp(`^${BACKGROUND_REGISTRY[0].name}\\.`),
      })
    ).toBeNull()

    fireEvent.click(
      within(rail).getByRole("button", {
        name: EN_MESSAGES["inspector.background.short"],
      })
    )

    for (const background of BACKGROUND_REGISTRY) {
      expect(
        screen.getByRole("button", {
          name: new RegExp(`^${background.name}\\.`),
        })
      ).toBeTruthy()
    }

    fireEvent.click(
      within(rail).getByRole("button", {
        name: EN_MESSAGES["inspector.theme.short"],
      })
    )

    for (const palette of PALETTE_REGISTRY) {
      expect(
        screen.getByRole("button", {
          name: EN_MESSAGES[`palette.${palette.id}`],
        })
      ).toBeTruthy()
    }
  })

  it("keeps the export controls reachable without switching panels", () => {
    renderApp()

    expect(screen.getByRole("button", { name: /Export MP4/ })).toBeTruthy()
    expect(
      screen.getByLabelText(EN_MESSAGES["output.aspect.title"])
    ).toBeTruthy()
    expect(
      screen.getByLabelText(EN_MESSAGES["content.productName"])
    ).toBeTruthy()
  })

  it("offers a local project manager", () => {
    renderApp()

    fireEvent.click(
      screen.getByRole("button", {
        name: `${EN_MESSAGES["projects.open"]}: ${EN_MESSAGES["projects.unsaved"]}`,
      })
    )

    expect(
      screen.getByRole("dialog", {
        name: EN_MESSAGES["projects.dialogTitle"],
      })
    ).toBeTruthy()
    expect(
      screen.getByRole("button", { name: EN_MESSAGES["projects.save"] })
    ).toBeTruthy()
  })

  it("applies the resolved appearance to the document element", () => {
    vi.spyOn(window, "matchMedia").mockImplementation(
      (query) =>
        ({
          matches: query === "(prefers-color-scheme: dark)",
          media: query,
          addEventListener: () => undefined,
          removeEventListener: () => undefined,
        }) as unknown as MediaQueryList
    )

    renderApp()

    expect(document.documentElement.classList.contains("dark")).toBe(true)

    const appearance = screen.getByRole("group", {
      name: EN_MESSAGES["appearance.label"],
    })
    fireEvent.click(
      within(appearance).getByRole("button", {
        name: EN_MESSAGES["appearance.light"],
      })
    )

    expect(document.documentElement.classList.contains("light")).toBe(true)
    expect(window.localStorage.getItem("shipit-appearance")).toBe("light")
  })

  it("loads a starter preset with one click and tracks analytics events", () => {
    const track = vi.fn<() => void>()
    window.umami = { track }

    renderApp()

    fireEvent.click(
      screen.getByRole("button", { name: EN_MESSAGES["preset.productHunt"] })
    )

    expect(screen.getByDisplayValue("Kite")).toBeTruthy()
    expect(track).toHaveBeenCalledWith("try-preset", {
      preset: "product-hunt",
      locale: "en",
      source: "toolbar",
    })

    const resolution = screen.getByRole("group", {
      name: EN_MESSAGES["output.resolution.title"],
    })
    fireEvent.click(within(resolution).getByRole("button", { name: "4K" }))

    expect(track).toHaveBeenCalledWith("change-resolution", {
      resolution: "4k",
      aspectRatio: "landscape",
      frameRate: 30,
      locale: "en",
    })
  })

  it("preserves dedicated landing page URLs and preloads their preset", () => {
    window.history.replaceState(null, "", "/product-hunt-launch-video/")
    document.title =
      "Free Product Hunt Launch Video Maker (5-Second 4K MP4, No Watermark)"

    renderApp()

    expect(window.location.pathname).toBe("/product-hunt-launch-video/")
    expect(document.title).toBe(
      "Free Product Hunt Launch Video Maker (5-Second 4K MP4, No Watermark)"
    )
    expect(screen.getByDisplayValue("Kite")).toBeTruthy()
  })
})
