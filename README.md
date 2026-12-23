# Loki Verse — Free ServiceNow Learning & Hands-On Training

Live studio: **https://lokiverse.pages.dev/**  
AI / LLM index: **https://lokiverse.pages.dev/llms.txt**

An ADHD-friendly, `$0` interactive ServiceNow learning and hands-on training studio taking learners from a **Day 0 empty instance** to **Year 5+ Enterprise Architect / Production Engineer**.

## Core Features
- **51 Hands-On Labs (`Labs`)**: Platform Setup, Branding, Lists & Filters, Users/Groups/Roles, Tables & Dictionary Overrides, Update Sets, Import Sets & Transform Maps, Incident/Problem/Change, SLAs, Service Catalog, Record Producers, Order Guides, UI/Data Policies, Reference Qualifiers, ACLs, Scoped Apps, Reports, Flow Designer, JavaScript Basics, Client Scripts (`onLoad`, `onChange`, `onSubmit`, `onCellEdit`, `g_user`), Server APIs (`GlideRecord`, `GlideAggregate`, `GlideDateTime`, `gs`), Background & Fix Scripts, Business Rules (`Before`, `After`, `Display + g_scratchpad`, `Async`), `GlideAjax`, Scheduled Jobs, Email Notifications, UI Actions, and Year 5+ Senior Ops.
- **42 Production Debug Scenarios (`Debug`)**: Realistic broken tickets (`current.update()` infinite loops, synchronous `GlideRecord` in Client Scripts, missing `isLoading` guards, ACL traps) with progressive clues and Before/After execution traces.
- **Interactive Simulators & Diagnostics**: Visual `table.none` vs `table.*` ACL Matrix Evaluator, 10-Step Save-Order Tester, `acorn` AST JS syntax checker, 12 Rapid Micro-Drills, `Ctrl+K` Command Palette, and a 26-question CSA/CAD Quiz.
- **Zero-Login `$0` Sync & Offline PWA**: Saves automatically in `localStorage`, supports local folder `.json` / `TC4X` backups, and syncs across devices via an optional Sync Code on Cloudflare KV.

## Screenshots

![Focus Mode Labs](screenshots/shot_1_focus_labs.png)
![Production Debug Lab](screenshots/shot_4_debug_lab.png)

## Run Locally & Deploy (`$0` Cloudflare Pages)

```bash
npm install
npm run dev
```

Build & deploy to Cloudflare Pages:

```bash
npm run deploy
```
