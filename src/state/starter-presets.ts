import { defaultAccentOf, paletteById } from "@/video/palette-registry"
import type { ReleaseDraft } from "@/video/release-video"

export const STARTER_PRESET_IDS = [
  "product-hunt",
  "ios-app",
  "cli-saas",
] as const

export type StarterPresetId = (typeof STARTER_PRESET_IDS)[number]

export function isStarterPresetId(
  value: string | null | undefined
): value is StarterPresetId {
  return STARTER_PRESET_IDS.some((id) => id === value)
}

export function createStarterPresetDraft(
  presetId: StarterPresetId
): ReleaseDraft {
  switch (presetId) {
    case "product-hunt": {
      const palette = paletteById("ember")
      return {
        content: {
          productName: "Kite",
          version: "v2.0",
          detail: { kind: "custom", value: "Live on Product Hunt" },
          logoFile: svgFile("kite-logo.svg", PRODUCT_HUNT_LOGO_SVG),
          screenshotFile: svgFile(
            "kite-dashboard.svg",
            PRODUCT_HUNT_SCREENSHOT_SVG
          ),
        },
        style: {
          backgroundId: "daybreak-beams",
          paletteId: palette.id,
          accentColor: defaultAccentOf(palette),
          logoTreatment: "card-glow",
          titleFontId: "space-grotesk",
          titleColor: { useCustom: false, value: palette.foreground },
          titleShimmer: true,
          productShot: {
            frame: "browser",
            scale: 1.05,
            screenshotScale: 1,
            screenColor: "#141112",
            shadowStrength: 0.7,
            browser: {
              tabTitle: "Kite — Launch faster",
              url: "kite.app",
            },
            shimmer: true,
          },
        },
        output: {
          aspectRatio: "landscape",
          resolution: "1080p",
          frameRate: 30,
        },
      }
    }

    case "ios-app": {
      const palette = paletteById("azure")
      return {
        content: {
          productName: "Luma",
          version: "v1.4",
          detail: { kind: "website", value: "luma.app" },
          logoFile: svgFile("luma-icon.svg", IOS_APP_LOGO_SVG),
          screenshotFile: svgFile("luma-ios.svg", IOS_APP_SCREENSHOT_SVG),
        },
        style: {
          backgroundId: "signal-rings",
          paletteId: palette.id,
          accentColor: defaultAccentOf(palette),
          logoTreatment: "card",
          titleFontId: "geist",
          titleColor: { useCustom: false, value: palette.foreground },
          titleShimmer: false,
          productShot: {
            frame: "iphone",
            scale: 1.05,
            screenshotScale: 1,
            screenColor: "#FFFFFF",
            shadowStrength: 0.55,
            browser: { tabTitle: "", url: "" },
            shimmer: true,
          },
        },
        output: {
          aspectRatio: "portrait",
          resolution: "1080p",
          frameRate: 30,
        },
      }
    }

    case "cli-saas": {
      const palette = paletteById("midnight")
      return {
        content: {
          productName: "Forge CLI",
          version: "v3.2.0",
          detail: { kind: "install", value: "npx forge-cli@latest" },
          logoFile: svgFile("forge-logo.svg", CLI_SAAS_LOGO_SVG),
          screenshotFile: svgFile(
            "forge-terminal.svg",
            CLI_SAAS_SCREENSHOT_SVG
          ),
        },
        style: {
          backgroundId: "midnight-burst",
          paletteId: palette.id,
          accentColor: defaultAccentOf(palette),
          logoTreatment: "card-glow",
          titleFontId: "archivo",
          titleColor: { useCustom: false, value: palette.foreground },
          titleShimmer: false,
          productShot: {
            frame: "macbook",
            scale: 1.05,
            screenshotScale: 1,
            screenColor: "#0D1117",
            shadowStrength: 0.7,
            browser: { tabTitle: "", url: "" },
            shimmer: true,
          },
        },
        output: {
          aspectRatio: "landscape",
          resolution: "1080p",
          frameRate: 30,
        },
      }
    }
  }
}

function svgFile(name: string, markup: string): File {
  return new File([markup], name, { type: "image/svg+xml" })
}

const PRODUCT_HUNT_LOGO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
  <defs>
    <linearGradient id="kite-bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#FF7A45"/>
      <stop offset="100%" stop-color="#FF4D2E"/>
    </linearGradient>
  </defs>
  <rect width="512" height="512" rx="120" fill="url(#kite-bg)"/>
  <path d="M144 268L364 132L292 376L238 286L144 268Z" fill="#FFF8EC"/>
  <path d="M238 286L364 132L264 312L238 286Z" fill="#FFD2B8"/>
</svg>`

const PRODUCT_HUNT_SCREENSHOT_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1000" viewBox="0 0 1600 1000">
  <rect width="1600" height="1000" fill="#141112"/>
  <rect x="0" y="0" width="280" height="1000" fill="#1B1617"/>
  <rect x="280" y="0" width="2" height="1000" fill="#2D2426"/>
  <rect x="36" y="44" width="128" height="24" rx="12" fill="#FF7048"/>
  <rect x="36" y="108" width="208" height="44" rx="12" fill="#2B2123"/>
  <rect x="56" y="124" width="110" height="12" rx="6" fill="#FFF8EC"/>
  <rect x="36" y="172" width="168" height="14" rx="7" fill="#6D5E61"/>
  <rect x="36" y="214" width="142" height="14" rx="7" fill="#6D5E61"/>
  <rect x="36" y="256" width="184" height="14" rx="7" fill="#6D5E61"/>
  <rect x="36" y="298" width="124" height="14" rx="7" fill="#6D5E61"/>

  <rect x="336" y="44" width="240" height="26" rx="13" fill="#FFF8EC"/>
  <rect x="1320" y="38" width="224" height="44" rx="14" fill="#FF7048"/>
  <rect x="1364" y="54" width="136" height="12" rx="6" fill="#1F120E"/>

  <rect x="336" y="114" width="380" height="190" rx="24" fill="#1E181A" stroke="#312729" stroke-width="2"/>
  <rect x="372" y="150" width="116" height="14" rx="7" fill="#9E8C8E"/>
  <rect x="372" y="188" width="180" height="40" rx="12" fill="#FFF8EC"/>
  <rect x="372" y="248" width="136" height="22" rx="11" fill="#2A3F2B"/>
  <rect x="392" y="254" width="96" height="10" rx="5" fill="#7BE070"/>

  <rect x="748" y="114" width="380" height="190" rx="24" fill="#1E181A" stroke="#312729" stroke-width="2"/>
  <rect x="784" y="150" width="138" height="14" rx="7" fill="#9E8C8E"/>
  <rect x="784" y="188" width="154" height="40" rx="12" fill="#FFF8EC"/>
  <rect x="784" y="248" width="152" height="22" rx="11" fill="#3B251D"/>
  <rect x="804" y="254" width="112" height="10" rx="5" fill="#FF9270"/>

  <rect x="1160" y="114" width="384" height="190" rx="24" fill="#1E181A" stroke="#312729" stroke-width="2"/>
  <rect x="1196" y="150" width="128" height="14" rx="7" fill="#9E8C8E"/>
  <rect x="1196" y="188" width="166" height="40" rx="12" fill="#FFF8EC"/>
  <rect x="1196" y="248" width="124" height="22" rx="11" fill="#253447"/>
  <rect x="1216" y="254" width="84" height="10" rx="5" fill="#70B4FF"/>

  <rect x="336" y="340" width="1208" height="596" rx="28" fill="#1E181A" stroke="#312729" stroke-width="2"/>
  <rect x="380" y="384" width="220" height="18" rx="9" fill="#FFF8EC"/>
  <rect x="380" y="420" width="340" height="12" rx="6" fill="#7A6A6D"/>

  <g fill="#2B2224">
    <rect x="380" y="510" width="1120" height="2"/>
    <rect x="380" y="610" width="1120" height="2"/>
    <rect x="380" y="710" width="1120" height="2"/>
    <rect x="380" y="810" width="1120" height="2"/>
  </g>
  <path d="M400 830C520 790 610 740 720 680C830 620 920 650 1040 570C1160 490 1280 510 1460 430" fill="none" stroke="#FF7048" stroke-width="10" stroke-linecap="round"/>
  <circle cx="1460" cy="430" r="16" fill="#FFD257"/>
  <circle cx="1040" cy="570" r="12" fill="#FF7048"/>
  <circle cx="720" cy="680" r="12" fill="#FF7048"/>
</svg>`

const IOS_APP_LOGO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
  <defs>
    <linearGradient id="luma-bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#2563EB"/>
      <stop offset="100%" stop-color="#0EA5E9"/>
    </linearGradient>
  </defs>
  <rect width="512" height="512" rx="124" fill="url(#luma-bg)"/>
  <circle cx="256" cy="256" r="122" fill="none" stroke="#FFFFFF" stroke-width="34"/>
  <circle cx="256" cy="256" r="46" fill="#FFFFFF"/>
</svg>`

const IOS_APP_SCREENSHOT_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="1950" viewBox="0 0 900 1950">
  <rect width="900" height="1950" fill="#F6F9FF"/>
  <rect x="320" y="54" width="260" height="44" rx="22" fill="#0F172A"/>

  <rect x="64" y="168" width="220" height="24" rx="12" fill="#94A3B8"/>
  <rect x="64" y="218" width="460" height="44" rx="16" fill="#0F172A"/>
  <circle cx="792" cy="226" r="44" fill="#DBEAFE"/>
  <circle cx="792" cy="226" r="20" fill="#2563EB"/>

  <defs>
    <linearGradient id="luma-card" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#1D4ED8"/>
      <stop offset="100%" stop-color="#0284C7"/>
    </linearGradient>
  </defs>
  <rect x="64" y="324" width="772" height="430" rx="52" fill="url(#luma-card)"/>
  <rect x="120" y="392" width="210" height="22" rx="11" fill="#BFDBFE"/>
  <rect x="120" y="454" width="380" height="62" rx="20" fill="#FFFFFF"/>
  <rect x="120" y="544" width="280" height="24" rx="12" fill="#93C5FD"/>
  <rect x="120" y="636" width="660" height="24" rx="12" fill="#1E40AF"/>
  <rect x="120" y="636" width="470" height="24" rx="12" fill="#FFFFFF"/>

  <rect x="64" y="814" width="366" height="310" rx="44" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="3"/>
  <circle cx="144" cy="900" r="36" fill="#DBEAFE"/>
  <rect x="108" y="976" width="180" height="34" rx="12" fill="#0F172A"/>
  <rect x="108" y="1032" width="230" height="20" rx="10" fill="#94A3B8"/>

  <rect x="470" y="814" width="366" height="310" rx="44" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="3"/>
  <circle cx="550" cy="900" r="36" fill="#D1FAE5"/>
  <rect x="514" y="976" width="196" height="34" rx="12" fill="#0F172A"/>
  <rect x="514" y="1032" width="214" height="20" rx="10" fill="#94A3B8"/>

  <rect x="64" y="1184" width="772" height="190" rx="40" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="3"/>
  <rect x="116" y="1238" width="84" height="84" rx="26" fill="#EEF2FF"/>
  <rect x="234" y="1248" width="290" height="28" rx="12" fill="#0F172A"/>
  <rect x="234" y="1294" width="210" height="20" rx="10" fill="#94A3B8"/>
  <rect x="650" y="1256" width="132" height="48" rx="24" fill="#2563EB"/>

  <rect x="64" y="1410" width="772" height="190" rx="40" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="3"/>
  <rect x="116" y="1464" width="84" height="84" rx="26" fill="#ECFEFF"/>
  <rect x="234" y="1474" width="320" height="28" rx="12" fill="#0F172A"/>
  <rect x="234" y="1520" width="180" height="20" rx="10" fill="#94A3B8"/>
  <rect x="650" y="1482" width="132" height="48" rx="24" fill="#0EA5E9"/>

  <rect x="64" y="1690" width="772" height="136" rx="68" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="3"/>
  <circle cx="192" cy="1758" r="24" fill="#2563EB"/>
  <circle cx="364" cy="1758" r="20" fill="#CBD5E1"/>
  <circle cx="536" cy="1758" r="20" fill="#CBD5E1"/>
  <circle cx="708" cy="1758" r="20" fill="#CBD5E1"/>
</svg>`

const CLI_SAAS_LOGO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
  <rect width="512" height="512" rx="120" fill="#121622"/>
  <rect x="20" y="20" width="472" height="472" rx="104" fill="none" stroke="#B7FF5A" stroke-width="14" stroke-opacity="0.35"/>
  <path d="M144 184L236 256L144 328" fill="none" stroke="#B7FF5A" stroke-width="38" stroke-linecap="round" stroke-linejoin="round"/>
  <rect x="260" y="308" width="112" height="34" rx="17" fill="#F7F8FF"/>
</svg>`

const CLI_SAAS_SCREENSHOT_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1000" viewBox="0 0 1600 1000">
  <rect width="1600" height="1000" fill="#0D1117"/>
  <rect width="1600" height="72" fill="#161B22"/>
  <circle cx="56" cy="36" r="11" fill="#FF5F56"/>
  <circle cx="94" cy="36" r="11" fill="#FFBD2E"/>
  <circle cx="132" cy="36" r="11" fill="#27C93F"/>
  <rect x="660" y="26" width="280" height="20" rx="10" fill="#30363D"/>

  <rect x="84" y="132" width="28" height="24" rx="6" fill="#B7FF5A"/>
  <rect x="132" y="134" width="460" height="20" rx="10" fill="#F0F6FC"/>

  <rect x="84" y="204" width="620" height="16" rx="8" fill="#8B949E"/>
  <rect x="84" y="250" width="520" height="16" rx="8" fill="#8B949E"/>

  <rect x="84" y="324" width="1432" height="120" rx="22" fill="#131B16" stroke="#2D4A28" stroke-width="2"/>
  <circle cx="144" cy="384" r="18" fill="#B7FF5A"/>
  <rect x="192" y="364" width="420" height="18" rx="9" fill="#E6EDF3"/>
  <rect x="192" y="396" width="280" height="14" rx="7" fill="#7EE787"/>
  <rect x="1280" y="368" width="176" height="32" rx="16" fill="#23361F"/>

  <rect x="84" y="484" width="696" height="420" rx="24" fill="#161B22" stroke="#30363D" stroke-width="2"/>
  <rect x="128" y="532" width="210" height="18" rx="9" fill="#F0F6FC"/>
  <rect x="128" y="588" width="580" height="14" rx="7" fill="#58A6FF"/>
  <rect x="128" y="630" width="490" height="14" rx="7" fill="#8B949E"/>
  <rect x="128" y="672" width="540" height="14" rx="7" fill="#B7FF5A"/>
  <rect x="128" y="714" width="440" height="14" rx="7" fill="#8B949E"/>
  <rect x="128" y="756" width="520" height="14" rx="7" fill="#D2A8FF"/>
  <rect x="128" y="822" width="240" height="38" rx="12" fill="#B7FF5A"/>

  <rect x="820" y="484" width="696" height="420" rx="24" fill="#161B22" stroke="#30363D" stroke-width="2"/>
  <rect x="864" y="532" width="240" height="18" rx="9" fill="#F0F6FC"/>
  <rect x="864" y="600" width="608" height="36" rx="12" fill="#0D1117"/>
  <rect x="864" y="600" width="540" height="36" rx="12" fill="#B7FF5A"/>
  <rect x="864" y="672" width="608" height="36" rx="12" fill="#0D1117"/>
  <rect x="864" y="672" width="420" height="36" rx="12" fill="#58A6FF"/>
  <rect x="864" y="744" width="608" height="36" rx="12" fill="#0D1117"/>
  <rect x="864" y="744" width="490" height="36" rx="12" fill="#D2A8FF"/>
  <rect x="864" y="824" width="280" height="16" rx="8" fill="#8B949E"/>
</svg>`
