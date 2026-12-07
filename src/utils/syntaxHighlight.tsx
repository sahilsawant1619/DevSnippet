import React from 'react';
import {ItemType} from '../types/vault';

type TokenKind =
  | 'plain'
  | 'keyword'
  | 'string'
  | 'comment'
  | 'number'
  | 'function'
  | 'variable'
  | 'operator';

interface Token {
  kind: TokenKind;
  value: string;
}

const TOKEN_CLASSES: Record<TokenKind, string> = {
  plain: 'text-[#E6EDF3]',
  keyword: 'text-[#D2A8FF]',
  string: 'text-[#E3B341]',
  comment: 'text-[#6E7681]',
  number: 'text-[#79C0FF]',
  function: 'text-[#79C0FF]',
  variable: 'text-[#FFA657]',
  operator: 'text-[#9CA3AF]',
};

const JS_KEYWORDS = new Set([
  'import',
  'from',
  'export',
  'default',
  'function',
  'return',
  'const',
  'let',
  'var',
  'if',
  'else',
  'for',
  'while',
  'switch',
  'case',
  'break',
  'continue',
  'async',
  'await',
  'try',
  'catch',
  'finally',
  'throw',
  'new',
  'typeof',
  'instanceof',
  'type',
  'interface',
  'extends',
  'implements',
  'as',
  'in',
  'of',
  'true',
  'false',
  'null',
  'undefined',
  'void',
]);

const PYTHON_KEYWORDS = new Set([
  'def',
  'class',
  'import',
  'from',
  'as',
  'return',
  'if',
  'elif',
  'else',
  'for',
  'while',
  'in',
  'not',
  'and',
  'or',
  'is',
  'with',
  'try',
  'except',
  'finally',
  'raise',
  'yield',
  'lambda',
  'pass',
  'break',
  'continue',
  'async',
  'await',
  'True',
  'False',
  'None',
]);

const SQL_KEYWORDS = new Set([
  'SELECT',
  'FROM',
  'WHERE',
  'JOIN',
  'LEFT',
  'RIGHT',
  'INNER',
  'OUTER',
  'FULL',
  'CROSS',
  'ON',
  'AND',
  'OR',
  'NOT',
  'IN',
  'IS',
  'NULL',
  'AS',
  'GROUP',
  'BY',
  'HAVING',
  'ORDER',
  'ASC',
  'DESC',
  'LIMIT',
  'OFFSET',
  'WITH',
  'INSERT',
  'INTO',
  'VALUES',
  'UPDATE',
  'SET',
  'DELETE',
  'CREATE',
  'TABLE',
  'INDEX',
  'ALTER',
  'DROP',
  'DISTINCT',
  'CASE',
  'WHEN',
  'THEN',
  'ELSE',
  'END',
  'INTERVAL',
  'UNION',
  'ALL',
  'EXISTS',
  'PRIMARY',
  'KEY',
  'REFERENCES',
]);

const BASH_KEYWORDS = new Set([
  'if',
  'then',
  'else',
  'elif',
  'fi',
  'for',
  'do',
  'done',
  'while',
  'case',
  'esac',
  'function',
  'return',
  'export',
  'local',
  'readonly',
  'echo',
  'exit',
  'cd',
  'ls',
  'grep',
  'sed',
  'awk',
  'curl',
  'jq',
  'git',
  'npm',
  'npx',
  'docker',
  'set',
]);

export type DetectedLanguage = 'js' | 'python' | 'sql' | 'bash' | 'prompt';

export function detectLanguage(category: string, type: ItemType): DetectedLanguage {
  const normalized = category.trim().toLowerCase();
  if (type === 'prompt' || normalized.includes('prompt') || normalized === 'markdown' || normalized === 'text') {
    return 'prompt';
  }
  if (normalized.includes('sql') || normalized.includes('postgres')) {
    return 'sql';
  }
  if (normalized.includes('python') || normalized === 'py') {
    return 'python';
  }
  if (normalized.includes('bash') || normalized.includes('shell') || normalized === 'sh' || normalized === 'zsh') {
    return 'bash';
  }
  return 'js';
}

function tokenizeCodeLine(line: string, lang: Exclude<DetectedLanguage, 'prompt'>): Token[] {
  const tokens: Token[] = [];
  let i = 0;

  while (i < line.length) {
    // Comments
    if (
      (lang === 'js' && line[i] === '/' && line[i + 1] === '/') ||
      (lang === 'sql' && line[i] === '-' && line[i + 1] === '-') ||
      ((lang === 'python' || lang === 'bash') && line[i] === '#')
    ) {
      tokens.push({kind: 'comment', value: line.slice(i)});
      break;
    }

    if (lang === 'js' && line[i] === '/' && line[i + 1] === '*') {
      const end = line.indexOf('*/', i + 2);
      const sliceEnd = end === -1 ? line.length : end + 2;
      tokens.push({kind: 'comment', value: line.slice(i, sliceEnd)});
      i = sliceEnd;
      continue;
    }

    // Strings
    const ch = line[i];
    if (ch === '\'' || ch === '"' || (lang === 'js' && ch === '`')) {
      let j = i + 1;
      while (j < line.length) {
        if (line[j] === '\\') {
          j += 2;
          continue;
        }
        if (line[j] === ch) {
          j += 1;
          break;
        }
        j += 1;
      }
      tokens.push({kind: 'string', value: line.slice(i, j)});
      i = j;
      continue;
    }

    // Bash / template variables ($VAR or ${VAR})
    if (lang === 'bash' && ch === '$') {
      const match = line.slice(i).match(/^\$(?:\{[A-Za-z0-9_]+\}|[A-Za-z0-9_]+|\?|\$|@|\*)/);
      if (match) {
        tokens.push({kind: 'variable', value: match[0]});
        i += match[0].length;
        continue;
      }
    }

    // Bash flags (--flag or -f)
    if (lang === 'bash' && ch === '-' && (i === 0 || /\s/.test(line[i - 1]))) {
      const match = line.slice(i).match(/^--?[A-Za-z0-9_-]+/);
      if (match) {
        tokens.push({kind: 'number', value: match[0]});
        i += match[0].length;
        continue;
      }
    }

    // Numbers
    if (/[0-9]/.test(ch) && (i === 0 || !/[A-Za-z0-9_$]/.test(line[i - 1]))) {
      const match = line.slice(i).match(/^(?:0x[0-9a-fA-F]+|\d+(?:\.\d+)?)/);
      if (match) {
        tokens.push({kind: 'number', value: match[0]});
        i += match[0].length;
        continue;
      }
    }

    // Identifiers & Keywords
    if (/[A-Za-z_$]/.test(ch)) {
      const match = line.slice(i).match(/^[A-Za-z_$][A-Za-z0-9_$]*/);
      if (match) {
        const word = match[0];
        const nextChar = line[i + word.length];
        const isCall = nextChar === '(';

        let kind: TokenKind = 'plain';
        if (lang === 'sql') {
          if (SQL_KEYWORDS.has(word.toUpperCase())) {
            kind = isCall ? 'function' : 'keyword';
          } else if (isCall) {
            kind = 'function';
          }
        } else if (lang === 'python') {
          if (PYTHON_KEYWORDS.has(word)) {
            kind = 'keyword';
          } else if (isCall) {
            kind = 'function';
          }
        } else if (lang === 'bash') {
          if (BASH_KEYWORDS.has(word)) {
            kind = 'keyword';
          } else if (isCall) {
            kind = 'function';
          }
        } else {
          if (JS_KEYWORDS.has(word)) {
            kind = 'keyword';
          } else if (isCall) {
            kind = 'function';
          } else if (/^[A-Z][A-Za-z0-9]*$/.test(word)) {
            kind = 'variable';
          }
        }

        tokens.push({kind, value: word});
        i += word.length;
        continue;
      }
    }

    // Operators / punctuation
    if (/[=<>!+\-*/%&|^~?:;,.()[\]{}]/.test(ch)) {
      tokens.push({kind: 'operator', value: ch});
      i += 1;
      continue;
    }

    // Whitespace or anything else
    const spaceMatch = line.slice(i).match(/^\s+/);
    if (spaceMatch) {
      tokens.push({kind: 'plain', value: spaceMatch[0]});
      i += spaceMatch[0].length;
    } else {
      tokens.push({kind: 'plain', value: ch});
      i += 1;
    }
  }

  return tokens;
}

function tokenizePromptLine(line: string): Token[] {
  const trimmed = line.trimStart();

  // Markdown heading or numbered section header
  if (/^#{1,4}\s/.test(trimmed) || /^\d+\.\s+.*:$/.test(trimmed)) {
    return [{kind: 'keyword', value: line}];
  }

  // Code fence delimiter
  if (trimmed.startsWith('```')) {
    return [{kind: 'comment', value: line}];
  }

  // Highlight {{PLACEHOLDERS}}, `inline code`, and bullet prefixes
  const tokens: Token[] = [];
  const regex = /(\{\{[^}]+\}\}|`[^`]+`)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  const isBullet = /^\s*[-*]\s/.test(line);

  while ((match = regex.exec(line)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({
        kind: isBullet ? 'string' : 'plain',
        value: line.slice(lastIndex, match.index),
      });
    }
    const val = match[0];
    tokens.push({
      kind: val.startsWith('{{') ? 'function' : 'variable',
      value: val,
    });
    lastIndex = match.index + val.length;
  }

  if (lastIndex < line.length) {
    tokens.push({
      kind: isBullet ? 'string' : 'plain',
      value: line.slice(lastIndex),
    });
  }

  return tokens.length > 0 ? tokens : [{kind: 'plain', value: line}];
}

export function renderHighlightedLine(
  line: string,
  lang: DetectedLanguage,
): React.ReactNode {
  if (!line) {
    return '\u00A0';
  }

  const tokens =
    lang === 'prompt' ? tokenizePromptLine(line) : tokenizeCodeLine(line, lang);

  return tokens.map((token, idx) => (
    <span key={idx} className={TOKEN_CLASSES[token.kind]}>
      {token.value}
    </span>
  ));
}

interface HighlightedCodeBlockProps {
  content: string;
  category: string;
  type: ItemType;
  maxLines?: number;
}

export function HighlightedCodeBlock({
  content,
  category,
  type,
  maxLines,
}: HighlightedCodeBlockProps) {
  const lang = detectLanguage(category, type);
  const allLines = content.replace(/\r\n/g, '\n').split('\n');
  const visibleLines = maxLines ? allLines.slice(0, maxLines) : allLines;

  return (
    <div className="font-mono text-[12.5px] leading-[1.6] overflow-x-auto">
      <div className="min-w-max py-3 px-3.5">
        {visibleLines.map((line, index) => (
          <div key={index} className="flex items-start">
            <span
              aria-hidden="true"
              className="select-none w-7 shrink-0 text-right pr-3.5 text-[#4B5563] tabular-nums"
            >
              {index + 1}
            </span>
            <code className="whitespace-pre text-[#E6EDF3]">
              {renderHighlightedLine(line, lang)}
            </code>
          </div>
        ))}
      </div>
    </div>
  );
}
