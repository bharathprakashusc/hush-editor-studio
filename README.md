# Hush Suite document workspace

[Open the static prototype](https://bharathprakashusc.github.io/hush-editor-studio/)

Start in **Agent Hub**. Ask for a queue summary or open **Services agreement**. Mark a person for redaction, keep the email, and redact the phone number. Switch between Original, Markup, and Preview to compare the document. Approve it and look for it in the Approved queue.

**New text** opens a draft. **Upload file** imports a local TXT file or the text layer of a PDF. **Templates** starts an editable draft. **Team** shows roles. **Calls** opens an example agenda and its notes.

The assistant uses a small local command vocabulary. Demo findings cover email addresses, US-format phone numbers, and names supplied with the fictional examples. Preview masks selected values in a browser text view. Original files stay intact. Refresh resets the session. Use fictional data to discuss the design.

## Design and workflow

[Design decisions, reference products, research questions, and tool choices](DESIGN.md)

```mermaid
flowchart LR
    Hub[Agent Hub] -->|Open next| Editor[Document editor]
    Hub -->|Type or upload| Editor
    Library[My documents] --> Editor
    Templates -->|Start draft| Editor
    Editor -->|Inspect| Decisions[Redact or keep]
    Decisions --> Preview
    Preview -->|Revise| Decisions
    Decisions -->|All findings reviewed| Approval
    Approval --> Queue[Approved queue]
    Hub --> Team
    Hub --> Calls
    Calls -->|Meeting notes| Editor
```

## Local preview

Use Node 22 or later. Run `npm ci` and `npm run dev`. Run `npm run build` to generate the static site in `dist/client`. The Pages workflow publishes that directory on pushes to main.
