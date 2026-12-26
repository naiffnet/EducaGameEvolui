import { createElement, useMemo, type ReactNode } from 'react';

const ALLOWED = new Set([
  'p', 'br', 'hr', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'strong', 'b', 'em', 'i', 'u', 's', 'sub', 'sup', 'small', 'mark',
  'ul', 'ol', 'li', 'blockquote', 'pre', 'code', 'kbd', 'a', 'img', 'figure', 'figcaption', 'div', 'span',
  'table', 'caption', 'thead', 'tbody', 'tfoot', 'tr', 'th', 'td',
]);
/** Somem com tudo o que têm dentro; as outras marcas fora da lista perdem só a marca, e o texto fica */
const DROPPED = new Set(['script', 'style', 'iframe', 'object', 'embed', 'template', 'noscript', 'svg', 'math', 'form', 'title']);
const VOID = new Set(['br', 'hr', 'img']);
/** Aqui o React não aceita espaços soltos entre as marcas */
const NO_TEXT = new Set(['table', 'thead', 'tbody', 'tfoot', 'tr']);

const safeUrl = (url: string | null, protocols: string[]) => {
  if (!url) return undefined;
  try {
    return protocols.includes(new URL(url, location.href).protocol) ? url : undefined;
  } catch {
    return undefined;
  }
};

function safeProps(el: Element, tag: string): Record<string, unknown> {
  if (tag === 'a') return { href: safeUrl(el.getAttribute('href'), ['http:', 'https:', 'mailto:']), target: '_blank', rel: 'noopener noreferrer' };
  if (tag === 'img') return { src: safeUrl(el.getAttribute('src'), ['http:', 'https:']), alt: el.getAttribute('alt') ?? '', style: { maxWidth: '100%' } };
  if (tag === 'td' || tag === 'th') return { colSpan: Number(el.getAttribute('colspan')) || undefined, rowSpan: Number(el.getAttribute('rowspan')) || undefined };
  return {};
}

function toReact(parent: Element): ReactNode[] {
  const parentTag = parent.tagName.toLowerCase();
  return [...parent.childNodes].map((node, key) => {
    if (node.nodeType === Node.TEXT_NODE) return NO_TEXT.has(parentTag) && !node.textContent?.trim() ? null : node.textContent;
    if (!(node instanceof Element)) return null;
    const tag = node.tagName.toLowerCase();
    if (DROPPED.has(tag)) return null;
    if (!ALLOWED.has(tag)) return toReact(node);
    return createElement(tag, { key, ...safeProps(node, tag) }, ...(VOID.has(tag) ? [] : toReact(node)));
  });
}

/** Texto formatado escrito pela equipe: só marcas de texto conhecidas, sem scripts, eventos nem estilos. */
export function RichText({ html, className }: { html: string; className?: string }) {
  // O documento do DOMParser é inerte: nada nele executa ou é baixado
  const content = useMemo(() => toReact(new DOMParser().parseFromString(html, 'text/html').body), [html]);
  return <div className={className}>{content}</div>;
}
