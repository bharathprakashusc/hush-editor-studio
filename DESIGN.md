# December 2026 design review

## Questions and decisions

| Question | Design decision | Basis |
| --- | --- | --- |
| Where do people start? | Agent Hub opens first. A composer, a suggested command, and a review queue share the first sheet. | The product brief identifies chat as the main control surface. |
| What work deserves uninterrupted attention? | Keep the document on paper with a stable toolbar and a contextual inspector. | The reference screen has direct scan and redact actions. PR 552 has review, findings, and approval components. |
| How often do people use each surface? | Treat chat as frequent, redaction as repeated within a session, approval as a queue-driven task, and team and templates as occasional destinations. | These are design hypotheses. The project supplied no measured usage counts. |
| How many actions to start work? | One action opens a queued document, starts a draft, opens the file chooser, or switches document mode. Each finding exposes both decisions. | The design brief prioritizes visible actions. Choosing a local file involves the operating system picker. |
| How does a reviewer know what will be hidden? | Original shows the source, Markup identifies individual findings, and Preview masks the selections. The queue updates on approval. | PR 552 and the editor references distinguish review from final output. |
| Where should less frequent tasks go? | Keep templates, team, and calls in the sidebar. A meeting agenda links to its notes. | Users can reach all three without opening a menu. |
| What helps on a small screen or keyboard? | Navigation wraps. The inspector follows the paper. Native buttons, labeled text fields, visible focus, and workspace search support keyboard navigation. | Target 320 CSS pixels and verify reflow in a live browser. |
| What should persist? | Drafts, review decisions, and workspace commands belong to the current tab. A refresh restores the fictional sample set. | Team members can independently repeat the walkthrough. |
| What should the team validate? | Observe people finding their next review, completing a three-finding decision, and locating the approved copy. Record their first click, detours, and task outcome. | Tests of the implementation cannot establish actual usage frequency. |

## Source baseline

The supplied Agent Hush screenshot established the plum accent, workspace rail, direct document actions, and review queue. Chat came after the queue. The redesign raises chat to the top and gives the editor a paper surface.

The December 10 ZIP contains the Hush Suite 0.3.82 C70 staging application in a disk image. We inspected its build identification. PR 552 at revision 95274c3 supplied the document review, redaction inspector, approval, templates, teams, and meeting structures. The staging binaries and production code are outside this repository.

## Reference products

| Reference | Applied pattern |
| --- | --- |
| [Apple Pages sidebars](https://support.apple.com/en-ae/guide/pages/tan0870f78aa/mac) | Give the document its own canvas and put current controls alongside it. |
| [Google Docs document tabs](https://support.google.com/docs/answer/15499791) | Make location and navigation visible while reading a document. |
| [Word review](https://support.microsoft.com/en-us/word/training/track-changes-in-word) | Pair decisions with the affected text and advance to the next unresolved item. |
| [Notion workspaces](https://www.notion.com/help/intro-to-workspaces) | Keep page destinations available in a restrained workspace sidebar. |
| [Acrobat redaction workflow](https://helpx.adobe.com/acrobat/using/removing-sensitive-content-pdfs.html) | Make marking and viewing the result distinct steps. |

## Skill and tool selection

Ranked for this prototype's work, based on December 12 research and local trials.

1. **Information architecture and interaction design.** Product Design's audit and context workflows grounded the work in the supplied screenshot and PR. The first implementation put chat beside a document. Testing led to a dedicated workspace conversation and a separate document assistant.
2. **Code and workflow mapping.** CodeGraph parsed seven selected PR components into 208 nodes and 226 edges. We queried ReviewPage and built a second graph for the prototype. Mermaid expresses the user journey directly in the repository. [CodeGraph](https://github.com/optave/ops-codegraph-tool) · [Mermaid flowcharts](https://mermaid.js.org/syntax/flowchart.html)
3. **Editor prototyping.** React and Vite supply an interactive static build. CSS controls paper width, gutters, and mobile reflow. Lucide provides consistent action icons. PDF.js loads on demand to read embedded text from a local PDF. [Vite static deployment](https://vite.dev/guide/static-deploy.html) · [PDF.js](https://mozilla.github.io/pdf.js/)
4. **Interaction and accessibility testing.** Use the browser to operate review decisions, inspect the resulting text, and check reflow. The narrow-width reference is 320 CSS pixels. [W3C reflow guidance](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html)
5. **Static publication.** GitHub Pages serves the client build. No production credentials, model calls, or document uploads to a service are needed. [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)

The prototype centers on behavioral fidelity, readable typography, and short task paths. A dedicated drawing tool or a high-fidelity promotional illustration would add little evidence about whether a reviewer can complete the task.

## Published build checks

The team review build passed a browser walkthrough against its public GitHub Pages URL.

| Check | Observed result |
| --- | --- |
| Hub command | Queue summary reported the sample findings. Entering the agreement title opened that document. |
| Decisions and approval | Redacting the name and phone while keeping the email produced the expected text preview. The agreement then appeared in the Approved queue. |
| File import | A generated text-based PDF and a TXT fixture each opened in the deployed editor and produced the expected email finding. |
| Secondary destinations | Applying a template created an editable draft. Selecting a member showed their role. The meeting agenda opened its notes. |
| Keyboard | Workspace search accepted a query, reported zero matches, and closed on Escape. |
| Responsive layout | Hub, editor, library, templates, team, and calls fit at 320, 390, 768, 1024, and 1440 CSS pixels without page-level horizontal overflow. |
| Runtime | The walkthrough completed without uncaught page errors. |

### Agent Hub

![Agent Hub with its workspace conversation, review queue, and document preview](docs/agent-hub.png)

### Document review

![Document review with visible Redact and Keep actions for each finding](docs/document-review.png)
