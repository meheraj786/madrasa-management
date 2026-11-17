const allowedTags = new Set([
  "B",
  "BLOCKQUOTE",
  "BR",
  "DIV",
  "EM",
  "H2",
  "H3",
  "I",
  "LI",
  "OL",
  "P",
  "S",
  "STRONG",
  "U",
  "UL",
]);

const contentTags = new Set([
  "ADDRESS",
  "ARTICLE",
  "B",
  "BLOCKQUOTE",
  "BR",
  "DIV",
  "EM",
  "H1",
  "H2",
  "H3",
  "H4",
  "H5",
  "H6",
  "I",
  "LI",
  "OL",
  "P",
  "S",
  "SECTION",
  "STRONG",
  "U",
  "UL",
]);

export function sanitizeNoticeHtml(html: string) {
  const parsed = new DOMParser().parseFromString(html, "text/html");

  const cleanNode = (node: Node): Node[] => {
    if (node.nodeType === Node.TEXT_NODE) {
      return [document.createTextNode(node.textContent ?? "")];
    }
    if (!(node instanceof HTMLElement)) return [];
    if (["SCRIPT", "STYLE", "IFRAME", "OBJECT", "SVG", "MATH"].includes(node.tagName)) {
      return [];
    }

    const children = [...node.childNodes].flatMap(cleanNode);
    if (!allowedTags.has(node.tagName)) return children;

    const cleanElement = document.createElement(node.tagName.toLowerCase());
    cleanElement.append(...children);
    return [cleanElement];
  };

  const container = document.createElement("div");
  container.append(...[...parsed.body.childNodes].flatMap(cleanNode));
  return container.innerHTML;
}

export function noticeContentText(html: string) {
  if (typeof DOMParser === "undefined") {
    return html
      .replace(/<br\s*\/?>/gi, " ")
      .replace(/<\/(p|div|li|h[1-6])>/gi, " ")
      .replace(/<[^>]*>/g, " ")
      .replace(/&nbsp;/gi, " ")
      .replace(/&amp;/gi, "&")
      .replace(/&lt;/gi, "<")
      .replace(/&gt;/gi, ">")
      .replace(/&quot;/gi, '"')
      .replace(/&#39;/gi, "'")
      .replace(/\s+/g, " ")
      .trim();
  }
  const parsed = new DOMParser().parseFromString(html, "text/html");
  return parsed.body.textContent?.replace(/\s+/g, " ").trim() ?? "";
}

export function sanitizeNoticePrintHtml(html: string) {
  const parsed = new DOMParser().parseFromString(html, "text/html");

  const cleanNode = (node: Node): string => {
    if (node.nodeType === Node.TEXT_NODE) {
      return (node.textContent ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;");
    }
    if (!(node instanceof HTMLElement)) return "";
    if (["SCRIPT", "STYLE", "IFRAME", "OBJECT", "SVG", "MATH"].includes(node.tagName)) {
      return "";
    }

    const children = [...node.childNodes].map(cleanNode).join("");
    if (!contentTags.has(node.tagName)) return children;
    if (node.tagName === "BR") return "<br>";
    return `<${node.tagName.toLowerCase()}>${children}</${node.tagName.toLowerCase()}>`;
  };

  return [...parsed.body.childNodes].map(cleanNode).join("");
}
