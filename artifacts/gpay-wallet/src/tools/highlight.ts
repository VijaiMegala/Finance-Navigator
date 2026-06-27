const HIGHLIGHT_CLASS = "webmcp-highlight";

export function highlight(selector: string): { found: boolean; text: string } {
  clearAll();

  const el = document.querySelector<HTMLElement>(selector);
  if (!el) {
    return { found: false, text: `Element not found: ${selector}` };
  }

  el.classList.add(HIGHLIGHT_CLASS);
  el.scrollIntoView({ behavior: "smooth", block: "center" });

  return { found: true, text: "" };
}

export function clearAll() {
  document.querySelectorAll(`.${HIGHLIGHT_CLASS}`).forEach((el) => {
    el.classList.remove(HIGHLIGHT_CLASS);
  });
}

export function result(text: string) {
  return {
    content: [{ type: "text" as const, text }],
  };
}
