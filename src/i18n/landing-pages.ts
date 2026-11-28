import type { MessageKey } from "./messages.ts"

export type LandingPagePresetId = "product-hunt" | "ios-app"

export type LandingPageFaq = {
  question: string
  answer: string
}

export type LandingPageDefinition = {
  slug: string
  path: string
  presetId: LandingPagePresetId
  title: string
  description: string
  breadcrumbName: string
  guideOverrides: Partial<Record<MessageKey, string>>
  faqs: readonly LandingPageFaq[]
}

export const LANDING_PAGES: readonly LandingPageDefinition[] = [
  {
    slug: "product-hunt-launch-video",
    path: "/product-hunt-launch-video/",
    presetId: "product-hunt",
    title:
      "Free Product Hunt Launch Video Maker (5-Second 4K MP4, No Watermark)",
    description:
      "Create a free 5-second Product Hunt launch video in 1080p or 4K MP4 with no watermark. Frame your screenshot in Chrome, MacBook, or iPhone and export locally in your browser.",
    breadcrumbName: "Product Hunt Launch Video Maker",
    guideOverrides: {
      "guide.example": "Product Hunt Launch Template",
      "guide.title": "Free Product Hunt Launch Video Maker",
      "guide.intro":
        "Shipit generates a crisp 5-second Product Hunt launch video from your product logo, release version, and screenshot. Export a silent 1080p or 4K MP4 directly in your browser with no account, no watermark, and no server uploads.",
      "guide.start": "Customize your Product Hunt video",
      "guide.steps": "Build a Product Hunt teaser in three steps",
      "guide.assets.title": "1. Load the preset or drop your assets",
      "guide.assets.text":
        "Start from the built-in Product Hunt preset or upload your logo and hero screenshot. Add your version badge and launch tagline or domain.",
      "guide.style.title": "2. Frame your UI for the launch gallery",
      "guide.style.text":
        "Place your screenshot inside a Chrome browser, MacBook, or iPhone frame. Pair any of 10 animated backgrounds with 16 color themes and preview live.",
      "guide.export.title": "3. Export a 5-second 4K MP4",
      "guide.export.text":
        "Download a 16:9 landscape or 9:16 portrait MP4 at 1080p or 4K (30 or 60 FPS) ready for your Product Hunt gallery, X launch thread, and changelog.",
      "guide.faq": "Product Hunt launch video FAQ",
      "guide.free.title":
        "Is this Product Hunt video maker really free with no watermark?",
      "guide.free.text":
        "Yes. Shipit exports 1080p and 4K MP4 videos without sign-up, subscriptions, or watermarks. All images and H.264 encoding stay local in your browser.",
      "guide.use.title":
        "What kind of Product Hunt video can I create with Shipit?",
      "guide.use.text":
        "Shipit creates a 5-second silent launch announcement combining your logo, version badge, and framed product screenshot. It does not record screen walkthroughs or add voiceover.",
    },
    faqs: [
      {
        question:
          "Is this Product Hunt video maker really free with no watermark?",
        answer:
          "Yes. Shipit exports 1080p and 4K MP4 videos without sign-up, subscriptions, or watermarks. All images and H.264 encoding stay local in your browser.",
      },
      {
        question: "What kind of Product Hunt video can I create with Shipit?",
        answer:
          "Shipit creates a 5-second silent launch announcement combining your logo, version badge, and framed product screenshot. It does not record screen walkthroughs or add voiceover.",
      },
    ],
  },
  {
    slug: "app-store-release-video",
    path: "/app-store-release-video/",
    presetId: "ios-app",
    title: "App Launch Teaser Video Generator for iOS & Web Apps | Shipit",
    description:
      "Generate a 5-second app launch teaser video for iOS and web apps. Showcase screenshots in an iPhone, MacBook, or Chrome frame and export 9:16 or 16:9 4K MP4 locally.",
    breadcrumbName: "App Launch Teaser Video Generator",
    guideOverrides: {
      "guide.example": "iOS & Web App Release Template",
      "guide.title": "App Launch Teaser Video Generator for iOS & Web Apps",
      "guide.intro":
        "Turn your app icon, version number, and product screenshot into a 5-second release teaser for iOS and web launches. Switch between 9:16 portrait iPhone frames and 16:9 desktop frames, then export a watermark-free 1080p or 4K MP4 locally.",
      "guide.start": "Customize your app release video",
      "guide.steps": "Create an app release teaser in minutes",
      "guide.assets.title": "1. Add your app icon and screenshot",
      "guide.assets.text":
        "Start with the iOS App preset or upload your own PNG, JPEG, WebP, or SVG icon and app screenshot. Include your version number and product link.",
      "guide.style.title": "2. Pick iPhone, MacBook, or Chrome frames",
      "guide.style.text":
        "Choose a 9:16 portrait layout with an iPhone frame for mobile launches or a 16:9 frame for web apps. Customize backgrounds, color palettes, and typography.",
      "guide.export.title": "3. Export 9:16 or 16:9 MP4 locally",
      "guide.export.text":
        "Render a 5-second silent MP4 at 1080p or 4K directly in your browser. Share your release teaser on X, Threads, Instagram Reels, or your release notes.",
      "guide.faq": "App release video FAQ",
      "guide.free.title": "Do my unreleased iOS app screenshots stay private?",
      "guide.free.text":
        "Yes. Your app icon, screenshots, live preview, and MP4 encoding run completely in your browser. Nothing is uploaded to Shipit servers, and exports have no watermark.",
      "guide.use.title":
        "Is Shipit an App Store screen recorder or a launch teaser maker?",
      "guide.use.text":
        "Shipit is a 5-second motion teaser generator built for release announcements and version updates. It animates your logo, version, and static framed screenshot into a silent MP4, rather than recording live screen interactions.",
    },
    faqs: [
      {
        question: "Do my unreleased iOS app screenshots stay private?",
        answer:
          "Yes. Your app icon, screenshots, live preview, and MP4 encoding run completely in your browser. Nothing is uploaded to Shipit servers, and exports have no watermark.",
      },
      {
        question:
          "Is Shipit an App Store screen recorder or a launch teaser maker?",
        answer:
          "Shipit is a 5-second motion teaser generator built for release announcements and version updates. It animates your logo, version, and static framed screenshot into a silent MP4, rather than recording live screen interactions.",
      },
    ],
  },
]

export function landingPageFromPath(
  path: string
): LandingPageDefinition | null {
  const normalized = path.endsWith("/") ? path : `${path}/`
  return LANDING_PAGES.find((page) => page.path === normalized) ?? null
}
