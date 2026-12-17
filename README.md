# Notes site

A small personal site for posts and explorations. GitHub Pages builds it with Jekyll, so there's no build tool to install. Write Markdown, push, and it's live.

## Add a note

1. Create a `.md` file in `notes/`. You can copy `notes/_template.md` to start.
2. Commit and push.
3. About a minute later it's on the site and listed on the home page, newest first.

Subfolders work too, for example `notes/MBTI/INFJ deep dive.md`. The folder name shows up next to the note on the home page.

**Front matter** goes at the top of the file. It's optional, but it lets you set the date, tags and summary:

```yaml
---
title: "INFJ deep dive"
date: 2026-12-17          # YYYY-MM-DD. Sets the order on the home page.
tags: [mbti, personality]
description: "One line shown under the title on the home page."
---
```

If you leave out `title`, the note's first `# Heading` is used instead, then the file name.

### Things to know

- **File names become URLs.** `notes/INFJ deep dive.md` becomes `/notes/INFJ%20deep%20dive/`. Spaces work, but `infj-deep-dive.md` gives cleaner links.
- **Files starting with `_`** (like `_template.md`) are never published. Use that for drafts.
- **Wikilinks** such as `[[Other note]]`, `[[Other note|custom text]]` and `[[Other note#Heading]]` link to published notes. A link to a note that isn't published shows as plain text with a dashed underline.
- **Images:** put them in `notes/attachments/`. Then either `![[photo.png]]` or `![alt text](attachments/photo.png)` works.
- **Mermaid** diagrams (` ```mermaid `) and **callouts** (`> [!note]`, `> [!tip]`, `> [!warning]` and so on) render like they do in Obsidian.
- **Curly braces:** `{{` and `{%` are template syntax for Jekyll. If a note needs to show them literally, wrap that part like this:

  ```
  {% raw %}
  text with {{ braces }} here
  {% endraw %}
  ```

- To write directly in Obsidian, open this folder as a vault (Obsidian → *Open folder as vault*). The `.obsidian` settings folder is never published.

## Change the look

| What | Where |
|---|---|
| Site title, description, author | `_config.yml` |
| Colors and fonts | top of `assets/css/style.css` |
| Home page | `_layouts/home.html` |
| Note page | `_layouts/note.html` |

## Put it on GitHub Pages

1. Create a new **public** repository on GitHub (Pages needs a public repo on a free plan), for example `notes`.
2. Push this folder:
   ```powershell
   git init
   git add .
   git commit -m "First version of the notes site"
   git branch -M main
   git remote add origin https://github.com/<your-username>/notes.git
   git push -u origin main
   ```
3. On GitHub, go to **Settings → Pages**. Under *Build and deployment*, choose **Deploy from a branch**, then branch **main** and folder **/ (root)**. Save.
4. The **Actions** tab shows the build. When it finishes, the site is at `https://<your-username>.github.io/notes/`.

### Use your own domain

For **notes.doslan.com**:

1. Where you manage DNS for doslan.com, add a **CNAME** record: name `notes`, value `<your-username>.github.io`.
2. On GitHub, go to **Settings → Pages → Custom domain**, enter `notes.doslan.com` and save. When the certificate is ready (can take up to an hour), tick **Enforce HTTPS**.

For the bare **doslan.com** instead, add four **A** records for `@` pointing to `185.199.108.153`, `185.199.109.153`, `185.199.110.153` and `185.199.111.153`, then enter `doslan.com` as the custom domain.

All links on the site adjust to whichever address it's served from.

## Preview locally (optional)

You don't need to. Pushing is enough. If you want to preview before publishing, install Ruby and run:

```powershell
gem install github-pages webrick
jekyll serve
```

Then open http://localhost:4000.
