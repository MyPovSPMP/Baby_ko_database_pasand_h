"use client";

import { InlineMath, BlockMath } from "react-katex";
import "katex/dist/katex.min.css";

// Splits on $$...$$ (block) and $...$ (inline) math delimiters.
function splitMath(text: string): { type: "text" | "inline" | "block"; value: string }[] {
  const parts: { type: "text" | "inline" | "block"; value: string }[] = [];
  const regex = /\$\$([^$]+)\$\$|\$([^$]+)\$/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push({ type: "text", value: text.slice(lastIndex, match.index) });
    }
    if (match[1] !== undefined) {
      parts.push({ type: "block", value: match[1] });
    } else {
      parts.push({ type: "inline", value: match[2] });
    }
    lastIndex = regex.lastIndex;
  }
  if (lastIndex < text.length) {
    parts.push({ type: "text", value: text.slice(lastIndex) });
  }
  return parts;
}

export default function LatexText({ text }: { text: string }) {
  if (!text) return null;
  const parts = splitMath(text);

  return (
    <>
      {parts.map((part, i) => {
        if (part.type === "block") {
          return (
            <BlockMath key={i} errorColor="var(--sl-error)">
              {part.value}
            </BlockMath>
          );
        }
        if (part.type === "inline") {
          try {
            return (
              <InlineMath key={i} errorColor="var(--sl-error)">
                {part.value}
              </InlineMath>
            );
          } catch {
            return <span key={i}>{part.value}</span>;
          }
        }
        return (
          <span key={i} className="whitespace-pre-wrap">
            {part.value}
          </span>
        );
      })}
    </>
  );
}
