import { marked } from "marked";
import { JSDOM } from "jsdom";
import createDOMPurify from "dompurify";

const window = new JSDOM("").window as unknown as Window;
const DOMPurify = createDOMPurify(window);

marked.setOptions({
  gfm: true,
  breaks: true
});

export function renderMarkdownToHtml(markdown: string): string {
  const rawHtml = marked.parse(markdown ?? "", { async: false });
  if (typeof rawHtml !== "string") {
    return "";
  }
  return DOMPurify.sanitize(rawHtml);
}
