// types/extension.ts

/** Which live "try it" preview the extension gets in the explorer. */
export type ExtensionDemo = 'format' | 'theme' | 'php' | 'live' | 'database'

export interface Extension {
  /** URL slug: /extensions/<slug> */
  slug: string
  /** <meta description>, 130-160 characters. */
  metaDescription: string
  /** Marketplace item name, `publisher.extension`. Drives the install links. */
  itemName: string
  /** Short display name, e.g. "PHP Server". The listing title is `Stackfizz ${name}`. */
  name: string
  /** The Marketplace listing title, verbatim. */
  listingTitle: string
  /** One line: what it does for the person installing it. */
  tagline: string
  version: string
  demo: ExtensionDemo
  /** What the visitor wants to do, for the job list. */
  job: string
  /** The old way this extension replaces. */
  replaces: string
  /** Colour of the published icon (video title card) and its bright accent. */
  flavour: string
  accent: string
  /** Paragraph for the detail page; every claim is from the Marketplace listing. */
  summary: string
  features: string[]
  /** True only when the listing says Windows only. Shows a chip in the explorer list. */
  windowsOnly?: boolean
  /** Honest limits worth stating up front (platform, scope). */
  limits?: string[]
  faqs: { question: string; answer: string }[]
  /** Facts shown as chips in the explorer. Each must be in the listing. */
  chips: string[]
}

export const marketplaceUrl = (e: Pick<Extension, 'itemName'>) =>
  `https://marketplace.visualstudio.com/items?itemName=${e.itemName}`
export const openVsxUrl = (e: Pick<Extension, 'itemName'>) =>
  `https://open-vsx.org/extension/${e.itemName.replace('.', '/')}`
export const installUri = (e: Pick<Extension, 'itemName'>) => `vscode:extension/${e.itemName}`
export const installCommand = (e: Pick<Extension, 'itemName'>) => `ext install ${e.itemName}`
