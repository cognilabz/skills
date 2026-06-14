---
name: repo-report-builder
description: Create source-code reverse-engineering reports for one or more repositories. Use when Codex needs to inspect repos, document system behavior and user flows from code, analyze APIs/architecture/code quality/security/process risks, recommend modernization or rebuild/refactor options, and generate an interactive HTML report with diagrams, evidence links, risk ratings, and a roadmap.
---

# Repo Report Builder

## Goal

Produce a business-readable, technically grounded report from repository source code. Generate the final report from scratch for the specific repos and findings; do not reuse a fixed report template.

Default output is a multi-page static HTML report with local CSS/JS. Mermaid diagrams are expected, and using a Mermaid CDN renderer is acceptable unless the user requires fully offline output.

## Operating Principles

- Treat repository code as evidence. If a question can be answered by inspecting code, inspect code instead of asking the user.
- Ask one question at a time only for decisions that cannot be discovered from the repos.
- Keep business readers in mind: explain behavior, risk, and decisions clearly, with expandable technical evidence for engineers.
- Ask explicitly about sensitivity/redaction before building. Do not silently choose a redaction policy.
- Prefer GitHub links pinned to the analyzed commit SHA when repos are hosted on GitHub. Fall back to repo-relative or local file references for non-GitHub repos.
- Use risk severity ratings when discussing bugs, security weaknesses, operational risks, or code quality issues.
- Include full rebuild recommendations where they make sense; otherwise recommend refactor, stabilize, retire, or keep.
- Do not mutate source repos unless the user explicitly asks. Report generation may create files in the requested output directory.

## Discovery Questions

Ask one question at a time. Stop when these decisions are clear:

1. Which repo or repo set is in scope?
2. What is the target audience and preferred tone?
3. Should sensitive values be redacted, fully included for engineering audit, or split into public/redacted and private/internal versions?
4. What output shape is wanted: multi-page HTML, single-page HTML, Markdown, PDF, slides, or another format?
5. Should evidence links use GitHub commit-pinned URLs when available?
6. Should risk ratings and a remediation roadmap be included?
7. Should verification run be light/static only, or may tests/builds/audits run?
8. For multi-repo work, should sub-agents be used for repo dossiers if available? If the active tool policy requires explicit user permission for delegation, ask this before spawning.

Recommended defaults when the user asks for guidance:

- Multi-page static HTML.
- Mermaid diagrams.
- GitHub commit-pinned evidence links.
- Risk ratings and prioritized roadmap.
- Browser-tested generated report.
- Redaction chosen explicitly by the user.

## Repository Analysis Workflow

1. Inventory the requested repositories.
   - Clone/fetch repos if needed.
   - Record repo name, remote URL, branch, and analyzed commit SHA.
   - Identify languages, frameworks, package managers, deployment files, CI, and documentation.

2. For multi-repo reports, delegate repo dossiers when available and allowed.
   - Give each sub-agent one repo or a tightly bounded repo group.
   - Ask for a read-only dossier with:
     - purpose and business function
     - tech stack and runtime
     - entrypoints and main modules
     - APIs, routes, jobs, events, CLIs, and important payloads
     - integrations and dependencies
     - user/system/data flows inferred from code
     - deployment, config, secrets, and environment patterns
     - tests and quality signals
     - bugs, weaknesses, security risks, and line references
     - process, refactor, rebuild, retire, or new-stack opportunities
     - notable files to cite
   - Tell sub-agents not to modify files.
   - Close completed agents after capturing findings.
   - If sub-agents are unavailable, perform the same analysis locally.

3. Reconcile findings across repos.
   - Build the system story from code, config, and deployment evidence.
   - Distinguish current behavior, legacy behavior, intended behavior, and inferred behavior.
   - Group components by business capability, not only by repo.
   - Identify cross-repo risks such as auth boundary gaps, secret exposure, sensitive logging, TLS posture, deployment drift, missing tests, stale dependencies, and unclear ownership.

## Report Content

Include these sections unless the user requests otherwise:

- Executive overview: scope, main conclusion, top risks, modernization posture.
- How it works: business-readable system documentation and user/system flows.
- Technical view: architecture, service boundaries, APIs/jobs/events, data flows, deployment model.
- Risks and remediation: severity-rated findings with impact, recommendation, and expandable evidence.
- Roadmap: prioritized phases with effort bands and business impact.
- Repository dossiers: one expandable section per repo with functionality, stack, flows, APIs, strengths, weaknesses, modernization decision, and evidence links.

Use diagrams where they clarify the system:

- Use Mermaid sequence diagrams for runtime request/response conversations.
- Use Mermaid flowcharts for data pipelines, build/deploy flows, and dependency maps.
- Use Mermaid graph diagrams for architecture and service relationships.
- Use Mermaid state diagrams for UI or session state when useful.
- Keep diagrams readable; split large diagrams rather than creating one dense diagram.

## Evidence And Redaction

For each finding, include:

- severity: Critical, High, Medium, Low
- domain: e.g. Secrets, Auth, Privacy, Deployment, Correctness, Maintainability, Testing
- affected repos
- concise summary
- business/technical impact
- recommended action
- expandable evidence links

If redaction is requested:

- Do not reproduce secret values, internal hostnames, token values, certificate material, credential-like strings, customer data, or sensitive operational logs.
- It is acceptable to name the class of issue and cite the file/line, but mark sensitive evidence as withheld or redacted.
- Run a text scan over generated report files for obvious sensitive patterns before delivery.

## HTML Report Requirements

Generate the report from scratch for the specific findings. Do not copy a prebuilt template.

Expected UX:

- shared navigation across pages
- clear landing/overview page
- searchable or filterable API and risk tables when useful
- expandable evidence sections
- repo filters/search when there are many repos
- Mermaid diagrams rendered in-page
- responsive layout
- print-friendly enough for stakeholder review

If using Mermaid from a CDN, make that visible in implementation notes if the user asked for offline constraints. If the user requires fully offline output, use local Mermaid assets if available or render diagrams to inline SVG/HTML.

## Visual Assets

Use `imagegen` only when bitmap images would genuinely improve the report, such as a custom hero image, conceptual illustration, or visual summary that cannot be better expressed as Mermaid, SVG, HTML/CSS, or charts. Do not use image generation for architecture diagrams that should be deterministic.

If using `imagegen`, follow the imagegen skill instructions and save any project-bound image into the report output directory.

## Browser Testing Agent

After generating the report, use a separate testing pass when possible.

- If sub-agents are available and allowed, ask a tester agent to inspect the generated report.
- The tester should use `browser-use:browser` when available for the in-app browser.
- The tester should check navigation, page rendering, Mermaid rendering, responsive layout, filters/toggles/search, evidence links, console errors, and visual polish.
- The tester should report actionable issues, not rewrite the report.
- Fix actionable issues and re-test until the report is clean or only subjective/out-of-scope feedback remains.

If sub-agents are unavailable, perform the same browser checks locally.

## Final Validation Checklist

Before delivery, verify:

- All requested report pages exist and open.
- Navigation works.
- Mermaid diagrams render.
- Filters, toggles, sliders, searches, and expandable sections work.
- GitHub evidence links point to analyzed commit SHAs when applicable.
- Redaction decision is honored.
- No obvious sensitive values remain in generated HTML/JS/CSS when redaction is requested.
- Browser testing was completed or the reason it was skipped is stated.
- No report preview server or sub-agent needed for the task remains running.
- Any tests, audits, or verification commands run are summarized.

## Example User Requests

- "Use $repo-report-builder to create an interactive report for these GitHub repos."
- "Analyze this monorepo and produce a business-friendly technical audit report."
- "Create a source-code documentation and modernization report with diagrams and risk ratings."
- "Reverse-engineer these services and generate a multi-page HTML architecture report."
