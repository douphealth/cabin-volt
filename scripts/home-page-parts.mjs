// Steps of scripts/build-home.mjs that need no image or CSS tools. They keep other people's servers
// from holding back the homepage: the icons become part of the page, the fonts load beside it.

const ICONS_NOTICE = "<!-- Icons: Lucide 0.460.0, ISC licence, full text at /licenses/lucide.txt -->";

/** Puts the shape of every <i data-lucide="name"> into the page, with the attributes Lucide itself writes. */
export function inlineIcons(html, shapes) {
  return html.replace(/<i\b([^>]*)>\s*<\/i>/g, (all, attrs) => {
    const name = attrs.match(/\bdata-lucide="([^"]+)"/)?.[1];
    if (!name) return all;
    if (!shapes[name]) throw new Error(`design/icons.json has no shape for the icon "${name}"`);
    const cls = attrs.match(/\bclass="([^"]*)"/)?.[1] ?? "";
    const rest = attrs.replace(/\s*\b(?:data-lucide|class)="[^"]*"/g, "").trim();
    return `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${rest ? ` ${rest}` : ""} class="${`lucide lucide-${name} ${cls}`.trim()}">${shapes[name]}</svg>`;
  });
}

/** Drops the icon script of the design file: the shapes are already in the page. */
export function dropIconScript(html) {
  return html
    .replace(/[ \t]*<script\s+src="https:\/\/unpkg\.com\/lucide[^"]*"[^>]*><\/script>/, `  ${ICONS_NOTICE}`)
    .replace(/\n\s*if \(window\.lucide\) \{\s*window\.lucide\.createIcons\(\);\s*\}/, "");
}

/** Google Fonts loads without blocking. Until it arrives, or if it never does, the text shows in a system font. */
export function fontsBesideThePage(html) {
  return html.replace(/<link href="(https:\/\/fonts\.googleapis\.com\/css2[^"]*)" rel="stylesheet">/, (link, url) =>
    `<link href="${url}" rel="stylesheet" media="print" onload="this.onload=null;this.media='all'">\n  <noscript>${link}</noscript>`);
}

export const finishPage = (html, shapes) => fontsBesideThePage(dropIconScript(inlineIcons(html, shapes)));
