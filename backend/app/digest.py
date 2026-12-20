"""Weekly email digest: the newly published papers the latest corpus update added.

  python -m app.digest                # print the digest (no email)
  python -m app.digest --send         # email it (needs the SMTP_* and DIGEST_TO variables below)

What goes in: papers the last import added (manifest.json "changes") that were published in the last
--days days, optionally only those matching your interests in digest.json at the repo root:
  {"topics": ["Space Weather", "Mars Exploration"], "keywords": ["debris", "cubesat"], "days": 14}
An empty or missing digest.json means every new paper.

Email settings (environment variables; in GitHub Actions, repository secrets):
  SMTP_HOST, SMTP_PORT (default 587), SMTP_USER, SMTP_PASSWORD, DIGEST_TO (comma-separated),
  DIGEST_FROM (default SMTP_USER), COSMOS_URL (your site, for paper links; optional)
"""
from __future__ import annotations

import argparse
import html
import json
import os
import smtplib
import sys
from datetime import date, timedelta
from email.message import EmailMessage
from pathlib import Path

from .config import ROOT

MAX_PAPERS = 40


def load_interests(path: Path) -> dict:
    return json.loads(path.read_text(encoding="utf-8")) if path.exists() else {}


def select(papers: list[dict], added: set[str] | None, interests: dict, days: int, today: date) -> list[dict]:
    cutoff, end = (today - timedelta(days=days)).isoformat(), today.isoformat()
    topics = set(interests.get("topics") or [])
    keywords = [k.lower() for k in interests.get("keywords") or []]

    def wanted(p: dict) -> bool:
        if not topics and not keywords:
            return True
        text = f"{p['title']} {p['abstract']}".lower()
        return bool(topics & set(p["derived"]["topics"])) or any(k in text for k in keywords)

    out = [p for p in papers if cutoff <= p["publication_date"][:10] <= end
           and (added is None or p["paper_id"] in added) and wanted(p)]
    return sorted(out, key=lambda p: p["publication_date"], reverse=True)


def render(picked: list[dict], interests: dict, days: int, site: str | None) -> tuple[str, str, str]:
    scope = ", ".join([*(interests.get("topics") or []), *(interests.get("keywords") or [])]) or "all topics"
    subject = f"COSMOS weekly: {len(picked)} new paper{'s' if len(picked) != 1 else ''} ({scope})"
    shown = picked[:MAX_PAPERS]

    def _safe_url(u: str | None) -> str:
        if not u:
            return ""
        s = u.strip()
        return s if s.startswith(("https://", "http://")) else ""

    def link(p: dict) -> str:
        if site and site.strip().startswith(("https://", "http://")):
            return f"{site.strip().rstrip('/')}/papers/{p['paper_id']}"
        return f"https://doi.org/{p['doi']}" if p.get("doi") else _safe_url(p.get("source_url"))

    lines = [f"New papers published in the last {days} days that this week's update added ({scope}).", ""]
    for p in shown:
        meta = " · ".join(x for x in [p["publication_date"][:10], p.get("journal") or p.get("conference"), p.get("country"),
                                      ", ".join(p["derived"]["topics"][:2])] if x)
        lines += [f"- {p['title']}", f"  {meta}", f"  {link(p)}", ""]
    if len(picked) > len(shown):
        lines.append(f"…and {len(picked) - len(shown)} more.")
    if not picked:
        lines.append("Nothing new matched this week. OpenAlex adds papers with some delay; they'll appear in a later update.")
    text = "\n".join(lines)

    items = "".join(
        f'<li style="margin-bottom:12px"><a href="{html.escape(link(p))}" style="color:#6b4fd8;font-weight:600">'
        f'{html.escape(p["title"])}</a><br><span style="color:#5b6478;font-size:13px">'
        f'{html.escape(p["publication_date"][:10])}{" · " + html.escape(p.get("country") or "") if p.get("country") else ""}'
        f'{" · " + html.escape(", ".join(p["derived"]["topics"][:2])) if p["derived"]["topics"] else ""}</span></li>'
        for p in shown)
    body = (f'<div style="font-family:system-ui,sans-serif;max-width:640px"><h2 style="color:#1d2440">COSMOS weekly digest</h2>'
            f'<p style="color:#5b6478">New papers published in the last {days} days that this week\'s update added '
            f'({html.escape(scope)}).</p><ol>{items}</ol>'
            + (f"<p>…and {len(picked) - len(shown)} more.</p>" if len(picked) > len(shown) else "")
            + ("<p>Nothing new matched this week.</p>" if not picked else "")
            + '<p style="color:#8a90a2;font-size:12px">Source: OpenAlex (CC0), refreshed every Sunday by COSMOS.</p></div>')
    return subject, text, body


def send(subject: str, text: str, body: str) -> None:
    need = ["SMTP_HOST", "SMTP_USER", "SMTP_PASSWORD", "DIGEST_TO"]
    missing = [k for k in need if not os.getenv(k)]
    if missing:
        print(f"Digest not emailed: set {', '.join(missing)} to enable it.", file=sys.stderr)
        return
    msg = EmailMessage()
    msg["Subject"], msg["From"] = subject, os.getenv("DIGEST_FROM") or os.environ["SMTP_USER"]
    msg["To"] = os.environ["DIGEST_TO"]
    msg.set_content(text)
    msg.add_alternative(body, subtype="html")
    with smtplib.SMTP(os.environ["SMTP_HOST"], int(os.getenv("SMTP_PORT") or 587), timeout=60) as s:
        s.starttls()
        s.login(os.environ["SMTP_USER"], os.environ["SMTP_PASSWORD"])
        s.send_message(msg)
    print(f"Digest emailed: {subject}", file=sys.stderr)


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(prog="python -m app.digest", description=__doc__,
                                 formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--data", type=Path, default=ROOT / "data" / "processed")
    ap.add_argument("--interests", type=Path, default=ROOT / "digest.json")
    ap.add_argument("--days", type=int, default=None, help="look-back window (default: digest.json 'days' or 14)")
    ap.add_argument("--send", action="store_true", help="email the digest instead of only printing it")
    a = ap.parse_args(argv)

    interests = load_interests(a.interests)
    days = a.days or int(interests.get("days", 14))
    papers = json.loads((a.data / "papers.json").read_text(encoding="utf-8"))
    manifest = json.loads((a.data / "manifest.json").read_text(encoding="utf-8"))
    changes = manifest.get("changes")
    picked = select(papers, set(changes["added"]) if changes else None, interests, days, date.today())
    subject, text, body = render(picked, interests, days, os.getenv("COSMOS_URL"))
    print(subject + "\n\n" + text)
    if a.send:
        send(subject, text, body)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
