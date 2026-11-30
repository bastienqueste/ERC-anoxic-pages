/* ANOXIC website – renders team, timeline and news from /data/*.json.
   No build step and no dependencies: works directly on GitHub Pages. */
(function () {
  "use strict";

  // ---------- helpers ----------
  const $ = (sel, root = document) => root.querySelector(sel);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  async function loadJSON(path) {
    const res = await fetch(path, { cache: "no-cache" });
    if (!res.ok) throw new Error(`Could not load ${path}`);
    return res.json();
  }

  // Minimal, safe Markdown: paragraphs, line breaks, **bold**, *italic*, [links](url), bullet lists.
  function md(src) {
    const inline = (t) =>
      esc(t)
        .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
        .replace(/\*(.+?)\*/g, "<em>$1</em>")
        .replace(/\[([^\]]+)\]\(((?:https?:\/\/|mailto:|[a-z0-9_\-./#]+)[^)\s]*)\)/gi, (m, txt, url) => {
          const ext = /^https?:/i.test(url);
          return `<a href="${url}"${ext ? ' target="_blank" rel="noopener"' : ""}>${txt}</a>`;
        });
    return String(src || "")
      .trim()
      .split(/\n{2,}/)
      .map((block) => {
        const lines = block.split("\n");
        if (lines.every((l) => /^\s*[-*]\s+/.test(l))) {
          return "<ul>" + lines.map((l) => `<li>${inline(l.replace(/^\s*[-*]\s+/, ""))}</li>`).join("") + "</ul>";
        }
        return `<p>${lines.map(inline).join("<br>")}</p>`;
      })
      .join("");
  }

  // Parse 'YYYY-MM-DD' or 'YYYY-MM' to a Date (local)
  function parseDate(s) {
    if (!s) return null;
    const [y, m = 1, d = 1] = s.split("-").map(Number);
    return new Date(y, m - 1, d);
  }
  function fmtDate(s, withDay = true) {
    const d = parseDate(s);
    if (!d) return "";
    const hasDay = s.split("-").length === 3;
    return (withDay && hasDay ? d.getDate() + " " : "") + MONTHS[d.getMonth()] + " " + d.getFullYear();
  }
  function fmtRange(a, b) {
    if (!b) return fmtDate(a);
    const da = parseDate(a), db = parseDate(b);
    if (da.getFullYear() === db.getFullYear() && da.getMonth() === db.getMonth() && a.length === 10)
      return `${da.getDate()}–${db.getDate()} ${MONTHS[da.getMonth()]} ${da.getFullYear()}`;
    if (da.getFullYear() === db.getFullYear() && a.length === 10)
      return `${da.getDate()} ${MONTHS[da.getMonth()]} – ${db.getDate()} ${MONTHS[db.getMonth()]} ${da.getFullYear()}`;
    return `${fmtDate(a)} – ${fmtDate(b)}`;
  }
  const qIndex = (q, start) => {
    const [y, n] = q.split("-Q").map(Number);
    const [y0, n0] = start.split("-Q").map(Number);
    return (y - y0) * 4 + (n - n0);
  };
  const initials = (name) => { const w = name.replace(/^(Dr|Prof)\.?\s+/i, "").split(/\s+/).filter((x) => /^[A-Z]/.test(x) && !/^[A-Z]\.?$/.test(x)); return w.length > 1 ? w[0][0] + w[w.length - 1][0] : (w[0] || "?")[0]; };

  // ---------- nav ----------
  const toggle = $(".nav-toggle");
  if (toggle) toggle.addEventListener("click", () => {
    const nav = $(".nav");
    nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", nav.classList.contains("open"));
  });
  const yearEl = $("#year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // ---------- NEWS ----------
  function newsCard(item, compact) {
    const cat = esc(item.category || "project").replace(/[^a-z-]/g, "");
    const href = `news.html#${encodeURIComponent(item.id)}`;
    const img = !compact && item.image ? `<img src="${esc(item.image)}" alt="" loading="lazy">` : "";
    const body = compact ? `<p>${esc(item.summary)}</p>` : `<div class="body">${item.body ? md(item.body) : `<p>${esc(item.summary)}</p>`}</div>`;
    const link = !compact && item.link ? `<p><a href="${esc(item.link)}" target="_blank" rel="noopener">${esc(item.source || "Read more")} →</a></p>` : "";
    return `<article class="news-item" id="${esc(item.id)}" data-category="${cat}">
      <div class="meta"><time datetime="${esc(item.date)}">${fmtDate(item.date)}</time><span class="tag ${cat}">${cat}</span></div>
      <h3><a href="${href}">${esc(item.title)}</a></h3>${img}${body}${link}</article>`;
  }

  async function renderNews() {
    const latest = $("#news-latest");
    const all = $("#news-all");
    if (!latest && !all) return;
    try {
      const data = await loadJSON("data/news.json");
      const items = (data.items || []).slice().sort((a, b) => (a.date < b.date ? 1 : -1));
      if (latest) {
        latest.innerHTML = items.length ? items.slice(0, 3).map((i) => newsCard(i, true)).join("") : `<p class="muted">News will appear here soon.</p>`;
      }
      if (all) {
        const cats = [...new Set(items.map((i) => i.category || "project"))];
        const filters = $("#news-filters");
        if (filters && cats.length > 1) {
          filters.innerHTML = ["all", ...cats].map((c) => `<button type="button" data-cat="${esc(c)}" aria-pressed="${c === "all"}">${esc(c)}</button>`).join("");
          filters.addEventListener("click", (e) => {
            const b = e.target.closest("button");
            if (!b) return;
            filters.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
            all.querySelectorAll(".news-item").forEach((el) => {
              el.hidden = b.dataset.cat !== "all" && el.dataset.category !== b.dataset.cat;
            });
          });
        }
        all.innerHTML = items.length ? items.map((i) => newsCard(i, false)).join("") : `<p class="muted">No news yet.</p>`;
        if (location.hash) { const t = document.getElementById(decodeURIComponent(location.hash.slice(1))); if (t) t.scrollIntoView(); }
      }
    } catch (e) {
      (latest || all).innerHTML = `<p class="muted">News could not be loaded.</p>`;
      console.error(e);
    }
  }

  // ---------- TEAM ----------
  async function renderTeam() {
    const core = $("#team-core");
    if (!core) return;
    const data = await loadJSON("data/team.json");
    const wpColour = { WP1: "#4fb8e8", WP2: "#3ec95c", WP3: "#eea47f" };
    core.innerHTML = data.core.map((p) => {
      const rec = p.status === "recruiting";
      const avatar = p.photo ? `<img class="avatar" src="${esc(p.photo)}" alt="${esc(p.name)}">` : `<div class="avatar" aria-hidden="true">${rec ? "?" : esc(initials(p.name))}</div>`;
      const wps = (p.wp || []).map((w) => `<span class="wp-chip" style="background:${wpColour[w] || "#ddd"}">${esc(w)}</span>`).join("");
      const L = p.links || {};
      const links = [
        L.web && `<a href="${esc(L.web)}" target="_blank" rel="noopener">Website</a>`,
        L.orcid && `<a href="${esc(L.orcid)}" target="_blank" rel="noopener">ORCID</a>`,
        L.email && `<a href="mailto:${esc(L.email)}">Email</a>`,
        rec && p.applyUrl && `<a href="${esc(p.applyUrl)}" target="_blank" rel="noopener"><strong>Apply →</strong></a>`
      ].filter(Boolean).join("");
      return `<div class="person${rec ? " recruiting" : ""}">${avatar}
        <h3>${esc(p.name)}</h3><div class="role">${esc(p.role)}</div>
        <div class="aff">${esc(p.affiliation || "")}</div>
        <p>${esc(p.bio || "")}</p>
        <div style="margin-bottom:8px">${wps}${rec ? ' <span class="tag recruit">Recruiting</span>' : ""}</div>
        <div class="links">${links}</div></div>`;
    }).join("");

    const collab = $("#team-collab");
    if (collab) collab.innerHTML = data.collaborators.map((c) => `<div class="person"><div class="avatar" aria-hidden="true">${esc(initials(c.name))}</div><h3>${esc(c.name)}</h3><div class="aff">${esc(c.affiliation)}</div><p>${esc(c.role)}</p></div>`).join("");
    const proj = $("#team-projects");
    if (proj) proj.innerHTML = data.partner_projects.map((p) => `<div class="card"><span class="eyebrow">ERC · Univ. of Gothenburg</span><h3>${esc(p.name)}</h3><p class="muted small">${esc(p.lead)}</p><p>${esc(p.description)}</p></div>`).join("");
  }

  // ---------- TIMELINE ----------
  async function renderTimeline() {
    const g = $("#gantt");
    if (!g) return;
    const T = await loadJSON("data/timeline.json");
    const start = T.project.start, nQ = qIndex(T.project.end, start) + 1;
    const y0 = +start.slice(0, 4), nYears = Math.ceil(nQ / 4);
    const labelW = "minmax(240px, 330px)";
    g.style.gridTemplateColumns = `${labelW} repeat(${nQ}, minmax(26px, 1fr))`;

    let html = `<div class="g-label" style="border-bottom:none"></div>`;
    for (let y = 0; y < nYears; y++) html += `<div class="g-year" style="grid-column: span 4">${y0 + y}</div>`;
    html += `<div class="g-label"></div>`;
    for (let q = 0; q < nQ; q++) html += `<div class="g-q">Q${(q % 4) + 1}</div>`;

    const bar = (s, e, who) => {
      const a = qIndex(s, start), b = qIndex(e, start) + 1;
      const cols = who.map((w) => T.people[w].colour);
      const bg = cols.length > 1 ? `linear-gradient(90deg, ${cols.join(", ")})` : cols[0];
      return { a, b, bg };
    };
    let rowN = 0;
    const row = (label, cls, content) => {
      const ri = rowN++;
      if (cls === "wp") return { html: `<div class="g-label wp" style="grid-column: 1 / -1">${label}</div>`, content: null, ri };
      let r = `<div class="g-label">${label}</div>`;
      for (let q = 0; q < nQ; q++) r += `<div class="g-cell" data-q="${q}" data-r="${ri}"></div>`;
      return { html: r, content, ri };
    };

    const rows = [];
    T.workpackages.forEach((wp) => {
      rows.push(row(`<b>${esc(wp.id)}</b> · ${esc(wp.title)}`, "wp", null));
      wp.tasks.forEach((t) => {
        if (t.markers) rows.push(row(`${esc(t.id)} ${esc(t.title)}`, "", { markers: T.field_markers }));
        else rows.push(row(`${esc(t.id)} ${esc(t.title)}`, "", { bar: bar(t.start, t.end, t.who) }));
      });
    });
    rows.push(row("<b>Team</b>", "wp", null));
    T.staff.forEach((s) => rows.push(row(esc(T.people[s.id].label), "", { bar: bar(s.start, s.end, [s.id]) })));

    g.innerHTML = html + rows.map((r) => r.html).join("");

    // Place bars & markers: each row = 1 label + nQ cells, after 2 header rows.
    const cells = g.querySelectorAll(".g-cell");
    rows.forEach((r) => {
      if (!r.content) return;
      const rowCells = Array.from(g.querySelectorAll(`.g-cell[data-r="${r.ri}"]`));
      if (r.content.bar) {
        const { a, b, bg } = r.content.bar;
        const el = document.createElement("div");
        el.className = "g-bar";
        el.style.background = bg;
        el.style.left = "2px";
        el.style.width = `calc(${(b - a) * 100}% - 4px)`;
        rowCells[a].appendChild(el);
      }
      if (r.content.markers) {
        r.content.markers.forEach((m) => {
          const i = qIndex(m.quarter, start);
          if (i < 0 || i >= nQ) return;
          const el = document.createElement("span");
          el.className = `g-marker ${m.type}`;
          el.style.left = "50%";
          el.title = `${m.quarter}: ${m.type === "extended" ? "extended glider campaign" : m.type + " fieldwork"}`;
          rowCells[i].appendChild(el);
        });
      }
    });

    // "Today" line
    const now = new Date();
    const qNow = (now.getFullYear() - y0) * 4 + Math.floor(now.getMonth() / 3) - (+start.slice(6) - 1);
    const frac = (now.getMonth() % 3 + now.getDate() / 31) / 3;
    if (qNow >= 0 && qNow < nQ) {
      Array.from(cells).filter((c) => +c.dataset.q === qNow).forEach((c) => {
        const l = document.createElement("div");
        l.className = "g-today"; l.style.left = `${frac * 100}%`; c.appendChild(l);
      });
      const lt = $("#legend-today"); if (lt) lt.hidden = false;
    }
    const note = $("#timeline-note"); if (note) note.textContent = T.project.note || "";

    // Legend people colours
    const lp = $("#legend-people");
    if (lp) lp.innerHTML = Object.values(T.people).map((p) => `<span><i style="background:${p.colour}"></i>${esc(p.label)}</span>`).join("");

    // Fieldwork list
    const fw = $("#fieldwork");
    if (fw) {
      fw.innerHTML = T.fieldwork.map((f) => {
        let st = f.status;
        const e = parseDate(f.end);
        if (st !== "completed" && e && new Date(e.getFullYear(), e.getMonth() + 1, 0) < now && st === "scheduled") st = "completed";
        return `<li class="event${st === "completed" ? " is-past" : ""}"><div class="when">${esc(f.when)}<div class="muted small" style="font-weight:400">${esc(f.region)}</div></div>
          <div><h3>${esc(f.title)}</h3><p>${esc(f.description)}</p><p class="small" style="margin-top:6px"><b>Platforms:</b> ${esc(f.platforms)}</p></div>
          <span class="status ${esc(st)}">${esc(st)}</span></li>`;
      }).join("");
    }

    // Conferences
    const cf = $("#conferences");
    if (cf) {
      const conf = T.conferences.slice().sort((a, b) => (a.start > b.start ? 1 : -1));
      cf.innerHTML = conf.map((c) => {
        const s = parseDate(c.start), e = parseDate(c.end) || (c.start.length === 7 ? new Date(s.getFullYear(), s.getMonth() + 1, 0) : s);
        let st = c.cancelled ? "cancelled" : e < now ? "past" : s <= now ? "ongoing" : (c.tbc ? "planned" : "confirmed");
        const when = c.tbc ? `${fmtDate(c.start, false)}<div class="muted small" style="font-weight:400">dates TBC</div>` : fmtRange(c.start, c.end);
        const pres = c.presentations ? `<p class="small" style="margin-top:6px">${md(c.presentations).replace(/^<p>|<\/p>$/g, "")}</p>` : "";
        return `<li class="event${st === "past" ? " is-past" : ""}"><div class="when">${when}</div>
          <div><h3>${c.url ? `<a href="${esc(c.url)}" target="_blank" rel="noopener">${esc(c.name)}</a>` : esc(c.name)}</h3><p>${esc(c.location)}</p>${pres}</div>
          <span class="status ${st}">${st}</span></li>`;
      }).join("");
    }
  }

  renderNews();
  renderTeam().catch(console.error);
  renderTimeline().catch(console.error);
})();
