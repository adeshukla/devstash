// lib/email/renderNotificationEmail.ts
//
// One shared, branded template for every owner-facing notification email
// (contact form, résumé downloads, CTA clicks) so they all look like the same
// system instead of ad-hoc HTML per route. Light by default; clients that
// honour prefers-color-scheme (Apple Mail, iOS/Android Gmail, Outlook.com) get
// a dark variant from the <style> block, and Outlook's own dark mode is
// steered with its [data-ogsc]/[data-ogsb] hooks. Clients that ignore both
// keep the light card, which reads correctly everywhere.
//
// The header is a SOLID dark band (never a gradient: Gmail drops a `background`
// that contains one, which left white wordmark text on a white card). It is
// dark in light mode and in dark mode, so the logo is visible in both.
//
// "Interaction" in email means links: mailto:/tel:/https buttons are the only
// thing every client renders, so actions are plain anchors styled as buttons.

export interface NotificationField {
  label: string
  value: string
  /** Renders the value as a link (e.g. mailto:, an external URL). */
  href?: string
  /** Renders the value in a monospace font — good for paths, UAs, referrers. */
  mono?: boolean
  /** Starts a new titled group of rows in the details table. */
  section?: string
}

export interface NotificationAction {
  label: string
  href: string
  /** Filled blue button; the rest are outlined. */
  primary?: boolean
}

export interface NotificationBadge {
  text: string
  /** Text colour and pill background, any CSS colour. */
  color: string
  background: string
}

export interface NotificationEmailInput {
  icon: string
  heading: string
  /** Small coloured pill next to the heading (e.g. the message topic). */
  badge?: NotificationBadge
  /** Hidden inbox-preview text shown after the subject in the message list. */
  preheader?: string
  /** One line above the body, e.g. who it is from. Plain text. */
  lead?: string
  /** Optional longer-form content above the field table (e.g. a message body). */
  bodyHtml?: string
  bodyText?: string
  /** Buttons rendered between the body and the details table. */
  actions?: NotificationAction[]
  fields: NotificationField[]
  footerNote: string
}

export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function renderButton({ label, href, primary }: NotificationAction): string {
  const cls = primary ? '' : ' class="em-btn2"'
  const style = primary
    ? 'background:#2563eb;color:#ffffff;border:1px solid #2563eb'
    : 'background:#ffffff;color:#2563eb;border:1px solid #cbd5e1'
  return `<a${cls} href="${escapeHtml(href)}" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;font-size:14px;font-weight:600;text-decoration:none;${style}">${escapeHtml(label)}</a>`
}

// Dark-mode colours, written once and used by both hooks (prefers-color-scheme
// and Outlook's data-ogsc/data-ogsb). Text is #f3f4f6 on #111827 (15:1); the
// quietest text, the footer, is #9ca3af (6.4:1).
const DARK = `
    .em-bg{background:#0b0f19!important}
    .em-card{background:#111827!important;border-color:#1f2937!important}
    .em-text{color:#f3f4f6!important}
    .em-sub{color:#cbd5e1!important}
    .em-muted{color:#b4bfcf!important}
    .em-foot{color:#9ca3af!important}
    .em-quote{background:#161f2e!important;color:#e2e8f0!important}
    .em-line{border-color:#1f2937!important}
    .em-link{color:#60a5fa!important}
    .em-btn2{background:#111827!important;color:#60a5fa!important;border-color:#2a3649!important}`

export function renderNotificationEmail({
  icon,
  heading,
  badge,
  preheader,
  lead,
  bodyHtml,
  bodyText,
  actions,
  fields,
  footerNote,
}: NotificationEmailInput): { html: string; text: string } {
  const rows = fields
    .map(({ label, value, href, mono, section }) => {
      const safeValue = escapeHtml(value)
      const valueHtml = href
        ? `<a class="em-link" href="${escapeHtml(href)}" style="color:#2563eb;text-decoration:none">${safeValue}</a>`
        : safeValue
      const valueStyle = mono
        ? "font-family:'SF Mono',Consolas,monospace;font-size:12.5px;word-break:break-all;"
        : 'font-size:14px;'
      const sectionRow = section
        ? `
        <tr>
          <td colspan="2" class="em-text" style="padding:18px 0 6px;color:#0f172a;font-size:12px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase">${escapeHtml(section)}</td>
        </tr>`
        : ''
      return `${sectionRow}
        <tr>
          <td class="em-muted em-line" style="padding:9px 12px 9px 0;color:#475569;font-size:13px;width:110px;vertical-align:top;border-top:1px solid #e2e8f0">${escapeHtml(label)}</td>
          <td class="em-text em-line" style="padding:9px 0;color:#0f172a;${valueStyle};vertical-align:top;border-top:1px solid #e2e8f0">${valueHtml}</td>
        </tr>`
    })
    .join('')

  const badgeHtml = badge
    ? `<span style="display:inline-block;margin-left:8px;padding:3px 10px;border-radius:999px;background:${badge.background};color:${badge.color};font-size:11px;font-weight:700;letter-spacing:0.05em;text-transform:uppercase;vertical-align:middle">${escapeHtml(badge.text)}</span>`
    : ''

  const html = `
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light dark">
<meta name="supported-color-schemes" content="light dark">
<style>
  :root{color-scheme:light dark;supported-color-schemes:light dark}
  @media (prefers-color-scheme:dark){${DARK}
  }
  [data-ogsb] .em-bg{background:#0b0f19!important}
  [data-ogsb] .em-card{background:#111827!important;border-color:#1f2937!important}
  [data-ogsb] .em-quote{background:#161f2e!important}
  [data-ogsb] .em-btn2{background:#111827!important}
  [data-ogsc] .em-text{color:#f3f4f6!important}
  [data-ogsc] .em-sub{color:#cbd5e1!important}
  [data-ogsc] .em-muted{color:#b4bfcf!important}
  [data-ogsc] .em-foot{color:#9ca3af!important}
  [data-ogsc] .em-quote{color:#e2e8f0!important}
  [data-ogsc] .em-link,[data-ogsc] .em-btn2{color:#60a5fa!important}
</style>
</head>
<body style="margin:0;padding:0">
<div class="em-bg" style="background:#f1f5f9;padding:32px 16px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif">
  ${preheader ? `<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent">${escapeHtml(preheader)}</div>` : ''}
  <div class="em-card" style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e2e8f0">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse">
      <tr>
        <td bgcolor="#0b0f19" style="background-color:#0b0f19;padding:18px 28px;border-bottom:3px solid #3b82f6">
          <span style="color:#ffffff;font-weight:700;font-size:16px;letter-spacing:-0.03em"><span style="color:#3b82f6">&gt;_</span>&nbsp; <span style="color:#3b82f6">Dev</span>Stash</span>
        </td>
      </tr>
    </table>
    <div style="padding:28px">
      <h1 class="em-text" style="margin:0 0 4px;font-size:19px;color:#0f172a;font-weight:700">
        ${icon}&nbsp; ${escapeHtml(heading)}${badgeHtml}
      </h1>
      ${lead ? `<p class="em-sub" style="margin:6px 0 0;color:#475569;font-size:14px">${escapeHtml(lead)}</p>` : ''}
      ${
        bodyHtml
          ? `<div class="em-quote" style="margin:16px 0 4px;padding:14px 16px;background:#f8fafc;border-left:3px solid #3b82f6;border-radius:6px;color:#334155;font-size:14px;line-height:1.6;white-space:pre-wrap">${bodyHtml}</div>`
          : ''
      }
      ${actions?.length ? `<div style="margin-top:16px">${actions.map(renderButton).join('')}</div>` : ''}
      <table style="width:100%;border-collapse:collapse;margin-top:${bodyHtml || actions?.length ? '8' : '16'}px">
        ${rows}
      </table>
      <p class="em-foot" style="margin:20px 0 0;color:#64748b;font-size:12px;line-height:1.5">${escapeHtml(footerNote)}</p>
    </div>
  </div>
</div>
</body>
</html>`.trim()

  const text = [
    `${icon} ${heading}${badge ? ` [${badge.text}]` : ''}`,
    ...(lead ? [lead] : []),
    '',
    ...(bodyText ? [bodyText, ''] : []),
    ...(actions?.length ? [...actions.map((a) => `${a.label}: ${a.href}`), ''] : []),
    ...fields.flatMap((f) => [
      ...(f.section ? ['', `— ${f.section} —`] : []),
      `${f.label}: ${f.value}`,
    ]),
    '',
    footerNote,
  ].join('\n')

  return { html, text }
}
