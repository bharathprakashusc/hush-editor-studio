import React from "react";
import { Asterisk } from "lucide-react";

export function Paper({ doc, items, mode, choices, selected, select, update }) {
  function lineText(line, offset) {
    if (mode === "Original") return line;
    const parts = [];
    let cursor = 0;
    items.forEach((f, i) => {
      const start = f.start - offset;
      if (start < 0 || start >= line.length) return;
      parts.push(line.slice(cursor, start));
      if (mode === "Preview")
        parts.push(
          choices[i] === "Redact" ? (
            <span key={i} className="mask" aria-label="Redacted">
              ██████
            </span>
          ) : (
            f.value
          ),
        );
      else
        parts.push(
          <button
            key={i}
            aria-label={"Inspect " + f.value}
            className={"mark " + f.type + (i === selected ? " selected" : "")}
            onClick={() => select(i)}
          >
            {f.value}
          </button>,
        );
      cursor = start + f.value.length;
    });
    return [...parts, line.slice(cursor)];
  }
  let offset = 0;
  return (
    <article className="paper" aria-label="Document page">
      <header className="letter">
        <span>
          <Asterisk size={25} strokeWidth={2.5} />
          {doc.brand}
        </span>
        <small>{doc.ref}</small>
      </header>
      <div className="paperMeta">{doc.subtitle}</div>
      {mode === "Edit" ? (
        <>
          <input
            className="titleEdit"
            aria-label="Document title"
            value={doc.title}
            onChange={(e) => update({ title: e.target.value })}
          />
          <textarea
            className="bodyEdit"
            autoFocus
            aria-label="Document text"
            placeholder="Type or paste text here…"
            value={doc.body}
            onChange={(e) => update({ body: e.target.value })}
          />
        </>
      ) : (
        <>
          <h1>{doc.title || "Untitled document"}</h1>
          <div className="dateline">{doc.date}</div>
          {doc.body.split("\n").map((line, k) => {
            const text = lineText(line, offset);
            offset += line.length + 1;
            if (!line) return null;
            return /^\d+\. /.test(line) ? (
              <h3 key={k}>{text}</h3>
            ) : (
              <p key={k}>{text}</p>
            );
          })}
        </>
      )}
      <footer className="paperFoot">
        <span>{doc.brand}</span>
        <span>{doc.ref}</span>
      </footer>
    </article>
  );
}
