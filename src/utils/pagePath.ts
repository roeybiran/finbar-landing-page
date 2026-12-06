// The public path of a page. Pages are built as .html files (build.format
// "file") and served without the extension, so /help is help.html.
export function pagePath(url: URL) {
  return url.pathname.replace(/\/index\.html$/, "/").replace(/\.html$/, "");
}
