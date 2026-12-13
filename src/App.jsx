import React, { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Phone,
  ChevronRight,
  ClipboardCheck,
  FilePlus2,
  FileText,
  Folder,
  Grid2X2,
  Highlighter,
  Layers2,
  PanelLeft,
  PenLine,
  Plus,
  ScanLine,
  Search,
  ShieldCheck,
  Sparkles,
  Upload,
  Users,
  X,
  Eye,
} from "lucide-react";
import { seeds, findings, newDoc, readFile } from "./documents";
import { Hub } from "./Hub";
import { Paper } from "./Paper";
import { Inspector } from "./Inspector";
const nav = [
  ["Agent Hub", Sparkles],
  ["My documents", Folder],
  ["Redaction", ScanLine],
  ["Approvals", ClipboardCheck],
  ["Templates", Grid2X2],
  ["Team", Users],
  ["Calls", Phone],
];
const modes = [
  ["Original", BookOpen],
  ["Markup", Highlighter],
  ["Preview", Eye],
  ["Edit", PenLine],
];
const people = [
  ["AL", "Avery Lane", "Workspace owner"],
  ["RK", "Robin Kim", "Reviewer"],
  ["JM", "Jules Moss", "Editor"],
];
const templates = [
  ["Services agreement", "Professional services", 0],
  ["Project brief", "Project planning", 1],
  ["Meeting notes", "Team operations", 2],
];

export function App() {
  const [docs, setDocs] = useState(seeds);
  const [docId, setDocId] = useState("agreement");
  const [area, setArea] = useState("Agent Hub");
  const [mode, setMode] = useState("Markup");
  const [selected, setSelected] = useState(0);
  const [search, setSearch] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [queue, setQueue] = useState("Awaiting review");
  const [hubMessages, setHubMessages] = useState([]);
  const [callNotes, setCallNotes] = useState(false);
  const [member, setMember] = useState(0);
  const dialog = useRef(null),
    file = useRef(null),
    queryInput = useRef(null);
  const doc = docs.find((x) => x.id === docId) || docs[0];
  const items = findings(doc),
    choices = doc.choices || {};
  const editor = area === "Redaction";
  const pending = docs.filter((d) => !d.approved);
  function update(patch) {
    setDocs((all) => all.map((d) => (d.id === docId ? { ...d, ...patch } : d)));
  }
  function go(label) {
    setArea(label);
    setNotice("");
    setSearch("");
  }
  function openDoc(id, nextMode = "Markup", section = "Redaction") {
    go(section);
    setDocId(id);
    setSelected(0);
    setMode(nextMode);
  }
  function add(d, nextMode) {
    setDocs((all) => [d, ...all]);
    openDoc(d.id, nextMode, "Redaction");
  }
  async function upload(e) {
    const item = e.target.files?.[0];
    e.target.value = "";
    if (!item) return;
    setBusy(true);
    try {
      const body = await readFile(item);
      if (!body.trim())
        throw Error(
          "This file has no readable text. Try a text-based PDF or a TXT file.",
        );
      if (body.length > 80000)
        throw Error("Choose a document below 80,000 characters.");
      add(
        newDoc(
          item.name.replace(/\.[^.]+$/, ""),
          body,
          /\.pdf$/i.test(item.name) ? "PDF" : "TXT",
        ),
        "Markup",
      );
      setNotice("Opened a local text copy for demo review.");
    } catch (error) {
      setNotice(error.message);
    } finally {
      setBusy(false);
    }
  }
  function decide(i, value) {
    const next = { ...choices, [i]: value };
    update({ choices: next, approved: false });
    const nextIndex = items.findIndex((_, k) => !next[k]);
    if (nextIndex >= 0) setSelected(nextIndex);
  }
  function searchOpen() {
    setSearch("");
    dialog.current.showModal();
    queryInput.current?.focus();
  }
  useEffect(() => {
    function hot(e) {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        if (!dialog.current.open) searchOpen();
      }
    }
    window.addEventListener("keydown", hot);
    return () => window.removeEventListener("keydown", hot);
  }, []);
  function docList(list) {
    return (
      <div className="docList">
        {list.map((d) => (
          <button className="docRow" key={d.id} onClick={() => openDoc(d.id)}>
            <FileText />
            <span>
              <b>{d.title || "Untitled document"}</b>
              <small>
                {d.kind} · {d.date}
              </small>
            </span>
            <span className="state">
              {d.approved ? "Approved" : findings(d).length + " findings"}
            </span>
            <ChevronRight size={15} />
          </button>
        ))}
        {!list.length && <p className="empty">No documents in this view.</p>}
      </div>
    );
  }
  return (
    <div className="shell">
      <a className="skip" href="#main">
        Skip to workspace
      </a>
      <nav className="rail" aria-label="Workspace navigation">
        <div className="brand">
          <i>H</i> Hush Suite
        </div>
        <button className="searchBtn" onClick={searchOpen}>
          <Search />
          <span>Search workspace</span>
          <kbd>⌘ K</kbd>
        </button>
        <div className="navLabel">Workspace</div>
        <div className="navLinks">
          {nav.map(([name, Icon], i) => (
            <React.Fragment key={name}>
              {i === 4 && <div className="navLabel group">Organization</div>}
              <button
                className={area === name ? "nav active" : "nav"}
                aria-current={area === name ? "page" : undefined}
                onClick={() => go(name)}
              >
                <Icon />
                {name}
                {name === "Approvals" && <em>{pending.length}</em>}
              </button>
            </React.Fragment>
          ))}
        </div>
        <div className="recents">
          <div className="navLabel">Recent documents</div>
          {docs.slice(0, 3).map((d) => (
            <button onClick={() => openDoc(d.id)} key={d.id}>
              <FileText />
              {d.title || "Untitled"}
            </button>
          ))}
        </div>
        <button className="profile" onClick={() => go("Team")}>
          <span className="avatar">AL</span>
          <span>
            <b>Avery Lane</b>
            <small>Personal workspace</small>
          </span>
        </button>
      </nav>
      <main id="main" tabIndex="-1">
        <header className="top">
          <span className="crumb">
            <PanelLeft />
            Workspace <ChevronRight />
            {area}
          </span>
          <span className="session">
            <span className="liveDot" />
            Demo workspace
          </span>
        </header>
        <section className="titleRow">
          <div>
            <div className="sectionLabel">
              {editor ? "Document workspace" : "Workspace"}
            </div>
            <h1>{editor ? doc.title || "Untitled document" : area}</h1>
          </div>
          <div className="actions">
            <button onClick={() => file.current.click()} disabled={busy}>
              <Upload />
              {busy ? "Opening…" : "Upload file"}
            </button>
            <button
              className="primary"
              onClick={() => add(newDoc("Untitled document"), "Edit")}
            >
              <Plus />
              New text
            </button>
          </div>
        </section>
        <input
          ref={file}
          type="file"
          accept=".pdf,.txt"
          hidden
          onChange={upload}
        />
        {notice && (
          <div role="status" className="notice">
            {notice}
            <button aria-label="Dismiss notice" onClick={() => setNotice("")}>
              <X />
            </button>
          </div>
        )}
        {area === "Agent Hub" ? (
          <Hub
            docs={docs}
            openDoc={openDoc}
            go={go}
            startDraft={() => add(newDoc("Untitled document"), "Edit")}
            upload={() => file.current.click()}
            messages={hubMessages}
            setMessages={setHubMessages}
          />
        ) : editor ? (
          <div className="editor">
            <div className="docColumn">
              <div className="toolbar">
                <div className="modes">
                  {modes.map(([m, Icon]) => (
                    <button
                      key={m}
                      aria-pressed={mode === m}
                      className={mode === m ? "on" : ""}
                      onClick={() => setMode(m)}
                    >
                      <Icon />
                      {m}
                    </button>
                  ))}
                </div>
                <span className="fileType">{doc.kind}</span>
              </div>
              <div className="canvas">
                <Paper
                  doc={doc}
                  mode={mode}
                  items={items}
                  choices={choices}
                  selected={selected}
                  select={setSelected}
                  update={(p) => update({ ...p, choices: {}, approved: false })}
                />
              </div>
              <footer className="status">
                <span>
                  <FileText />
                  {doc.kind === "PDF" ? "Text view" : "Document"} ·{" "}
                  {doc.body.trim().split(/\s+/).filter(Boolean).length} words
                </span>
                <span>
                  <ShieldCheck />
                  {doc.approved ? "Approved" : "In review"}
                </span>
              </footer>
            </div>
            <Inspector
              key={doc.id}
              doc={doc}
              items={items}
              selected={selected}
              select={setSelected}
              choices={choices}
              decide={decide}
              mode={mode}
              setMode={setMode}
              go={go}
              approved={doc.approved}
              approve={() => {
                update({ approved: true });
                setMode("Preview");
                setNotice("Document approved in this demo session.");
              }}
            />
          </div>
        ) : (
          <section className="library">
            {area === "My documents" && (
              <>
                <div className="listHeader">
                  <h2>All documents</h2>
                  <input
                    aria-label="Filter documents"
                    placeholder="Filter documents…"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
                {docList(
                  docs.filter((d) =>
                    d.title.toLowerCase().includes(search.toLowerCase()),
                  ),
                )}
              </>
            )}
            {area === "Approvals" && (
              <>
                <div className="listHeader">
                  <div className="filters">
                    {["Awaiting review", "Approved"].map((v) => (
                      <button
                        key={v}
                        className={v === queue ? "on" : ""}
                        onClick={() => setQueue(v)}
                      >
                        {v} ·{" "}
                        {v === "Approved"
                          ? docs.length - pending.length
                          : pending.length}
                      </button>
                    ))}
                  </div>
                </div>
                {docList(
                  queue === "Approved"
                    ? docs.filter((d) => d.approved)
                    : pending,
                )}
              </>
            )}
            {area === "Templates" && (
              <>
                <h2>Document templates</h2>
                <div className="templateGrid">
                  {templates.map(([title, category, i]) => (
                    <div className="template" key={title}>
                      <div className="miniPaper">
                        <small>FIELDWORK STUDIO</small>
                        <h3>{title}</h3>
                        <p>
                          {seeds[i].body.split("\n").find((s) => s.length > 40)}
                        </p>
                      </div>
                      <small>{category}</small>
                      <h3>{title}</h3>
                      <button
                        onClick={() =>
                          add(
                            {
                              ...seeds[i],
                              id: crypto.randomUUID(),
                              title: title + " draft",
                              date: "This session",
                            },
                            "Edit",
                          )
                        }
                      >
                        <FilePlus2 />
                        Use template
                      </button>
                    </div>
                  ))}
                </div>
              </>
            )}
            {area === "Calls" && (
              <>
                <h2>Upcoming calls</h2>
                <div className="docList">
                  <button
                    className="docRow"
                    onClick={() => setCallNotes(!callNotes)}
                    aria-expanded={callNotes}
                  >
                    <Phone />
                    <span>
                      <b>Design review</b>
                      <small>December 14 · 10:00 AM · Demo meeting</small>
                    </span>
                    <ChevronRight />
                  </button>
                </div>
                {callNotes && (
                  <div className="memberDetail">
                    <strong>Design review agenda</strong>
                    <p>
                      Review the prototype, discuss outstanding findings, and
                      agree on next steps.
                    </p>
                    <button onClick={() => openDoc("notes")}>
                      Open meeting notes <ArrowRight />
                    </button>
                  </div>
                )}
              </>
            )}
            {area === "Team" && (
              <>
                <h2>Workspace members</h2>
                <div className="docList">
                  {people.map(([initial, name, role], i) => (
                    <button
                      key={name}
                      className="docRow"
                      onClick={() => setMember(i)}
                      aria-pressed={i === member}
                    >
                      <span className="avatar">{initial}</span>
                      <span>
                        <b>{name}</b>
                        <small>{role}</small>
                      </span>
                      <ChevronRight />
                    </button>
                  ))}
                </div>
                <div className="memberDetail">
                  <strong>{people[member][1]}</strong>
                  <p>
                    {
                      [
                        "Manages the workspace, templates, and review permissions.",
                        "Reviews findings and approves documents.",
                        "Prepares documents and drafts from templates.",
                      ][member]
                    }
                  </p>
                </div>
              </>
            )}
          </section>
        )}
      </main>
      <dialog ref={dialog}>
        <div className="dialogTitle">
          <h2>Search workspace</h2>
          <button
            aria-label="Close search"
            onClick={() => dialog.current.close()}
          >
            <X />
          </button>
        </div>
        <input
          ref={queryInput}
          placeholder="Find documents or pages…"
          aria-label="Search query"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        {[...nav.map((n) => ({ title: n[0] })), ...docs]
          .filter((x) => x.title.toLowerCase().includes(search.toLowerCase()))
          .map((x) => (
            <button
              className="result"
              key={x.id || x.title}
              onClick={() => {
                dialog.current.close();
                x.id ? openDoc(x.id) : go(x.title);
              }}
            >
              {x.id ? <FileText /> : <Layers2 />}
              {x.title}
              <ArrowRight />
            </button>
          ))}
        {![...nav.map((n) => n[0]), ...docs.map((d) => d.title)].some((s) =>
          s.toLowerCase().includes(search.toLowerCase()),
        ) && <p>No matches.</p>}
      </dialog>
    </div>
  );
}
