export const labels = {
  person: "Person",
  email: "Email address",
  phone: "Phone number",
};
const agreement = {
  id: "agreement",
  title: "Services agreement",
  kind: "PDF",
  ref: "FW–026",
  brand: "Fieldwork Studio",
  subtitle: "Professional services",
  date: "December 10, 2026",
  body: "This agreement is entered into on December 10, 2026, between Fieldwork Studio and Avery Morgan, acting on behalf of Northline Collective.\n\n1. Scope of services\nFieldwork Studio will provide research and design services for the Northline project. Deliverables include a discovery report, a working prototype, and a final design review.\n\n2. Project correspondence\nAll project correspondence should be directed to avery@example.com. For time-sensitive matters, the project lead can be reached at (202) 555-0142.\n\n3. Term and delivery\nWork begins upon written approval of this agreement. Both parties will review the deliverables before the close of the engagement.",
  names: ["Avery Morgan"],
};
export const seeds = [
  agreement,
  {
    id: "brief",
    title: "Project brief",
    kind: "DOC",
    brand: "Northline Collective",
    ref: "NC–014",
    subtitle: "Research & design",
    date: "December 9, 2026",
    body: "1. Objective\nDevelop a shared design language for the Northline member workspace.\n\n2. Research contact\nSend study materials to Robin Lane at robin@example.com.",
    names: ["Robin Lane"],
  },
  {
    id: "notes",
    title: "Meeting notes",
    kind: "TXT",
    brand: "Fieldwork Studio",
    ref: "FW–025",
    subtitle: "Design operations",
    date: "December 8, 2026",
    body: "1. Decisions\nThe team agreed to test a document-first review experience.\n\n2. Follow-up\nContact Jules Chen with feedback before the next review.",
    names: ["Jules Chen"],
  },
];
export function findings(doc) {
  const matches = [];
  for (const [type, pattern] of [
    ["email", /[\w.+-]+@[\w.-]+\.[a-z]{2,}/gi],
    ["phone", /(?:\(\d{3}\)|\b\d{3})[ .-]?\d{3}[ .-]\d{4}\b/g],
  ]) {
    for (const match of doc.body.matchAll(pattern))
      matches.push({ start: match.index, value: match[0], type });
  }
  for (const name of doc.names || []) {
    let start = doc.body.indexOf(name);
    while (start >= 0) {
      matches.push({ start, value: name, type: "person" });
      start = doc.body.indexOf(name, start + name.length);
    }
  }
  return matches.sort((a, b) => a.start - b.start);
}
export async function readFile(file) {
  if (file.size > 12 * 1024 * 1024)
    throw Error("Choose a file under 12 MB for this demo.");
  if (/\.txt$/i.test(file.name)) return await file.text();
  if (!/\.pdf$/i.test(file.name))
    throw Error("Choose a PDF or a plain text file.");
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = (
    await import("pdfjs-dist/build/pdf.worker.min.mjs?url")
  ).default;
  const pdf = await pdfjs.getDocument({
    data: await file.arrayBuffer(),
    isEvalSupported: false,
  }).promise;
  try {
    if (pdf.numPages > 30) throw Error("Choose a PDF of 30 pages or fewer.");
    const pages = [];
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      pages.push(
        content.items.map((x) => x.str + (x.hasEOL ? "\n" : " ")).join(""),
      );
    }
    return pages.join("\n\n").trim();
  } finally {
    await pdf.destroy();
  }
}
export function newDoc(title, body = "", kind = "TXT") {
  return {
    id: crypto.randomUUID(),
    title,
    body,
    kind,
    brand: "Workspace document",
    ref: "DRAFT",
    subtitle: "Working document",
    date: "This session",
    names: [],
  };
}
