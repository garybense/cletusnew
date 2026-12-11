/**
 * Universal Anti-Cutoff & Automatic Continuation Engine for Cletus MAS
 * Detects text responses or user inputs cut off mid-sentence, mid-word, or with unclosed brackets,
 * and automatically stitches continued generations together seamlessly.
 */

export function isIncompleteText(text: string): boolean {
  if (!text) return false;
  const trimmed = text.trim();
  if (trimmed.length < 10) return false;

  // 1. Unclosed code block or bracket
  const openCodeBlocks = (trimmed.match(/```/g) || []).length;
  if (openCodeBlocks % 2 !== 0) return true;

  const openBrackets = (trimmed.match(/\[/g) || []).length - (trimmed.match(/\]/g) || []).length;
  if (openBrackets > 0) return true;

  const openBraces = (trimmed.match(/\{/g) || []).length - (trimmed.match(/\}/g) || []).length;
  if (openBraces > 0) return true;

  // 2. Ends with a dangling word, incomplete word, or non-terminal punctuation
  const lastChar = trimmed.slice(-1);
  const terminalPunctuation = new Set([".", "!", "?", '"', "'", "`", "]", "}", ")"]);
  if (!terminalPunctuation.has(lastChar)) {
    // Ends with trailing comma, dash, conjunction, or incomplete word
    return true;
  }

  return false;
}

export function stitchContinuedText(firstPart: string, secondPart: string): string {
  if (!firstPart) return secondPart || "";
  if (!secondPart) return firstPart;

  const cleanFirst = firstPart.trimEnd();
  const cleanSecond = secondPart.trimStart();

  // If second part overlaps with trailing word of first part, dedupe overlap
  const wordsFirst = cleanFirst.split(/\s+/);
  const lastWord = wordsFirst[wordsFirst.length - 1] || "";

  if (lastWord.length > 2 && cleanSecond.toLowerCase().startsWith(lastWord.toLowerCase())) {
    return cleanFirst + cleanSecond.slice(lastWord.length);
  }

  // If first part ends without whitespace or trailing punctuation, join directly
  const endsWithAlphaNum = /[a-zA-Z0-9]$/.test(cleanFirst);
  const startsWithAlphaNum = /^[a-zA-Z0-9]/.test(cleanSecond);

  if (endsWithAlphaNum && startsWithAlphaNum) {
    return cleanFirst + cleanSecond;
  }

  return `${cleanFirst} ${cleanSecond}`;
}
