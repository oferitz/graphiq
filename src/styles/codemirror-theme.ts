import { HighlightStyle, syntaxHighlighting } from "@codemirror/language";
import { tags } from "@lezer/highlight";

/**
 * GraphiQ syntax highlighting theme for CodeMirror 6.
 * Uses CSS variables so consumers can customize colors.
 */
export const graphiqHighlightStyle = HighlightStyle.define([
  // Keywords: query, mutation, subscription, fragment, on
  { tag: tags.keyword, color: "var(--gq-syn-keyword)" },
  { tag: tags.definitionKeyword, color: "var(--gq-syn-keyword)", fontWeight: "500" },

  // Field names
  { tag: tags.propertyName, color: "var(--gq-syn-field)" },

  // Types / atoms
  { tag: tags.atom, color: "var(--gq-syn-type)" },
  { tag: [tags.special(tags.name)], color: "var(--gq-syn-type)" },

  // Strings
  { tag: tags.string, color: "var(--gq-syn-string)" },

  // Numbers
  { tag: [tags.integer, tags.float], color: "var(--gq-syn-number)" },

  // Booleans / null
  { tag: tags.bool, color: "var(--gq-syn-number)" },
  { tag: tags.null, color: "var(--gq-text-tertiary)" },

  // Comments
  { tag: tags.lineComment, color: "var(--gq-syn-comment)", fontStyle: "italic" },

  // Variables ($name)
  { tag: tags.variableName, color: "var(--gq-syn-variable)" },

  // Directives (@skip, @include)
  { tag: tags.modifier, color: "var(--gq-syn-directive)" },

  // Arguments
  { tag: tags.attributeName, color: "var(--gq-syn-variable)" },

  // Punctuation
  { tag: [tags.paren, tags.brace, tags.separator, tags.punctuation], color: "var(--gq-syn-punctuation)" },
]);

export const graphiqSyntaxHighlighting = syntaxHighlighting(graphiqHighlightStyle);
