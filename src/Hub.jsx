import React, { useState } from "react";
import {
  ArrowRight,
  ArrowUp,
  Asterisk,
  ClipboardCheck,
  FileText,
  MessageSquare,
  ScanLine,
  Sparkles,
} from "lucide-react";
import { findings } from "./documents";

export function Hub({
  docs,
  openDoc,
  go,
  startDraft,
  upload,
  messages,
  setMessages,
}) {
  const [prompt, setPrompt] = useState("");
  const pending = docs.filter((d) => !d.approved);
  const current = pending[0] || docs[0];
  function run(raw) {
    const value = raw.trim();
    if (!value) return;
    const query = value.toLowerCase();
    const match = docs.find(
      (d) => d.title && query.includes(d.title.toLowerCase()),
    );
    let reply;
    if (match) {
      reply = "Opening " + match.title + ".";
      openDoc(match.id);
    } else if (/summar|brief|status|finding|how many/.test(query))
      reply =
        pending.length +
        " documents await review. " +
        pending
          .map(
            (d) =>
              (d.title || "Untitled document") +
              " has " +
              findings(d).length +
              " findings",
          )
          .join(". ") +
        (pending.length ? "." : "");
    else if (/next|review a document/.test(query)) {
      reply = "Opening " + current.title + ".";
      openDoc(current.id);
    } else if (/new text|new draft|write|paste/.test(query)) {
      reply = "Opened a new draft.";
      startDraft();
    } else if (/upload/.test(query)) {
      reply = "Choose a PDF or text file.";
      upload();
    } else {
      const dest = [
        [/approv/, "Approvals"],
        [/team/, "Team"],
        [/template/, "Templates"],
        [/document|library/, "My documents"],
        [/call|meeting/, "Calls"],
      ].find(([re]) => re.test(query));
      if (dest) {
        reply = "Opened " + dest[1] + ".";
        go(dest[1]);
      } else
        reply =
          "I can summarize the queue, open a document by title, start a draft, or take you to approvals, calls, team, or templates.";
    }
    setMessages((m) => [...m, { value, reply }]);
    setPrompt("");
  }
  return (
    <div className="hubLayout">
      <section className="hubCanvas">
        <article className="hubPage">
          <header className="letter">
            <span>
              <Sparkles size={18} />
              Agent Hush
            </span>
            <small>WORKSPACE NOTES</small>
          </header>
          <h2>Workspace brief</h2>
          <p className="hubLead">
            {pending.length ? (
              <>
                You have <strong>{pending.length} documents</strong> waiting for
                review.
              </>
            ) : (
              "Your review queue is clear."
            )}
          </p>
          <form
            className="hubComposer"
            onSubmit={(e) => {
              e.preventDefault();
              run(prompt);
            }}
          >
            <textarea
              aria-label="Workspace command"
              placeholder="Ask Agent Hush about your workspace…"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  run(prompt);
                }
              }}
            />
            <div>
              <span>
                <MessageSquare size={13} /> Workspace chat
              </span>
              <button
                className="primary"
                aria-label="Send workspace message"
                disabled={!prompt.trim()}
              >
                <ArrowUp size={16} />
              </button>
            </div>
          </form>
          <div className="hubCommands">
            <button onClick={() => run("Summarize queue")}>
              <Sparkles />
              Summarize queue
            </button>
            <button onClick={() => go("Approvals")}>
              <ClipboardCheck />
              Open approvals
            </button>
          </div>
          {messages.length > 0 && (
            <div className="hubThread" aria-live="polite">
              {messages.map((m, i) => (
                <div className="exchange" key={i}>
                  <strong>You</strong>
                  <p>{m.value}</p>
                  <strong>Agent Hush</strong>
                  <p>{m.reply}</p>
                </div>
              ))}
            </div>
          )}
          <div className="listHeader">
            <h3>Ready for review</h3>
            <span className="num">{pending.length} documents</span>
          </div>
          {pending.map((d) => (
            <button key={d.id} className="hubDoc" onClick={() => openDoc(d.id)}>
              <span className="fileIcon">
                <FileText />
              </span>
              <span>
                <b>{d.title || "Untitled document"}</b>
                <small>
                  {d.kind} · {d.date}
                </small>
              </span>
              <span className="hubCount">{findings(d).length} findings</span>
              <ArrowRight />
            </button>
          ))}
          {!pending.length && (
            <p className="muted">
              Approved documents are available in My documents.
            </p>
          )}
        </article>
      </section>
      <aside className="hubSide">
        <div className="sectionLabel">Document preview</div>
        <div className="previewFrame">
          <article className="previewPage">
            <div className="previewBrand">
              <Asterisk size={16} />
              {current.brand}
            </div>
            <small>{current.subtitle}</small>
            <h3>{current.title}</h3>
            <i>{current.date}</i>
            <p>{current.body.substring(0, 240)}</p>
          </article>
        </div>
        <h3>{current.title}</h3>
        <p className="muted">
          {current.kind} · {findings(current).length} findings
        </p>
        <button className="primary" onClick={() => openDoc(current.id)}>
          <ScanLine />
          Open document
        </button>
        <div className="sideNote">
          <FileText size={15} />{" "}
          <span>
            Demo files and conversations stay in this tab until you refresh.
          </span>
        </div>
      </aside>
    </div>
  );
}
