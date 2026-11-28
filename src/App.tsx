import * as React from "react"

import { ReleaseEditor } from "@/components/editor/ReleaseEditor"
import { WorkbenchHeader } from "@/components/editor/WorkbenchHeader"
import { useKeyboardShortcuts } from "@/hooks/use-keyboard-shortcuts"
import { useReleaseComposition } from "@/hooks/use-release-composition"
import { useVideoExport } from "@/hooks/use-video-export"
import { useI18n } from "@/i18n/i18n"
import { landingPageFromPath } from "@/i18n/landing-pages"
import type { MessageKey } from "@/i18n/messages"
import { trackEvent } from "@/lib/analytics"
import { cn } from "@/lib/utils"
import {
  INITIAL_RELEASE_DRAFT,
  releaseDraftReducer,
} from "@/state/release-draft-reducer"
import {
  STARTER_PRESET_IDS,
  createStarterPresetDraft,
  isStarterPresetId,
  type StarterPresetId,
} from "@/state/starter-presets"
import type { ProjectSummary } from "@/storage/project-store"
import type { ReleaseDraft } from "@/video/release-video"

const PRESET_LABEL_KEYS: Record<StarterPresetId, MessageKey> = {
  "product-hunt": "preset.productHunt",
  "ios-app": "preset.iosApp",
  "cli-saas": "preset.cliSaas",
}

function initialEditorState(): {
  draft: ReleaseDraft
  presetId: StarterPresetId | null
} {
  const landingPage = landingPageFromPath(window.location.pathname)
  if (landingPage) {
    return {
      draft: createStarterPresetDraft(landingPage.presetId),
      presetId: landingPage.presetId,
    }
  }

  return {
    draft: INITIAL_RELEASE_DRAFT,
    presetId: null,
  }
}

export function App() {
  const { locale, t } = useI18n()
  const [initialState] = React.useState(initialEditorState)
  const [draft, dispatch] = React.useReducer(
    releaseDraftReducer,
    initialState.draft
  )
  const [activePreset, setActivePreset] =
    React.useState<StarterPresetId | null>(initialState.presetId)
  const [playbackResetKey, setPlaybackResetKey] = React.useState(0)
  const [activeProject, setActiveProject] =
    React.useState<ProjectSummary | null>(null)
  const release = useReleaseComposition(draft)
  const {
    state: exportState,
    exportVideo,
    cancelExport,
  } = useVideoExport(release.composition)

  function handleProjectLoaded(
    nextDraft: ReleaseDraft,
    project: ProjectSummary
  ) {
    dispatch({ type: "load-draft", value: nextDraft })
    setActiveProject(project)
    setActivePreset(null)
  }

  const applyStarterPreset = React.useCallback(
    (presetId: StarterPresetId, source: "toolbar" | "guide") => {
      dispatch({
        type: "load-draft",
        value: createStarterPresetDraft(presetId),
      })
      setActiveProject(null)
      setActivePreset(presetId)
      setPlaybackResetKey((count) => count + 1)
      trackEvent("try-preset", { preset: presetId, locale, source })
    },
    [locale]
  )

  React.useEffect(() => {
    const guideSection = document.getElementById("product-guide")
    if (!guideSection) {
      return undefined
    }

    const handleGuidePresetClick = (event: MouseEvent) => {
      const target =
        event.target instanceof Element
          ? event.target.closest<HTMLElement>("[data-preset]")
          : null
      const presetId = target?.dataset.preset
      if (!target || !isStarterPresetId(presetId)) {
        return
      }

      event.preventDefault()
      applyStarterPreset(presetId, "guide")
      document
        .getElementById("release-editor")
        ?.scrollIntoView({ behavior: "smooth" })
    }

    guideSection.addEventListener("click", handleGuidePresetClick)
    return () =>
      guideSection.removeEventListener("click", handleGuidePresetClick)
  }, [applyStarterPreset])

  function startExport() {
    if (release.canExport && exportState.status !== "exporting") {
      void exportVideo()
    }
  }

  useKeyboardShortcuts({ "mod+Enter": startExport })

  return (
    <div className="flex min-h-svh flex-col bg-workspace desk:h-svh desk:overflow-hidden">
      <a
        href="#release-editor"
        className="sr-only z-50 rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-brand-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        {t("app.skipToEditor")}
      </a>
      <WorkbenchHeader
        draft={draft}
        activeProject={activeProject}
        onProjectSaved={setActiveProject}
        onProjectLoaded={handleProjectLoaded}
        onProjectDeleted={(projectId) => {
          setActiveProject((current) =>
            current?.id === projectId ? null : current
          )
        }}
        canExport={release.canExport}
        exportState={exportState}
        onExport={startExport}
      />
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-x-4 gap-y-1.5 border-b bg-background px-3 py-1.5 text-xs sm:px-4">
        <fieldset className="m-0 flex flex-wrap items-center gap-1.5 border-0 p-0">
          <legend className="sr-only">{t("preset.label")}</legend>
          <span
            aria-hidden="true"
            className="mr-1 font-medium text-muted-foreground"
          >
            {t("preset.label")}
          </span>
          {STARTER_PRESET_IDS.map((presetId) => {
            const isSelected = activePreset === presetId
            return (
              <button
                key={presetId}
                type="button"
                aria-pressed={isSelected}
                onClick={() => applyStarterPreset(presetId, "toolbar")}
                className={cn(
                  "inline-flex min-h-7 items-center rounded-md border px-2.5 text-xs font-medium transition-colors focus-visible:ring-3 focus-visible:ring-ring/30 focus-visible:outline-none",
                  isSelected
                    ? "border-brand-strong/40 bg-brand/18 text-foreground"
                    : "border-border bg-card text-muted-foreground hover:border-foreground/25 hover:text-foreground"
                )}
              >
                {t(PRESET_LABEL_KEYS[presetId])}
              </button>
            )
          })}
        </fieldset>
        <a
          href="#product-guide"
          data-umami-event="guide-open"
          className="inline-flex min-h-6 items-center font-medium underline underline-offset-4"
        >
          {t("guide.link")}
        </a>
      </div>
      <ReleaseEditor
        draft={draft}
        release={release}
        exportState={exportState}
        playbackResetKey={playbackResetKey}
        onCancelExport={cancelExport}
        dispatch={dispatch}
      />
    </div>
  )
}

export default App
