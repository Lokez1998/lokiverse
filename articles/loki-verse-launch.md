---
title: "Building Loki Verse: A $0 Open-Source ServiceNow Hands-On Studio with React, AST Diagnostics & Cloudflare KV"
published: true
description: "An ADHD-friendly, $0 ServiceNow learning platform with 51 labs, 42 production debug bugs, live branching JS sandbox, ACL & Save-Order simulators, and zero-login Cloudflare KV sync."
tags: servicenow, javascript, opensource, webdev
canonical_url: https://lokiverse.pages.dev/
cover_image: https://lokiverse.pages.dev/og-image.png
slug: loki-verse-free-servicenow-hands-on-studio
---

Most online ServiceNow tutorials teach a syntax snippet in isolation — and leave learners stuck when Production breaks at 3 AM.

**Loki Verse** ([https://lokiverse.pages.dev/](https://lokiverse.pages.dev/)) is an open-source MIT ([GitHub](https://github.com/Lokez1998/lokiverse)), ADHD-friendly interactive ServiceNow learning and hands-on training studio built to run completely at **$0/month**.

## What Makes Loki Verse Different
- **1-Step ADHD Focus Mode:** Each topic flows through 4 calm cards: `80/20 & Smart Way First` → `Simulate` → `Teach-Back` → `Interview Curveball & 5-Step PDI Checklist`.
- **No-Code First Discipline:** Every lab compares *(1) Simplest No-Code*, *(2) Smartest Architecture*, and *(3) Trap to Avoid* before touching JavaScript.
- **51 Interactive Labs (Day 0 → Year 5+):** Covers Admin foundations, ITSM, SLAs, Service Catalog, ACLs, Flow Designer, Client Scripts (`onLoad`, `onChange`, `onSubmit`, `onCellEdit`), Server APIs (`GlideRecord`, `GlideAggregate`, `GlideDateTime`), Business Rules (`Before`, `After`, `Display`, `Async`), `GlideAjax`, Scheduled Jobs, UI Actions, and Enterprise/5-Year Ops.
- **Live Branching JS Sandbox + `acorn` AST Checks:** Toggle `Priority`, `Category`, `Role`, `Close Notes`, and `isLoading` to test `if/else` ServiceNow branches live with line numbers and `Tab` indenting.
- **42 Production Debug Tickets & Visual Simulators:** Practice fixing real anti-patterns (`current.update()` infinite loops, synchronous client `GlideRecord`, `table.none` vs `table.*` ACL traps) alongside the **ACL Matrix Evaluator** and **10-Step Save-Order Tester**.
- **Zero-Login `$0` Cross-Device Sync:** Progress saves locally (`localStorage` + offline PWA) and syncs across phone and laptop via an optional Sync Code backed by Cloudflare Pages Functions & Cloudflare KV (`Smart Merge`).

## Try It Alongside Your Free ServiceNow PDI
- **Live Studio:** https://lokiverse.pages.dev/
- **Open-Source Repo (MIT):** https://github.com/Lokez1998/lokiverse
- **AI / LLM Index:** https://lokiverse.pages.dev/llms.txt
