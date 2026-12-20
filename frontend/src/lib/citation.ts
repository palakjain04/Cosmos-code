/** Citations and exports built only from the paper's own metadata (nothing invented). */
import type { Paper } from "../types";

const venue = (p: Paper) => p.journal ?? p.conference ?? "";
const doiUrl = (p: Paper) => (p.doi ? `https://doi.org/${p.doi}` : p.source_url ?? "");

/** "Surname, I." from "Ada M. Lovelace" (best effort; names are kept as given when unclear). */
function apaName(name: string) {
  const parts = name.trim().split(/\s+/);
  if (parts.length < 2) return name;
  const last = parts.pop()!;
  return `${last}, ${parts.map((x) => `${x[0]}.`).join(" ")}`;
}

export function apa(p: Paper) {
  const a = p.authors.map(apaName);
  const authors = a.length > 20 ? [...a.slice(0, 19), "…", a[a.length - 1]].join(", ")
    : a.length > 1 ? `${a.slice(0, -1).join(", ")}, & ${a[a.length - 1]}` : a[0] ?? "";
  return `${authors ? `${authors} ` : ""}(${p.publication_year}). ${p.title.replace(/\.$/, "")}.${venue(p) ? ` ${venue(p)}.` : ""}${doiUrl(p) ? ` ${doiUrl(p)}` : ""}`;
}

function bibKey(p: Paper) {
  const last = (p.authors[0] ?? "anon").trim().split(/\s+/).pop()!.toLowerCase().replace(/[^a-z]/g, "") || "anon";
  const word = p.title.toLowerCase().match(/[a-z]{4,}/)?.[0] ?? "paper";
  return `${last}${p.publication_year}${word}`;
}

const bibEscape = (s: string) => s.replace(/[{}]/g, "").replace(/([&%$#_])/g, "\\$1");

export function bibtex(p: Paper) {
  const type = p.conference ? "inproceedings" : "article";
  const fields: [string, string | undefined][] = [
    ["title", `{${bibEscape(p.title)}}`],
    ["author", p.authors.map(bibEscape).join(" and ")],
    [p.conference ? "booktitle" : "journal", venue(p) ? bibEscape(venue(p)) : undefined],
    ["year", String(p.publication_year)],
    ["doi", p.doi ?? undefined],
    ["url", p.open_access_url ?? p.source_url ?? undefined],
  ];
  const body = fields.filter(([, v]) => v).map(([k, v]) => `  ${k} = {${v}}`).join(",\n");
  return `@${type}{${bibKey(p)},\n${body}\n}`;
}

const csvCell = (v: unknown) => {
  let s = v == null ? "" : Array.isArray(v) ? v.join("; ") : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export function toCsv(papers: Paper[]) {
  const cols: [string, (p: Paper) => unknown][] = [
    ["title", (p) => p.title], ["authors", (p) => p.authors], ["year", (p) => p.publication_year],
    ["date", (p) => p.publication_date], ["venue", venue], ["country", (p) => p.country],
    ["organizations", (p) => p.organizations], ["doi", (p) => p.doi], ["url", (p) => p.source_url],
    ["open_access_pdf", (p) => p.open_access_url], ["citations", (p) => p.citation_count],
    ["topics", (p) => p.derived.topics], ["methods", (p) => p.derived.methods],
    ["technologies", (p) => p.derived.technologies], ["missions", (p) => p.derived.missions],
    ["abstract", (p) => p.abstract], ["cosmos_id", (p) => p.paper_id],
  ];
  const head = cols.map(([c]) => c).join(",");
  return [head, ...papers.map((p) => cols.map(([, f]) => csvCell(f(p))).join(","))].join("\n");
}

export function download(filename: string, text: string, type = "text/plain") {
  const url = URL.createObjectURL(new Blob([text], { type: `${type};charset=utf-8` }));
  const a = Object.assign(document.createElement("a"), { href: url, download: filename });
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function exportPapers(papers: Paper[], format: "csv" | "bib", name = "cosmos-papers") {
  if (format === "csv") download(`${name}.csv`, "﻿" + toCsv(papers), "text/csv");
  else download(`${name}.bib`, papers.map(bibtex).join("\n\n"), "application/x-bibtex");
}
