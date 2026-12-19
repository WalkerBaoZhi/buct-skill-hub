import { Marked } from 'marked';
import sanitizeHtml from 'sanitize-html';

const markdown = new Marked({ renderer: { html: () => '' } });

export function renderMarkdown(source: string): string {
  return sanitizeHtml(markdown.parse(source, { async: false }), {
    allowedTags: ['p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'strong', 'em', 'del', 'ul', 'ol', 'li', 'blockquote', 'a', 'pre', 'code', 'br', 'hr', 'table', 'thead', 'tbody', 'tr', 'th', 'td'],
    allowedAttributes: { a: ['href', 'rel'], ol: ['start'] },
    allowedSchemes: ['https'],
    allowProtocolRelative: false,
    transformTags: {
      a: (tagName, attrs) => {
        const href = attrs.href ?? '';
        if (/^https:\/\//iu.test(href)) return { tagName, attribs: { href, rel: 'noopener noreferrer' } };
        if (/^references\/[a-z0-9._/-]+\.(md|txt)$/u.test(href) && !href.includes('..')) return { tagName, attribs: { href: `#reference-${href.slice(11)}` } };
        return { tagName, attribs: {} };
      },
    },
  });
}
