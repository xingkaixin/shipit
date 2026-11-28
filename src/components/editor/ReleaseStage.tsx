import * as React from "react"
import {
  Alert02Icon,
  CheckmarkCircle02Icon,
  CircleArrowReload01Icon,
  Loading03Icon,
  PauseIcon,
  PlayIcon,
} from "@hugeicons/core-free-icons"

import { OutputToolbar } from "@/components/editor/OutputToolbar"
import { Button } from "@/components/ui/button"
import { Icon } from "@/components/ui/icon"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import {
  isAppleKeyboard,
  useKeyboardShortcuts,
} from "@/hooks/use-keyboard-shortcuts"
import type { OutputCapabilityState } from "@/hooks/use-output-capability"
import type { VideoExportState } from "@/hooks/use-video-export"
import { useI18n } from "@/i18n/i18n"
import { cn } from "@/lib/utils"
import type { ReleaseDraftAction } from "@/state/release-draft-reducer"
import { fontById } from "@/video/font-registry"
import { PREVIEW_DIMENSIONS } from "@/video/output-settings"
import { renderReleaseFrame } from "@/video/render-release-frame"
import {
  VIDEO_DURATION_SECONDS,
  type ReleaseComposition,
} from "@/video/release-video"

const PROGRESS_UPDATE_INTERVAL_MS = 80

type ReleaseStageProps = {
  composition: ReleaseComposition
  capability: OutputCapabilityState
  exportState: VideoExportState
  playbackResetKey: number
  onCancelExport: () => void
  dispatch: React.Dispatch<ReleaseDraftAction>
}

export function ReleaseStage({
  composition,
  capability,
  exportState,
  playbackResetKey,
  onCancelExport,
  dispatch,
}: ReleaseStageProps) {
  const { t } = useI18n()
  const canvasReference = React.useRef<HTMLCanvasElement>(null)
  const timelineReference = React.useRef<HTMLInputElement>(null)
  const timeLabelReference = React.useRef<HTMLSpanElement>(null)
  const currentTimeReference = React.useRef(0)
  const loopStartedAtReference = React.useRef(performance.now())
  const [isPlaying, setIsPlaying] = React.useState(shouldAutoplayPreview)
  const isLandscape = composition.output.aspectRatio === "landscape"
  const previewDimensions = PREVIEW_DIMENSIONS[composition.output.aspectRatio]
  const drawFrame = React.useCallback(
    (time: number) => {
      const context = canvasReference.current?.getContext("2d", {
        alpha: false,
      })
      if (!context) {
        return
      }

      renderReleaseFrame(context, composition, time)
    },
    [composition]
  )

  const updatePlaybackControls = React.useCallback((time: number) => {
    if (timelineReference.current) {
      timelineReference.current.value = String(time)
      timelineReference.current.style.setProperty(
        "--timeline-progress",
        `${(time / VIDEO_DURATION_SECONDS) * 100}%`
      )
    }

    if (timeLabelReference.current) {
      timeLabelReference.current.textContent = `${time.toFixed(
        1
      )} / ${VIDEO_DURATION_SECONDS.toFixed(1)}s`
    }
  }, [])

  React.useEffect(() => {
    if (playbackResetKey === 0) {
      return
    }

    currentTimeReference.current = 0
    loopStartedAtReference.current = performance.now()
    updatePlaybackControls(0)
    drawFrame(0)
    if (shouldAutoplayPreview()) {
      setIsPlaying(true)
    }
  }, [drawFrame, playbackResetKey, updatePlaybackControls])

  React.useEffect(() => {
    drawFrame(currentTimeReference.current)
  }, [drawFrame])

  React.useEffect(() => {
    let isCurrentFontRequest = true
    const title = composition.content.productName.trim() || "Untitled"
    const titleFont = fontById(composition.style.titleFontId)

    void Promise.all([
      document.fonts.load(`760 16px ${titleFont.family}`, title),
      document.fonts.load(
        '650 16px "Geist Variable", "Helvetica Neue", sans-serif',
        t("video.badge")
      ),
    ])
      .then(() => {
        if (isCurrentFontRequest) {
          drawFrame(currentTimeReference.current)
        }
      })
      .catch((error: unknown) => {
        console.error("[preview] Failed to load release font", error)
      })

    return () => {
      isCurrentFontRequest = false
    }
  }, [
    composition.content.productName,
    composition.style.titleFontId,
    drawFrame,
    t,
  ])

  React.useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)")
    const updateAutoplay = (event: MediaQueryListEvent) => {
      if (event.matches) {
        setIsPlaying(false)
      }
    }

    reducedMotion.addEventListener("change", updateAutoplay)
    return () => reducedMotion.removeEventListener("change", updateAutoplay)
  }, [])

  React.useEffect(() => {
    if (!isPlaying || exportState.status === "exporting") {
      return undefined
    }

    loopStartedAtReference.current =
      performance.now() - currentTimeReference.current * 1_000
    let animationFrameId = 0
    let lastProgressUpdate = 0

    const renderNextFrame = (now: number) => {
      const elapsedSeconds = (now - loopStartedAtReference.current) / 1_000
      const nextTime = Math.max(0, elapsedSeconds % VIDEO_DURATION_SECONDS)

      currentTimeReference.current = nextTime
      drawFrame(nextTime)

      if (now - lastProgressUpdate >= PROGRESS_UPDATE_INTERVAL_MS) {
        updatePlaybackControls(nextTime)
        lastProgressUpdate = now
      }

      animationFrameId = requestAnimationFrame(renderNextFrame)
    }

    animationFrameId = requestAnimationFrame(renderNextFrame)
    return () => cancelAnimationFrame(animationFrameId)
  }, [drawFrame, exportState.status, isPlaying, updatePlaybackControls])

  function togglePlayback() {
    if (!isPlaying) {
      loopStartedAtReference.current =
        performance.now() - currentTimeReference.current * 1_000
    }

    setIsPlaying((currentValue) => !currentValue)
  }

  useKeyboardShortcuts({ Space: togglePlayback })

  function restartPlayback() {
    currentTimeReference.current = 0
    loopStartedAtReference.current = performance.now()
    updatePlaybackControls(0)
    drawFrame(0)
  }

  function seekVideo(event: React.ChangeEvent<HTMLInputElement>) {
    const nextTime = Number(event.target.value)
    currentTimeReference.current = nextTime
    loopStartedAtReference.current = performance.now() - nextTime * 1_000
    updatePlaybackControls(nextTime)
    drawFrame(nextTime)
  }

  return (
    <section
      id="film-preview"
      tabIndex={-1}
      aria-label={t("preview.title")}
      className="order-first flex min-h-0 flex-1 scroll-mt-2 flex-col bg-workspace wide:order-none wide:min-w-0"
    >
      <h2 className="sr-only">{t("preview.title")}</h2>

      <OutputToolbar
        output={composition.output}
        capability={capability}
        dispatch={dispatch}
      />

      <div className="preview-workspace flex min-h-0 flex-1 items-start justify-center p-3 sm:p-4 lg:p-5 desk:items-center">
        <div
          className={cn(
            "preview-stage flex max-w-full min-w-[min(100%,20rem)] flex-col rounded-[22px] bg-stage p-2 text-stage-foreground shadow-[0_20px_60px_color-mix(in_oklch,var(--foreground),transparent_88%)] ring-1 ring-stage-foreground/10",
            isLandscape
              ? "w-[min(100%,calc(var(--preview-height)*16/9+1rem))]"
              : "w-[min(100%,calc(min(56svh,620px,var(--preview-height))*9/16+1rem))]"
          )}
        >
          <figure
            className={cn(
              "relative mx-auto overflow-hidden rounded-[16px] bg-[#0b0e0c] ring-1 ring-stage-foreground/8",
              isLandscape
                ? "aspect-video w-[min(100%,calc(var(--preview-height)*16/9))]"
                : "aspect-[9/16] w-[min(100%,calc(min(56svh,620px,var(--preview-height))*9/16))]"
            )}
            aria-label={t("preview.figureLabel", {
              product:
                composition.content.productName || t("preview.unnamedProduct"),
            })}
          >
            <canvas
              ref={canvasReference}
              width={previewDimensions.width}
              height={previewDimensions.height}
              className="block size-full"
              aria-hidden="true"
            />
            {exportState.status === "exporting" ? (
              <output
                className="export-overlay absolute inset-0 flex items-center justify-center bg-stage/80 p-4"
                aria-live="polite"
              >
                <div className="w-full max-w-72 rounded-2xl border bg-popover p-5 text-popover-foreground shadow-[0_18px_50px_color-mix(in_oklch,var(--foreground),transparent_72%)] transition-transform duration-200 ease-[var(--ease-out)]">
                  <div className="mb-3 flex items-center gap-2">
                    <Icon
                      icon={Loading03Icon}
                      className="size-4 animate-spin text-brand"
                    />
                    <span className="text-sm font-semibold">
                      {t("preview.generating")}
                    </span>
                    <span className="ml-auto font-mono text-xs text-muted-foreground tabular-nums">
                      {Math.round(exportState.progress * 100)}%
                    </span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-foreground/12">
                    <div
                      className="h-full origin-left rounded-full bg-brand transition-transform duration-150 ease-linear"
                      style={{
                        transform: `scaleX(${exportState.progress})`,
                      }}
                    />
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="mt-4 w-full"
                    onClick={onCancelExport}
                  >
                    {t("preview.cancelExport")}
                  </Button>
                </div>
              </output>
            ) : null}
          </figure>

          <div className="flex items-center gap-2.5 px-1.5 py-1.5 pt-2.5">
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    type="button"
                    size="icon-lg"
                    className="size-8.5 rounded-full bg-brand text-brand-foreground shadow-none hover:bg-brand/90 sm:size-8.5"
                    aria-label={
                      isPlaying
                        ? t("preview.pausePreview")
                        : t("preview.playPreview")
                    }
                    onClick={togglePlayback}
                  />
                }
              >
                <Icon icon={isPlaying ? PauseIcon : PlayIcon} />
              </TooltipTrigger>
              <TooltipContent>
                {isPlaying ? t("preview.pause") : t("preview.play")}
              </TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-lg"
                    className="size-8.5 rounded-full border border-stage-foreground/12 bg-stage-foreground/[0.055] text-stage-foreground hover:bg-stage-foreground/12 hover:text-stage-foreground sm:size-8.5"
                    aria-label={t("preview.restart")}
                    onClick={restartPlayback}
                  />
                }
              >
                <Icon icon={CircleArrowReload01Icon} />
              </TooltipTrigger>
              <TooltipContent>{t("preview.restart")}</TooltipContent>
            </Tooltip>

            <span
              ref={timeLabelReference}
              className="w-[74px] font-mono text-[11px] text-stage-muted tabular-nums"
            >
              0.0 / {VIDEO_DURATION_SECONDS.toFixed(1)}s
            </span>
            <input
              ref={timelineReference}
              type="range"
              name="videoTime"
              aria-label={t("preview.timeline")}
              className="h-11 min-w-0 flex-1 cursor-pointer appearance-none rounded-full focus-visible:ring-3 focus-visible:ring-brand/35 focus-visible:ring-offset-2 focus-visible:ring-offset-stage focus-visible:outline-none sm:h-9"
              min={0}
              max={VIDEO_DURATION_SECONDS}
              step={0.01}
              defaultValue={0}
              onChange={seekVideo}
            />
            <span className="font-mono text-[11px] text-stage-muted tabular-nums">
              {composition.output.frameRate} FPS
            </span>
          </div>
          <ShortcutHints isPlaying={isPlaying} />
        </div>
      </div>

      <StageStatus
        composition={composition}
        capability={capability}
        exportState={exportState}
      />
    </section>
  )
}

/** The three shortcuts wired up in App, ReleaseEditor and this stage. */
function ShortcutHints({ isPlaying }: { isPlaying: boolean }) {
  const { t } = useI18n()
  const hints = [
    ["Space", isPlaying ? t("preview.pause") : t("preview.play")],
    ["1 — 5", t("shortcut.panels")],
    [isAppleKeyboard() ? "⌘ ↵" : "Ctrl ↵", t("shortcut.export")],
  ]

  return (
    <ul className="hidden flex-wrap items-center gap-x-4 gap-y-1.5 px-1.5 pt-1 pb-1 text-[11px] text-stage-muted lg:flex">
      {hints.map(([keys, label]) => (
        <li key={keys} className="flex items-center gap-1.5">
          <kbd className="flex h-[18px] items-center rounded-[5px] bg-stage-foreground/8 px-1.5 font-mono text-[10px] text-stage-foreground/70">
            {keys}
          </kbd>
          {label}
        </li>
      ))}
    </ul>
  )
}

type StageStatusProps = {
  composition: ReleaseComposition
  capability: OutputCapabilityState
  exportState: VideoExportState
}

function StageStatus({
  composition,
  capability,
  exportState,
}: StageStatusProps) {
  const { t } = useI18n()
  const { output } = composition
  const warning = exportWarningKey(capability, output)

  if (
    !warning &&
    exportState.status !== "completed" &&
    exportState.status !== "failed"
  ) {
    return null
  }

  return (
    <div className="shrink-0 border-t bg-background px-4 py-2.5 sm:px-6">
      {warning ? (
        <p className="mb-2 rounded-[10px] border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-[11px] leading-4 text-amber-800 dark:text-amber-300">
          {t(warning)}
        </p>
      ) : null}
      <ExportFeedback state={exportState} />
    </div>
  )
}

function ExportFeedback({ state }: { state: VideoExportState }) {
  const { t } = useI18n()

  if (state.status === "completed") {
    return (
      <p
        className="flex items-center gap-1.5 text-sm font-semibold text-emerald-700 dark:text-emerald-400"
        aria-live="polite"
      >
        <Icon icon={CheckmarkCircle02Icon} className="size-4 shrink-0" />
        {t("preview.downloaded")}
      </p>
    )
  }

  if (state.status === "failed") {
    return (
      <p
        className="flex min-w-0 items-center gap-1.5 text-sm font-semibold text-destructive"
        aria-live="polite"
      >
        <Icon icon={Alert02Icon} className="size-4 shrink-0" />
        <span className="truncate">{state.message}</span>
      </p>
    )
  }

  return null
}

function exportWarningKey(
  capability: OutputCapabilityState,
  output: ReleaseComposition["output"]
) {
  if (output.resolution !== "4k") {
    return null
  }

  if (capability.status === "supported" && capability.storage === "memory") {
    return "output.warning.memory" as const
  }

  return output.frameRate === 60 ? ("output.warning.maximum" as const) : null
}

function shouldAutoplayPreview(): boolean {
  return !window.matchMedia("(prefers-reduced-motion: reduce)").matches
}
