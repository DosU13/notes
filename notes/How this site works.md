---
title: "How this site works"
date: 2026-12-17
tags: [meta]
description: "A sample note showing what renders: tables, diagrams, callouts and wikilinks. Delete it whenever you like."
---

# How this site works

Every Markdown file in the `notes/` folder becomes a page, and the home page lists them automatically, newest first. You can delete this note once you've seen how things look.

> [!tip] Adding a note
> Drop a `.md` file into `notes/`, then commit and push. GitHub rebuilds the site in about a minute.

## What renders

Ordinary Markdown works, plus the Obsidian extras you're likely to use:

| Feature | Write it like this | Result |
|---|---|---|
| Bold / italic | `**bold**`, `*italic*` | **bold**, *italic* |
| Link to another note | `[[How this site works]]` | [[How this site works]] |
| Link with custom text | `[[How this site works\|this page]]` | [[How this site works\|this page]] |
| Link to a heading | `[[#What renders]]` | [[#What renders]] |
| Note that isn't published | `[[Some future note]]` | [[Some future note]] |

## Publishing flow

A note goes from Obsidian to the web like this:

```mermaid
flowchart LR
    A[Write in Obsidian] --> B[Save .md in notes/]
    B --> C[git push]
    C --> D[GitHub Pages builds]
    D --> E[Live on the site]
```

## Callouts

> [!note]
> Callouts use the same `> [!type]` syntax as Obsidian.

{% raw %}
> [!warning] Heads-up
> The site builder treats `{{` and `{%` as template code. If a note needs to show them literally, wrap that part in raw / endraw tags (the README shows how).
{% endraw %}
