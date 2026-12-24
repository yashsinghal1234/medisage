import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

/**
 * Clean ChatGPT / Claude style Markdown renderer for AI responses.
 * Supports headings, bold/italic, lists, tables, blockquotes, inline code, and code blocks.
 */
export const MarkdownMessage = ({ content = '', compact = false }) => {
  const fontSize = compact ? '13px' : '14px';
  const headingScale = compact ? [16, 14.5, 13.5] : [18, 16, 14.5];

  return (
    <div
      className="ms-markdown"
      style={{
        fontSize,
        lineHeight: 1.58,
        color: '#1f2328',
        wordBreak: 'break-word',
      }}
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children }) => (
            <h1 style={{ fontSize: `${headingScale[0]}px`, fontWeight: 800, color: '#111111', margin: '12px 0 6px', lineHeight: 1.25, letterSpacing: '-0.02em' }}>
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2 style={{ fontSize: `${headingScale[1]}px`, fontWeight: 700, color: '#111111', margin: '11px 0 5px', lineHeight: 1.3, letterSpacing: '-0.015em' }}>
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 style={{ fontSize: `${headingScale[2]}px`, fontWeight: 700, color: '#171717', margin: '9px 0 4px', lineHeight: 1.3 }}>
              {children}
            </h3>
          ),
          p: ({ children }) => (
            <p style={{ margin: '0 0 8px' }}>{children}</p>
          ),
          ul: ({ children }) => (
            <ul style={{ margin: '4px 0 10px', paddingLeft: '19px', listStyleType: 'disc' }}>{children}</ul>
          ),
          ol: ({ children }) => (
            <ol style={{ margin: '4px 0 10px', paddingLeft: '20px', listStyleType: 'decimal' }}>{children}</ol>
          ),
          li: ({ children }) => (
            <li style={{ marginBottom: '4px', paddingLeft: '2px' }}>{children}</li>
          ),
          strong: ({ children }) => (
            <strong style={{ fontWeight: 700, color: '#111111' }}>{children}</strong>
          ),
          em: ({ children }) => (
            <em style={{ fontStyle: 'italic', color: '#374151' }}>{children}</em>
          ),
          blockquote: ({ children }) => (
            <blockquote
              style={{
                borderLeft: '3px solid #7c3aed',
                backgroundColor: 'rgba(124, 58, 237, 0.05)',
                margin: '8px 0',
                padding: '6px 12px',
                borderRadius: '0 8px 8px 0',
                color: '#3f3f46',
              }}
            >
              {children}
            </blockquote>
          ),
          hr: () => (
            <hr style={{ border: 'none', borderTop: '1px solid #e5e7eb', margin: '10px 0' }} />
          ),
          code: ({ inline, className, children, ...props }) => {
            if (inline) {
              return (
                <code
                  style={{
                    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
                    fontSize: '0.9em',
                    backgroundColor: 'rgba(0, 0, 0, 0.06)',
                    borderRadius: '5px',
                    padding: '1px 5px',
                    color: '#111827',
                  }}
                  {...props}
                >
                  {children}
                </code>
              );
            }
            return (
              <pre
                style={{
                  backgroundColor: '#111827',
                  color: '#f3f4f6',
                  borderRadius: '10px',
                  padding: '10px 12px',
                  margin: '8px 0',
                  overflowX: 'auto',
                  fontSize: '12px',
                  lineHeight: 1.5,
                }}
              >
                <code className={className} {...props}>
                  {children}
                </code>
              </pre>
            );
          },
          table: ({ children }) => (
            <div style={{ overflowX: 'auto', margin: '8px 0', borderRadius: '10px', border: '1px solid #e5e7eb' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px', backgroundColor: '#ffffff' }}>
                {children}
              </table>
            </div>
          ),
          thead: ({ children }) => (
            <thead style={{ backgroundColor: '#f4f4f5', color: '#111827' }}>{children}</thead>
          ),
          th: ({ children }) => (
            <th style={{ textAlign: 'left', padding: '7px 10px', fontWeight: 700, borderBottom: '1px solid #e5e7eb' }}>
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td style={{ padding: '7px 10px', borderBottom: '1px solid #f0f0f2', verticalAlign: 'top' }}>
              {children}
            </td>
          ),
          a: ({ href, children }) => (
            <a href={href} target="_blank" rel="noreferrer" style={{ color: '#2563eb', textDecoration: 'underline' }}>
              {children}
            </a>
          ),
        }}
      >
        {String(content || '')}
      </ReactMarkdown>
    </div>
  );
};
