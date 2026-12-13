import React, { useEffect, useRef, useState } from "react";
import {
  ArrowUp,
  Check,
  CircleCheck,
  CornerDownRight,
  Eye,
  MessageSquare,
  ScanLine,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { labels } from "./documents";

export function Inspector({
  doc,
  items,
  selected,
  select,
  choices,
  decide,
  mode,
  setMode,
  go,
  approve,
  approved,
}) {
  const [prompt, setPrompt] = useState("");
  const [messages, setMessages] = useState([]);
  const [tab, setTab] = useState("Review");
  const last = useRef(null);
  useEffect(() => {
    last.current?.scrollIntoView({ block: "nearest" });
  }, [messages]);
  const remaining = items.filter((_, i) => !choices[i]).length;
  function ask(value) {
    if (!value.trim()) return;
    let answer;
    if (/template/i.test(value)) {
      go("Templates");
      answer = "Opened your template library.";
    } else if (/team/i.test(value)) {
      go("Team");
      answer = "Opened the workspace directory.";
    } else if (/approvals|queue/i.test(value)) {
      go("Approvals");
      answer = "Opened the approval queue.";
    } else if (/documents|library/i.test(value)) {
      go("My documents");
      answer = "Opened your document library.";
    } else if (/preview/i.test(value)) {
      setMode("Preview");
      answer = "Preview is open. Only findings marked Redact are masked.";
    } else if (/summar|finding|review|what|scan/i.test(value)) {
      answer = items.length
        ? "I found " +
          items.length +
          " items in “" +
          doc.title +
          "”. " +
          remaining +
          " still need a decision. " +
          items
            .map((f, i) => labels[f.type] + " · " + (choices[i] || "pending"))
            .join("; ") +
          "."
        : "The demo found no matching email addresses, phone numbers, or sample names.";
    } else {
      answer =
        "Try “summarize findings”, “preview”, “documents”, “approvals”, “team”, or “templates”.";
    }
    setMessages((m) => [...m, { value, answer }]);
    setPrompt("");
    setTab("Chat");
  }
  return (
    <aside className="inspector" aria-label="Agent Hush">
      <div className="agentTitle">
        <span className="agentGlyph">
          <Sparkles size={20} />
        </span>
        <div>
          <strong>Agent Hush</strong>
          <small>Document assistant</small>
        </div>
      </div>
      <div className="inspectTabs">
        {["Review", "Chat"].map((t) => (
          <button
            key={t}
            aria-pressed={tab === t}
            className={tab === t ? "on" : ""}
            onClick={() => setTab(t)}
          >
            {t === "Review" ? <ScanLine /> : <MessageSquare />}
            {t}
          </button>
        ))}
      </div>
      <div className="inspectBody">
        {tab === "Review" ? (
          <>
            <div className="sectionLabel">Document scan</div>
            <h2>
              {items.length} {items.length === 1 ? "finding" : "findings"}
            </h2>
            <p className="muted">
              {mode === "Edit"
                ? "Findings update as you type."
                : remaining
                  ? "Review the highlighted details before approving this document."
                  : "Every finding has a decision."}
            </p>
            <div className="findings">
              {items.map((f, i) => (
                <div
                  className={"finding " + (selected === i ? "active" : "")}
                  key={f.start}
                >
                  <button
                    className="findingHead"
                    aria-pressed={selected === i}
                    onClick={() => {
                      select(i);
                      setMode("Markup");
                    }}
                  >
                    <span className={"dot " + f.type} />
                    <span>
                      <small>{labels[f.type]}</small>
                      <b>{f.value}</b>
                    </span>
                    {choices[i] ? (
                      <Check size={15} />
                    ) : (
                      <span className="num">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                    )}
                  </button>
                  <div className="decision">
                    {["Redact", "Keep"].map((v) => (
                      <button
                        className={choices[i] === v ? "chosen" : ""}
                        aria-pressed={choices[i] === v}
                        key={v}
                        onClick={() => decide(i, v)}
                      >
                        {v === "Redact" ? <ScanLine /> : <Eye />}
                        {v}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <div className="reviewProgress">
              <span>
                {items.length - remaining} of {items.length} reviewed
              </span>
              <progress
                aria-label="Review completion"
                value={items.length - remaining}
                max={items.length || 1}
              />
            </div>
            <button
              className="approvalBtn"
              disabled={approved || remaining > 0 || !doc.body.trim()}
              onClick={approve}
            >
              <ShieldCheck />
              {approved ? "Approved" : "Approve document"}
            </button>
          </>
        ) : (
          <>
            <div className="sectionLabel">Document conversation</div>
            <p className="muted">
              Ask about findings or open a workspace area. This demo uses local
              commands.
            </p>
            {messages.map((m, i) => (
              <div key={i} className="exchange">
                <strong>You</strong>
                <p>{m.value}</p>
                <strong>Agent Hush</strong>
                <p>{m.answer}</p>
              </div>
            ))}
            <div ref={last} />
          </>
        )}
      </div>
      <div className="chatDock">
        <button className="suggest" onClick={() => ask("Summarize findings")}>
          <CornerDownRight />
          Summarize findings
        </button>
        <form
          className="composer"
          onSubmit={(e) => {
            e.preventDefault();
            ask(prompt);
          }}
        >
          <input
            aria-label="Message Agent Hush"
            placeholder="Ask Agent Hush…"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
          />
          <button aria-label="Send message" disabled={!prompt.trim()}>
            <ArrowUp />
          </button>
        </form>
        <span className="local">
          <CircleCheck size={12} /> Local demo session
        </span>
      </div>
    </aside>
  );
}
