import React, { useMemo } from 'react';
import katex from 'katex';

interface MathTextProps {
  text: string;
  className?: string;
}

/**
 * Safely renders mixed plain text and LaTeX math ($...$ inline, $$...$$ block)
 * using KaTeX without throwing errors on malformed expressions.
 */
export const MathText: React.FC<MathTextProps> = ({ text, className = '' }) => {
  const html = useMemo(() => {
    if (!text) return '';

    const escapeHtml = (str: string) =>
      str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/\n/g, '<br/>');

    // Tokenize $$...$$ (display) and $...$ (inline)
    const regex = /(\$\$[\s\S]+?\$\$|\$(?:\\.|[^$\\])+\$)/g;
    let lastIndex = 0;
    let result = '';
    let match: RegExpExecArray | null;

    while ((match = regex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        result += escapeHtml(text.slice(lastIndex, match.index));
      }

      const token = match[0];
      const isDisplay = token.startsWith('$$');
      const mathExpr = isDisplay ? token.slice(2, -2).trim() : token.slice(1, -1).trim();

      try {
        result += katex.renderToString(mathExpr, {
          displayMode: isDisplay,
          throwOnError: false,
          strict: false,
        });
      } catch {
        result += escapeHtml(token);
      }

      lastIndex = regex.lastIndex;
    }

    if (lastIndex < text.length) {
      result += escapeHtml(text.slice(lastIndex));
    }

    return result;
  }, [text]);

  return <span className={className} dangerouslySetInnerHTML={{ __html: html }} />;
};
