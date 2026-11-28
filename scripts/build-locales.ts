import { mkdir, readFile, writeFile } from "node:fs/promises"
import { Window } from "happy-dom"
import {
  LANDING_PAGES,
  type LandingPageFaq,
} from "../src/i18n/landing-pages.ts"
import { APP_LOCALES, LOCALES, SITE_URL } from "../src/i18n/locales.ts"
import { EN_MESSAGES, type MessageKey } from "../src/i18n/messages.ts"

const template = await readFile("dist/index.html", "utf8")

function buildFaqNode(faqs: readonly LandingPageFaq[]) {
  return {
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  }
}

function buildBreadcrumbNode(name: string, url: string) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Shipit",
        item: `${SITE_URL}/`,
      },
      {
        "@type": "ListItem",
        position: 2,
        name,
        item: url,
      },
    ],
  }
}

async function renderPage(options: {
  lang: string
  path: string
  title: string
  description: string
  ogLocale: string
  alternateOgLocales: readonly string[]
  keepHreflang: boolean
  messages: Record<MessageKey, string>
  faqs: readonly LandingPageFaq[]
  breadcrumbName?: string
}) {
  const window = new Window({
    settings: {
      disableJavaScriptEvaluation: true,
      disableCSSFileLoading: true,
      disableJavaScriptFileLoading: true,
    },
  })
  const document = window.document
  const pageUrl = SITE_URL + options.path
  document.write(template)
  document.documentElement.lang = options.lang
  document.title = options.title
  document.querySelector('link[rel="canonical"]')!.setAttribute("href", pageUrl)

  if (!options.keepHreflang) {
    document
      .querySelectorAll('link[rel="alternate"][hreflang]')
      .forEach((element) => element.remove())
  }

  for (const element of document.querySelectorAll("[data-guide-message]")) {
    const key = element.getAttribute("data-guide-message") as MessageKey
    if (!(key in options.messages))
      throw new Error(`Missing translation: ${key}`)
    element.textContent = options.messages[key]
  }
  for (const selector of [
    'meta[name="description"]',
    'meta[property="og:description"]',
    'meta[name="twitter:description"]',
  ]) {
    document
      .querySelector(selector)!
      .setAttribute("content", options.description)
  }
  for (const selector of [
    'meta[property="og:title"]',
    'meta[name="twitter:title"]',
  ]) {
    document.querySelector(selector)!.setAttribute("content", options.title)
  }
  document
    .querySelector('meta[property="og:url"]')!
    .setAttribute("content", pageUrl)
  document
    .querySelector('meta[property="og:locale"]')!
    .setAttribute("content", options.ogLocale)
  document
    .querySelectorAll('meta[property="og:locale:alternate"]')
    .forEach((element) => element.remove())
  for (const alternateOgLocale of options.alternateOgLocales) {
    const meta = document.createElement("meta")
    meta.setAttribute("property", "og:locale:alternate")
    meta.content = alternateOgLocale
    document.head.append(meta)
  }

  const schemaElement = document.querySelector(
    'script[type="application/ld+json"]'
  )!
  const baseAppSchema = JSON.parse(schemaElement.textContent)
  const { "@context": _context, ...appNode } = baseAppSchema
  appNode.url = pageUrl
  appNode.description = options.description

  const graph: Record<string, unknown>[] = [appNode, buildFaqNode(options.faqs)]
  if (options.breadcrumbName) {
    graph.push(buildBreadcrumbNode(options.breadcrumbName, pageUrl))
  }
  schemaElement.textContent = JSON.stringify({
    "@context": "https://schema.org",
    "@graph": graph,
  }).replaceAll("<", "\\u003c")

  await mkdir(`dist${options.path}`, { recursive: true })
  await writeFile(
    `dist${options.path}index.html`,
    "<!doctype html>\n" + document.documentElement.outerHTML + "\n"
  )
  await window.happyDOM.close()
}

for (const locale of APP_LOCALES) {
  const { messages, path, ogLocale } = LOCALES[locale]
  await renderPage({
    lang: locale,
    path,
    title: messages["app.title"],
    description: messages["app.description"],
    ogLocale,
    alternateOgLocales: APP_LOCALES.filter((value) => value !== locale).map(
      (alternate) => LOCALES[alternate].ogLocale
    ),
    keepHreflang: true,
    messages,
    faqs: [
      {
        question: messages["guide.free.title"],
        answer: messages["guide.free.text"],
      },
      {
        question: messages["guide.use.title"],
        answer: messages["guide.use.text"],
      },
    ],
  })
}

for (const page of LANDING_PAGES) {
  await renderPage({
    lang: "en",
    path: page.path,
    title: page.title,
    description: page.description,
    ogLocale: "en_US",
    alternateOgLocales: [],
    keepHreflang: false,
    messages: { ...EN_MESSAGES, ...page.guideOverrides },
    faqs: page.faqs,
    breadcrumbName: page.breadcrumbName,
  })
}
