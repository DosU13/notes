// Small enhancements so notes written in Obsidian look right on the web:
// callouts, Mermaid diagrams, [[wikilinks]], scrollable tables, and the home-page filter.
(function () {
  "use strict";

  var BASE = (window.SITE_BASE || "").replace(/\/$/, "");
  var body = document.querySelector(".note-body");

  // ---------- Note index (filled in by the layout) ----------
  var index = [];
  try {
    index = JSON.parse(document.getElementById("note-index").textContent);
  } catch (e) { /* no notes yet */ }

  function norm(s) {
    return (s == null ? "" : String(s))
      .replace(/[‘’]/g, "'")
      .replace(/[“”]/g, '"')
      .replace(/\.md$/i, "")
      .trim()
      .toLowerCase();
  }

  // File name and folder path win over titles, like in Obsidian.
  var lookup = new Map();
  function addKey(key, url) {
    var k = norm(key);
    if (k && !lookup.has(k)) lookup.set(k, url);
  }
  index.forEach(function (n) { addKey((n.path || "").replace(/^notes\//, ""), n.url); });
  index.forEach(function (n) { addKey(n.name, n.url); });
  index.forEach(function (n) { addKey(n.title, n.url); });

  // ---------- Callouts: > [!note] Title ----------
  function callouts(root) {
    root.querySelectorAll("blockquote").forEach(function (bq) {
      var p = bq.querySelector(":scope > p");
      if (!p) return;
      var m = p.innerHTML.match(/^\s*\[!([\w-]+)\][+-]?[ \t]*([^\n<]*)(?:<br\s*\/?>)?\s*/i);
      if (!m) return;
      var type = m[1].toLowerCase();
      var title = m[2].trim() || type.charAt(0).toUpperCase() + type.slice(1);
      p.innerHTML = p.innerHTML.slice(m[0].length);
      if (!p.innerHTML.trim()) p.remove();
      var t = document.createElement("div");
      t.className = "callout-title";
      t.textContent = title;
      bq.classList.add("callout");
      bq.setAttribute("data-callout", type);
      bq.prepend(t);
    });
  }

  // ---------- Mermaid ----------
  function mermaidBlocks(root) {
    var found = root.querySelectorAll("div.language-mermaid, pre > code.language-mermaid");
    if (!found.length) return;
    found.forEach(function (el) {
      if (!el.isConnected) return;
      var box = el.matches("code") ? el.parentElement : el;
      var code = el.matches("code") ? el : el.querySelector("code") || el;
      var pre = document.createElement("pre");
      pre.className = "mermaid";
      pre.textContent = code.textContent;
      box.replaceWith(pre);
    });
    var dark = window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches;
    import("https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.esm.min.mjs")
      .then(function (mod) {
        var mermaid = mod.default;
        mermaid.initialize({ startOnLoad: false, theme: dark ? "dark" : "neutral", securityLevel: "strict" });
        return mermaid.run({ querySelector: "pre.mermaid" });
      })
      .catch(function (err) { console.warn("Mermaid failed to load", err); });
  }

  // ---------- [[Wikilinks]] and ![[embeds]] ----------
  var IMAGE = /\.(png|jpe?g|gif|webp|svg|avif)$/i;
  var WIKI = /(!?)\[\[([^\[\]|#]*)(#[^\[\]|]*)?(?:\|([^\[\]]*))?\]\]/g;

  function wikilinks(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (node) {
        if (node.nodeValue.indexOf("[[") === -1) return NodeFilter.FILTER_REJECT;
        if (node.parentElement.closest("code, pre, a, script, style")) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);

    nodes.forEach(function (node) {
      var text = node.nodeValue;
      var frag = document.createDocumentFragment();
      var last = 0;
      var m;
      WIKI.lastIndex = 0;
      while ((m = WIKI.exec(text))) {
        frag.append(text.slice(last, m.index));
        frag.append(makeLink(m[1] === "!", m[2].trim(), m[3] ? m[3].slice(1).trim() : "", m[4]));
        last = WIKI.lastIndex;
      }
      if (last === 0) return;
      frag.append(text.slice(last));
      node.replaceWith(frag);
    });
  }

  function makeLink(embed, target, heading, alias) {
    if (embed && IMAGE.test(target)) {
      var img = document.createElement("img");
      img.src = BASE + "/notes/attachments/" + target.split("/").map(encodeURIComponent).join("/");
      img.alt = alias && !/^\d+(x\d+)?$/.test(alias) ? alias : target;
      if (alias && /^\d+$/.test(alias)) img.width = Number(alias);
      return img;
    }
    var label = alias || (target ? target.split("/").pop() : "") + (heading ? (target ? " › " : "") + heading : "");
    var url = target ? lookup.get(norm(target)) : "";
    if (target && !url) {
      var missing = document.createElement("span");
      missing.className = "wikilink missing";
      missing.title = "Not published yet";
      missing.textContent = label;
      return missing;
    }
    var a = document.createElement("a");
    a.className = "wikilink";
    a.href = (url || "") + (heading ? "#" + encodeURIComponent(heading) : "");
    a.textContent = label;
    return a;
  }

  // Wikilinks point at heading text; find the matching heading on this page.
  function headingKey(s) {
    return String(s).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
  }
  function scrollToHash() {
    if (!location.hash) return;
    var raw;
    try { raw = decodeURIComponent(location.hash.slice(1)); } catch (e) { return; }
    if (document.getElementById(raw)) return;
    var want = headingKey(raw);
    var hit = Array.prototype.find.call(document.querySelectorAll("h1,h2,h3,h4,h5,h6"), function (h) {
      return headingKey(h.textContent) === want;
    });
    if (hit) hit.scrollIntoView();
  }

  // ---------- Wide tables scroll sideways on phones ----------
  function wrapTables(root) {
    root.querySelectorAll("table").forEach(function (t) {
      var w = document.createElement("div");
      w.className = "table-wrap";
      t.before(w);
      w.append(t);
    });
  }

  if (body) {
    callouts(body);
    mermaidBlocks(body);
    wikilinks(body);
    wrapTables(body);
    scrollToHash();
    window.addEventListener("hashchange", scrollToHash);
  }

  // ---------- Home page filter ----------
  var input = document.getElementById("filter");
  if (input) {
    var items = Array.prototype.slice.call(document.querySelectorAll("#note-list > li"));
    var count = document.getElementById("count");
    var empty = document.getElementById("empty");
    var apply = function () {
      var terms = input.value.trim().toLowerCase().replace(/^#/, "").split(/\s+/).filter(Boolean);
      var shown = 0;
      items.forEach(function (li) {
        var hay = li.getAttribute("data-search") || "";
        var ok = terms.every(function (t) { return hay.indexOf(t) !== -1; });
        li.hidden = !ok;
        if (ok) shown++;
      });
      count.textContent = shown + (shown === 1 ? " note" : " notes");
      empty.hidden = shown > 0 || items.length === 0;
    };
    input.addEventListener("input", apply);
    document.querySelectorAll("#note-list [data-tag]").forEach(function (b) {
      b.addEventListener("click", function () {
        input.value = b.getAttribute("data-tag");
        apply();
        input.focus();
      });
    });
    var tag = new URLSearchParams(location.search).get("tag");
    if (tag) input.value = tag;
    apply();
  }
})();
