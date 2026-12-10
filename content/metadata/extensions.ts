// content/metadata/extensions.ts
//
// The VS Code extensions published under the `devstash` publisher. Names,
// versions and every claim below come from the Marketplace listings; nothing
// here is an install count, a rating or a number the listings do not state.
// Update `version` when a release goes out.

import type { Extension } from '@/types/extension'

const installFaq = (name: string, itemName: string) => ({
  question: `How do I install ${name}?`,
  answer: `Use the Install button on this page, which opens VS Code on the extension. Or open the Extensions view in VS Code and search for "${name}". Or press Ctrl+P and run: ext install ${itemName}.`,
})

export const extensions: Extension[] = [
  {
    slug: 'php-server',
    metaDescription:
      'Run any PHP project in one click at http://folder.localhost. No XAMPP, WAMP or Apache to install: PHP and Composer run inside VS Code. Windows for now.',
    itemName: 'devstash.stackfizz-php',
    name: 'PHP Server',
    listingTitle: 'Stackfizz PHP Server: One-Click PHP Sites, Nothing to Install',
    tagline: 'Run a PHP project in one click, with nothing else installed.',
    version: '0.0.3',
    demo: 'php',
    job: 'Run my PHP site',
    replaces: 'XAMPP / WAMP',
    flavour: '#14532d',
    accent: '#4ade80',
    summary:
      'Open a PHP folder and run it at http://your-folder.localhost. There is no XAMPP, WAMP or separate Apache to install: PHP, the web server and Composer download once, are checked, and run inside the editor.',
    features: [
      'Runs any PHP project at http://<folder>.localhost in one click',
      'PHP, the web server and Composer download once, checked, and run inside the editor',
      'Live reload on save',
      'PHP 8.5 with the latest security fixes',
      'Several sites running at once',
    ],
    windowsOnly: true,
    limits: ['Windows only for now. macOS and Linux are not supported yet.'],
    chips: ['PHP 8.5', 'Composer', 'Live reload'],
    faqs: [
      {
        question: 'Do I need XAMPP, WAMP or Apache?',
        answer:
          'No. PHP, the web server and Composer are downloaded once, checked, and run inside VS Code, so there is nothing else to install.',
      },
      {
        question: 'Does it work on macOS or Linux?',
        answer:
          'Not yet. The Marketplace listing says Windows for now, so this page says the same.',
      },
      installFaq('Stackfizz PHP Server', 'devstash.stackfizz-php'),
    ],
  },
  {
    slug: 'databases',
    metaDescription:
      'Start a local MySQL database for each project in one click, with no installer or admin rights. It shows the .env or wp-config.php change before filling it in.',
    itemName: 'devstash.stackfizz-databases',
    name: 'Databases',
    listingTitle: 'Stackfizz Databases: One-Click Local Database, Nothing to Install',
    tagline: 'A local MySQL database for each project, without an installer.',
    version: '0.0.3',
    demo: 'database',
    job: 'Get a MySQL database',
    replaces: 'a MySQL installer',
    flavour: '#4c2f73',
    accent: '#c4a1ff',
    summary:
      'Start a local MySQL database for a project in one click, with no installer and no admin rights. It creates a database and user for the project, shows you the change before it fills in .env or wp-config.php, and imports and exports .sql files.',
    features: [
      'Local MySQL in one click: no installer, no admin rights',
      'A database and a user created for each project',
      'Fills in .env or wp-config.php after showing you the change',
      'Imports and exports .sql files',
      'A small data viewer',
      'Free, local only, no telemetry',
    ],
    windowsOnly: true,
    limits: ['Windows x64 only for now. macOS and Linux are planned.'],
    chips: ['MySQL', 'No admin rights', 'Local only'],
    faqs: [
      {
        question: 'Will it change my .env or wp-config.php without asking?',
        answer: 'No. It shows you the change first and only fills the file in after you accept it.',
      },
      {
        question: 'Does it send any data anywhere?',
        answer:
          'The listing says it is local only with no telemetry: the database and its data stay on your machine.',
      },
      installFaq('Stackfizz Databases', 'devstash.stackfizz-databases'),
    ],
  },
  {
    slug: 'live-server',
    metaDescription:
      'A live server with instant reload and one-click phone preview by QR code or a private link, no sign-in. Includes a port manager and a local dev dashboard.',
    itemName: 'devstash.stackfizz',
    name: 'Live Server',
    listingTitle: 'Stackfizz: Live Server & Phone Preview',
    tagline: 'Instant reload, plus your site on your phone in one scan.',
    version: '0.0.8',
    demo: 'live',
    job: 'See it on my phone',
    replaces: 'a deploy just to test',
    flavour: '#17594b',
    accent: '#2dd4bf',
    summary:
      'A live server that reloads the page as you save, with one-click preview on your phone: scan a QR code on the same Wi-Fi, or open a private link that works from anywhere through a free Cloudflare tunnel, with no sign-in. A port manager and a local dev dashboard are included.',
    features: [
      'Live Server with instant reload',
      'Phone preview by QR code on the same Wi-Fi',
      'Or a private link that works anywhere, through a free Cloudflare tunnel, no sign-in',
      'Port manager and local dev dashboard',
      'Free, no telemetry',
    ],
    limits: ['Preview from anywhere works on Windows and Linux; macOS is coming.'],
    chips: ['QR preview', 'Cloudflare tunnel', 'Port manager'],
    faqs: [
      {
        question: 'How do I see my site on my phone?',
        answer:
          'On the same Wi-Fi, scan the QR code. From anywhere else, use the private link, which goes through a free Cloudflare tunnel and needs no sign-in.',
      },
      {
        question: 'Is it free?',
        answer: 'Yes. The listing says it is free and has no telemetry.',
      },
      installFaq('Stackfizz Live Server', 'devstash.stackfizz'),
    ],
  },
  {
    slug: 'minify-format',
    metaDescription:
      'One-click formatting and minifying for 25+ languages, including PHP mixed with HTML, Blade, Vue and Svelte. No config files, and it works fully offline.',
    itemName: 'devstash.stackfizz-utilities',
    name: 'Minify & Format',
    listingTitle: 'Stackfizz Minify & Format',
    tagline: 'One-click formatting and minifying for 25+ languages.',
    version: '0.2.1',
    demo: 'format',
    job: 'Tidy or shrink code',
    replaces: 'pasting code into websites',
    flavour: '#8a4305',
    accent: '#fbbf24',
    summary:
      'A one-click formatter and minifier for more than 25 languages, including PHP mixed with HTML, Blade, Angular, Vue and Svelte. It needs no config files and nothing else installed, and it works fully offline.',
    features: [
      'Formats JavaScript, TypeScript, CSS, SCSS, HTML, PHP (even mixed with HTML), Blade, Angular, Vue, Svelte, Python, Go, SQL and more',
      'Minifies JS, CSS, HTML, PHP, SCSS, Less and SVG',
      'No config files and nothing else to install',
      'Fully offline',
    ],
    chips: ['25+ languages', 'Offline', 'No config'],
    faqs: [
      {
        question: 'Which languages can it format?',
        answer:
          'More than 25, including JavaScript, TypeScript, CSS, SCSS, HTML, PHP (even mixed with HTML), Blade, Angular, Vue, Svelte, Python, Go and SQL.',
      },
      {
        question: 'Does it need a config file or an internet connection?',
        answer: 'No config files, and it works fully offline.',
      },
      installFaq('Stackfizz Minify & Format', 'devstash.stackfizz-utilities'),
    ],
  },
  {
    slug: 'theme',
    metaDescription:
      '13 hand-crafted Night and Day VS Code themes in neon, clean, pastel and high-contrast styles, plus a live editor to restyle every colour and save your own.',
    itemName: 'devstash.stackfizz-theme',
    name: 'Theme',
    listingTitle: 'Stackfizz Theme: Neon, Pastel & Custom Colors',
    tagline: 'Thirteen themes and a live editor for every colour.',
    version: '0.2.1',
    demo: 'theme',
    job: 'Change how it looks',
    replaces: 'theme hunting',
    flavour: '#12315a',
    accent: '#7cc4ff',
    summary:
      'Thirteen hand-crafted Night and Day themes in neon, clean, pastel and high-contrast styles, plus a live editor: restyle every colour, save your own looks and install free coding fonts. Every theme is kept readable.',
    features: [
      '13 hand-crafted Night and Day themes',
      'Neon, clean, pastel and high-contrast styles',
      'A live editor to restyle every colour',
      'Save your own looks',
      'Install free coding fonts',
    ],
    chips: ['13 themes', 'Night & Day', 'Live editor'],
    faqs: [
      {
        question: 'How many themes are there?',
        answer:
          'Thirteen, in Night and Day variants: neon, clean, pastel and high contrast. The live editor lets you restyle every colour and save your own.',
      },
      {
        question: 'Can I change the colours?',
        answer: 'Yes. The live editor restyles every colour, and you can save your own looks.',
      },
      installFaq('Stackfizz Theme', 'devstash.stackfizz-theme'),
    ],
  },
]

export const getExtension = (slug: string) => extensions.find((e) => e.slug === slug)
