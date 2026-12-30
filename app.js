// SQU Staff Club Football Cup 2026 — premium single-page site.
// Data: data.json. Every number (scores, standings, scorers, stats) is computed by kit.js.
{
  const K = window.K;
  const app = document.getElementById("app");
  const FAV_KEY = "squ-cup:favorite-team";
  const RM = matchMedia("(prefers-reduced-motion: reduce)");
  document.documentElement.classList.add("js");
  let S = null, V = null, lastJson = "", prevScores = new Map(), lastRoute = null;
  const ui = { show: "all", team: "", group: "", round: "", day: "", standGroup: "", homeGroup: "", homeDay: "", teamGroup: "", mcTab: "events" };

  // ================================================================ helpers
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  // photos: files in img/, or Google Drive files (shared "anyone with the link") given as "drive:<id>"
  const DRIVE = (id, w = 1600) => `https://lh3.googleusercontent.com/d/${id}=w${w}`;
  const img = (u, w = 1600) => {
    if (typeof u !== "string") return null;
    const m = /^drive:([\w-]{20,})$/.exec(u); if (m) return DRIVE(m[1], w);
    return /^(img\/[\w.\-]+|\/_blob\/[\w\-]+)$/.test(u) ? u : null;
  };
  const https = (u) => (typeof u === "string" && /^https:\/\//.test(u) ? u : null);
  const fav = () => { try { return localStorage.getItem(FAV_KEY); } catch { return null; } };
  const setFav = (id) => { try { id ? localStorage.setItem(FAV_KEY, id) : localStorage.removeItem(FAV_KEY); } catch {} };
  const ar = (n, one, two, few, many) => (n === 1 ? one : n === 2 ? two : n >= 3 && n <= 10 ? `${n} ${few}` : `${n} ${many}`);
  const regOpen = () => { const t = S.tournament; const d = K.daysUntil(t.registration_deadline); return t.registration_open && https(t.registration_url) && (d == null || d >= 0); };

  const P = {
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/>',
    ball: '<circle cx="12" cy="12" r="9"/><path d="m12 7 4 3-1.5 4.5h-5L8 10z"/><path d="M12 7V3.5M16 10l3.5-1.5M14.5 14.5l2 3.5M9.5 14.5l-2 3.5M8 10 4.5 8.5"/>',
    table: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M3 14h18M9 9v11"/>',
    shield: '<path d="M12 3 4 6v6c0 4.5 3.4 7.9 8 9 4.6-1.1 8-4.5 8-9V6z"/>',
    trophy: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>',
    news: '<rect x="3" y="4" width="14" height="16" rx="2"/><path d="M17 8h3v10a2 2 0 0 1-2 2M7 8h6M7 12h6M7 16h4"/>',
    dots: '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
    star: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z"/>',
    pin: '<path d="M12 21s7-6.1 7-11.5A7 7 0 0 0 5 9.5C5 14.9 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    arrow: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    chev: '<path d="m15 6-6 6 6 6"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6.5 6.5 0 0 1 3.5 6"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.01"/>',
    share: '<path d="M12 15V3M7 8l5-5 5 5"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/>',
    cam: '<path d="M4 8h3l1.5-2.5h7L17 8h3v11H4z"/><circle cx="12" cy="13.5" r="3.5"/>',
    coach: '<path d="M3 4h18v12H3z"/><path d="M8 20h8M12 16v4"/><circle cx="8" cy="9" r="1.6"/><path d="M14 8l3 3m0-3-3 3"/><path d="M9.5 9.5 13 11" stroke-dasharray="1.5 2"/>',
    clip: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 3h6v3H9zM8.5 11h7M8.5 15h5"/>',
    whistle: '<circle cx="9" cy="14" r="5"/><path d="M13 11h8v4h-5"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
  };
  const ic = (n, cls = "", filled = false) => `<svg class="${cls}" viewBox="0 0 24 24" fill="${filled ? "currentColor" : "none"}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]}</svg>`;
  const WA = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 2.9 2.9 0 0 0-.9 2.2 5 5 0 0 0 1 2.7 11.5 11.5 0 0 0 4.4 3.9c1.6.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.6-.3z"/></svg>';
  const cardIc = (c) => `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="3" width="11" height="17" rx="2" fill="${c === "yellow" ? "#EAB308" : "#DC2626"}" transform="rotate(10 12 12)"/></svg>`;
  const ballIc = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#fff" stroke="#0C1F17" stroke-width="1.4"/><path d="m12 7.2 4.2 3-1.6 4.9H9.4L7.8 10.2z" fill="#0C1F17"/><path d="M12 7.2V2.5M16.2 10.2l4.4-1.4M14.6 15.1l2.7 3.8M9.4 15.1l-2.7 3.8M7.8 10.2 3.4 8.8" stroke="#0C1F17" stroke-width="1.3"/></svg>';

  // ================================================================ view model
  function makeView() {
    const teamById = new Map(S.teams.map((t) => [t.id, t]));
    const groupById = new Map(S.groups.map((g) => [g.id, g]));
    const playerById = new Map(S.players.map((p) => [p.id, p]));
    const byMatch = K.eventsByMatch(S.events);
    const score = (m) => (!m._auto && K.isScoreVisible(m) ? K.scoreOf(m, byMatch.get(m.id) || []) : null);
    const side = (m, home) => {
      const team = teamById.get((home ? m.home_team_id : m.away_team_id) || "");
      return { team, label: team ? team.name_ar : (home ? m.home_placeholder : m.away_placeholder) || "يُحدد لاحقًا" };
    };
    const sorted = [...S.matches].sort((a, b) => (a.kickoff_at || "9999").localeCompare(b.kickoff_at || "9999") || (a.match_no || 0) - (b.match_no || 0));
    return {
      teamById, groupById, playerById, byMatch, score, side, sorted,
      live: sorted.filter((m) => m.status === "live"),
      upcoming: sorted.filter((m) => m.status === "scheduled" || m.status === "postponed"),
      results: sorted.filter((m) => m.status === "finished" && m.result_published).reverse(),
      tables: K.computeStandings(S),
      scorers: K.computeScorers(S),
    };
  }
  const stageOf = (m) => (m.group_id ? V.groupById.get(m.group_id)?.name || "" : K.STAGE_LABELS[m.stage]) + (m.round ? ` · الجولة ${m.round}` : "");

  // ================================================================ crests & colours
  const PAL = ["#0F5236", "#1E3A5F", "#7B1E1E", "#A8811A", "#5B2C6F", "#155E75", "#7B341E", "#3F6212", "#1F4E79", "#6B2737"];
  const hash = (s) => { let h = 0; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };
  const okHex = (c) => (typeof c === "string" && /^#[0-9a-fA-F]{6}$/.test(c) ? c : null);
  const lum = (hex) => { const n = parseInt(hex.slice(1), 16); const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  const onC = (hex) => (lum(hex) > 0.42 ? "#0C1F17" : "#FFFFFF");
  const colours = (t) => { const c1 = okHex(t && t.color) || PAL[hash((t && t.id) || "x") % PAL.length]; let c2 = okHex(t && t.color2) || "#D9B45F"; if (c2.toLowerCase() === c1.toLowerCase()) c2 = "#FFFFFF"; return [c1, c2]; };
  let uid = 0;
  // ---- people: no photos or positions yet, so each player is shown with a kit in his team's colours
  function splitName(n) { const w = String(n || "").trim().split(/\s+/); return [w[0] || "", w.slice(1).join(" ")]; }
  function pkit(team, num, size = 56) {
    const [c1, c2] = team ? colours(team) : ["#0F5236", "#D9B45F"];
    const ink = onC(c1), em = team ? EMBLEMS[team.emblem] : null;
    const mid = num != null && num !== "" ? `<text x="24" y="33" text-anchor="middle" font-size="15" font-weight="900" fill="${ink}" font-family="Tajawal, sans-serif">${esc(num)}</text>`
      : em ? `<g transform="translate(16.5 17.5) scale(.62)" fill="none" stroke="${ink}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" opacity=".9">${em.replace(/data-f/g, `fill="${ink}" fill-opacity=".25"`)}</g>` : "";
    return `<svg class="kit" viewBox="0 0 48 48" width="${size}" height="${size}" aria-hidden="true"><path d="M17 5.5 8 9.5 2.5 20.5l7 3.5 2.5-4.2V43h24V19.8l2.5 4.2 7-3.5L40 9.5l-9-4c-.9 2.9-3.6 4.8-7 4.8s-6.1-1.9-7-4.8z" fill="${c1}" stroke="${c2}" stroke-width="1.6" stroke-linejoin="round"/><path d="M17 5.5c.9 2.9 3.6 4.8 7 4.8s6.1-1.9 7-4.8" fill="none" stroke="${c2}" stroke-width="2.4"/><path d="M9.5 24 12 19.8M38.5 24 36 19.8" stroke="${c2}" stroke-width="1.6"/>${mid}</svg>`;
  }
  const ROLE_IC = { "المدرب": "coach", "مساعد المدرب": "coach", "الإداري": "clip" };
  function teamStaff(team) { return team.staff && team.staff.length ? team.staff : [team.coach_name && { role: "المدرب", name: team.coach_name }, team.manager_name && { role: "الإداري", name: team.manager_name }].filter(Boolean); }
  function teamPlayers(id) { return S.players.filter((p) => p.team_id === id && p.is_public).sort((a, b) => (a.shirt_number ?? 999) - (b.shirt_number ?? 999) || (a.order ?? 999) - (b.order ?? 999)); }
  function roster(team) {
    const players = teamPlayers(team.id), staff = teamStaff(team);
    const goals = new Map(V.scorers.map((x) => [x.player.id, x.goals]));
    const [c1] = colours(team);
    if (!players.length && !staff.length) return `<section class="roster sr"><h2 class="h3">قائمة الفريق</h2>${empty("تُنشر قائمة اللاعبين بعد اعتمادها", "", "users")}</section>`;
    return `<section class="roster" style="--tc:${c1}">
      <div class="roster-h sr"><div><span class="kicker-line"></span><h2>قائمة الفريق</h2></div>
        <div class="roster-n"><span>${ar(players.length, "لاعب واحد", "لاعبان", "لاعبين", "لاعبًا")}</span>${staff.length ? `<span>${staff.length === 1 ? "إداري واحد" : `${staff.length} في الجهاز الفني والإداري`}</span>` : ""}</div></div>
      ${staff.length ? `<div class="staffg">${staff.map((x, i) => `<div class="stf sr" style="--d:${i * 70}ms"><span class="stf-ic">${ic(ROLE_IC[x.role] || "users")}</span><span><small>${esc(x.role)}</small><b>${esc(x.name)}</b></span></div>`).join("")}</div>` : ""}
      ${players.length ? `<div class="pgrid">${players.map((p, i) => { const [f, rest] = splitName(p.name_ar); const g = goals.get(p.id); return `<a class="pcard sr" style="--d:${(i % 8) * 45}ms" href="#player-${esc(p.id)}"><span class="pk">${pkit(team, p.shirt_number, 46)}</span><span class="pn"><b>${esc(f)}</b>${rest ? `<small>${esc(rest)}</small>` : ""}</span>${g ? `<span class="pg" title="أهداف">${ic("ball")}<b class="num">${g}</b></span>` : ""}</a>`; }).join("")}</div>` : empty("تُنشر قائمة اللاعبين بعد اعتمادها", "", "users")}
    </section>`;
  }

  // team emblems: one simple symbol per team, drawn on a 24×24 grid inside the shield
  const EMBLEMS = {
    castle: '<path data-f d="M4 21V9.5l2-1V5h2.5v2h2V5h3v2h2V5H18v3.5l2 1V21z"/><path d="M10 21v-3.5a2 2 0 0 1 4 0V21"/>',
    diamond: '<path data-f d="M6.5 3.5h11l4 5.5L12 20.5 2.5 9z"/><path d="M2.5 9h19M12 20.5 8.5 9l1.8-5.5M12 20.5 15.5 9l-1.8-5.5"/>',
    pulse: '<path data-f d="M12 20.5 4.6 13.2A5 5 0 0 1 12 6.6a5 5 0 0 1 7.4 6.6z"/><path d="M3 12.5h5l1.6-3 3 5.5 1.7-2.5H21"/>',
    crown: '<path data-f d="M3 17.5 4.5 7.5l4.5 4.5 3-6.5 3 6.5 4.5-4.5 1.5 10z"/><path d="M3.5 21h17"/>',
    star: '<path data-f d="M12 2.8l2.9 5.9 6.4.9-4.6 4.5 1.1 6.4L12 17.5l-5.8 3 1.1-6.4-4.6-4.5 6.4-.9z"/>',
    sun: '<circle data-f cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/>',
    bolt: '<path data-f d="M13.5 2.5 4 13.8h7.2l-1 7.7 9.5-11.3h-7.2z"/>',
    book: '<path data-f d="M2.5 5h6a3.5 3.5 0 0 1 3.5 3.5V20a2.8 2.8 0 0 0-2.8-2.4H2.5zM21.5 5h-6A3.5 3.5 0 0 0 12 8.5V20a2.8 2.8 0 0 1 2.8-2.4h6.7z"/>',
    flame: '<path data-f d="M12 21.5a6.8 6.8 0 0 1-6.8-6.8c0-2.2 1-3.9 2.2-5 .2 1.8 1.1 2.9 2.3 3 .2-3.7 1.6-7 4.6-9.7.3 3.2 1.7 5 3 6.6a7.6 7.6 0 0 1 1.5 5.1 6.8 6.8 0 0 1-6.8 6.8z"/>',
    leaf: '<path data-f d="M5 19c0-8 5-13.5 15.5-14.5C20.5 14 15 19 7.5 19z"/><path d="M3 21.5c3-4.5 6.5-8 11-11"/>',
    gear: '<path data-f d="M10.3 2.5h3.4l.5 2.6 1.9.8 2.2-1.5 2.4 2.4-1.5 2.2.8 1.9 2.5.4v3.4l-2.5.5-.8 1.9 1.5 2.2-2.4 2.4-2.2-1.5-1.9.8-.5 2.5h-3.4l-.5-2.5-1.9-.8-2.2 1.5-2.4-2.4 1.5-2.2-.8-1.9-2.5-.5v-3.4l2.5-.4.8-1.9-1.5-2.2 2.4-2.4 2.2 1.5 1.9-.8z"/><circle cx="12" cy="12" r="3"/>',
    wave: '<path data-f d="M2.5 14c2.4 0 2.4-2 4.75-2s2.4 2 4.75 2 2.4-2 4.75-2 2.4 2 4.75 2v6.5h-19z"/><path d="M2.5 8.5c2.4 0 2.4-2 4.75-2s2.4 2 4.75 2 2.4-2 4.75-2 2.4 2 4.75 2"/>',
  };
  const EMBLEM_KEYS = Object.keys(EMBLEMS);
  function hashStr(s) { let h = 0; for (const ch of s) h = (h * 31 + ch.codePointAt(0)) >>> 0; return h; }

  function crest(team, size = 44, vt = "", label = "") {
    const st = `width:${size}px;height:${size}px${vt ? `;view-transition-name:${vt}` : ""}`;
    if (team && img(team.logo_url)) return `<span class="crest" style="${st}"><img src="${esc(img(team.logo_url))}" alt="" loading="lazy"></span>`;
    if (!team) return `<span class="crest" style="${st}"><svg viewBox="0 0 48 56" aria-hidden="true"><path d="M24 2 4 9v17c0 13 8.6 23.6 20 28 11.4-4.4 20-15 20-28V9z" fill="rgba(255,255,255,.08)" stroke="rgba(255,255,255,.35)" stroke-width="1.5" stroke-dasharray="4 3"/><text x="24" y="34" text-anchor="middle" font-size="18" font-weight="800" fill="rgba(255,255,255,.6)" font-family="Tajawal">؟</text></svg></span>`;
    const [c1, c2] = colours(team);
    const id = "cg" + ++uid;
    const ink = onC(c1);
    const em = EMBLEMS[team.emblem] || EMBLEMS[EMBLEM_KEYS[hashStr(team.id || team.name_ar || "") % EMBLEM_KEYS.length]];
    let inner;
    if (em) inner = `<g transform="translate(10.2 18.6) scale(1.15)" fill="none" stroke="${ink}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${em.replace(/data-f/g, `fill="${ink}" fill-opacity=".28"`)}</g>`;
    else { const letter = team.mark || K.initials(team.name_ar || label); inner = `<text x="24" y="37" text-anchor="middle" font-size="16" font-weight="900" fill="${ink}" font-family="Tajawal, sans-serif">${esc(letter)}</text>`; }
    return `<span class="crest" style="${st}" aria-hidden="true"><svg viewBox="0 0 48 56"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c1}" stop-opacity=".78"/></linearGradient></defs>
      <path d="M24 2 4 9v17c0 13 8.6 23.6 20 28 11.4-4.4 20-15 20-28V9z" fill="url(#${id})" stroke="${c2}" stroke-width="2.4"/>
      <path d="M24 6.5 8 12.2v3.3l16-5.7 16 5.7v-3.3z" fill="${c2}" opacity=".9"/>
      ${inner}</svg></span>`;
  }

  // ================================================================ drawn art
  function stadiumArt() {
    const towers = [140, 470, 1130, 1460].map((x, i) => `<g><path d="M${x} 470 L${x + (i < 2 ? 6 : -6)} 150" stroke="#0B3A28" stroke-width="7"/><rect x="${x - 46}" y="112" width="92" height="44" rx="6" fill="#0D4430"/><g fill="#FFF8E0">${[0, 1, 2, 3].map((k) => `<rect x="${x - 38 + k * 20}" y="120" width="14" height="12" rx="2"/><rect x="${x - 38 + k * 20}" y="137" width="14" height="12" rx="2"/>`).join("")}</g><circle cx="${x}" cy="134" r="150" fill="url(#flg)"/></g>`).join("");
    const cones = [140, 470, 1130, 1460].map((x) => `<path d="M${x - 40} 140 L${x < 800 ? x + 520 : x - 900} 900 L${x < 800 ? x + 900 : x - 520} 900 L${x + 40} 140Z" fill="url(#cone)"/>`).join("");
    let crowd = "";
    for (let r = 0; r < 7; r++) for (let c = 0; c < 72; c++) { const x = 10 + c * 22 + (r % 2) * 11, y = 392 + r * 14; const k = hash(`${r}-${c}`) % 9; crowd += `<circle cx="${x}" cy="${y}" r="3.2" fill="${["#0F5236", "#D9B45F", "#E8EFE9", "#0B3A28", "#145F3E", "#F1D78D", "#1A6B47", "#09301F", "#C5D7CC"][k]}" opacity="${0.18 + (k % 4) * 0.08}"/>`; }
    return `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs>
      <radialGradient id="flg"><stop offset="0" stop-color="#FFF6D6" stop-opacity=".75"/><stop offset=".25" stop-color="#F1D78D" stop-opacity=".25"/><stop offset="1" stop-color="#F1D78D" stop-opacity="0"/></radialGradient>
      <linearGradient id="cone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF6D6" stop-opacity=".14"/><stop offset="1" stop-color="#FFF6D6" stop-opacity="0"/></linearGradient>
      <linearGradient id="stand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0A3826"/><stop offset="1" stop-color="#031A13"/></linearGradient></defs>
      <g data-depth=".35">${cones}</g>
      <g data-depth=".25">${towers}</g>
      <g data-depth=".15"><path d="M0 380 Q800 330 1600 380 L1600 520 L0 520Z" fill="url(#stand)"/>${crowd}<path d="M0 380 Q800 330 1600 380" fill="none" stroke="#D9B45F" stroke-opacity=".35" stroke-width="2"/></g></svg>`;
  }
  const pitchSvg = () => `<svg viewBox="0 0 1050 680" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="pg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0E5A3B"/><stop offset="1" stop-color="#0B4A31"/></linearGradient></defs>
    <rect width="1050" height="680" fill="url(#pg)"/><g fill="#ffffff" opacity=".045">${Array.from({ length: 10 }, (_, i) => `<rect x="${i * 105}" width="52" height="680"/>`).join("")}</g>
    <g fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="4"><rect x="30" y="30" width="990" height="620"/><path d="M525 30v620"/><circle cx="525" cy="340" r="92"/><rect x="30" y="160" width="165" height="360"/><rect x="855" y="160" width="165" height="360"/><rect x="30" y="250" width="56" height="180"/><rect x="964" y="250" width="56" height="180"/></g><circle cx="525" cy="340" r="6" fill="#fff" opacity=".8"/></svg>`;
  const ballSvg = `<svg viewBox="0 0 100 100" aria-hidden="true"><defs><radialGradient id="bs" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".7" stop-color="#E6ECE6"/><stop offset="1" stop-color="#B9C6BD"/></radialGradient></defs>
    <circle cx="50" cy="50" r="46" fill="url(#bs)"/><g fill="#0C1F17"><path d="m50 30 14 10-5 16H41l-5-16z"/><path d="M50 4v8l-9 5-10-6a46 46 0 0 1 19-7zM90 34l-8 4-3 11 7 9a46 46 0 0 0 4-24zM10 34a46 46 0 0 0 4 24l7-9-3-11zM30 88l4-10 11-1 6 8a46 46 0 0 1-21 3zM70 88a46 46 0 0 1-21 3l6-8 11 1z" opacity=".9"/></g>
    <g stroke="#0C1F17" stroke-width="2" opacity=".5"><path d="M50 30V12M64 40l15-3M59 56l9 13M41 56l-9 13M36 40l-15-3"/></g></svg>`;
  function coverArt(seed, label) {
    const k = hash(String(seed));
    const hue = ["#0B5236", "#073E2A", "#0E5A3B", "#11683F"][k % 4];
    const ang = (k % 30) - 15;
    return `<svg viewBox="0 0 800 450" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><radialGradient id="cv${k}" cx="${30 + (k % 40)}%" cy="20%" r="90%"><stop offset="0" stop-color="#F1D78D" stop-opacity=".55"/><stop offset=".35" stop-color="${hue}"/><stop offset="1" stop-color="#031A13"/></radialGradient></defs>
      <rect width="800" height="450" fill="url(#cv${k})"/><g transform="rotate(${ang} 400 225)" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width="3"><rect x="-100" y="60" width="1000" height="330"/><path d="M400 60v330"/><circle cx="400" cy="225" r="70"/><rect x="-100" y="140" width="180" height="170"/><rect x="720" y="140" width="180" height="170"/></g>
      <g transform="translate(${560 + (k % 120)} ${250 + (k % 60)}) scale(1.6)" opacity=".95"><circle r="40" fill="#fff" opacity=".07"/></g>
      <text x="${740}" y="410" text-anchor="end" font-family="Tajawal,Tajawal" font-weight="800" font-size="96" fill="#fff" fill-opacity=".08">${esc(label || "2026")}</text></svg>`;
  }

  // ================================================================ components
  function status(m, light = false) {
    const s = m.status;
    if (s === "live") return m._auto ? '<span class="st st-live">جارية الآن</span>' : '<span class="st st-live">مباشر</span>';
    if (s === "finished" && m._auto) return '<span class="st st-pending">بانتظار النتيجة</span>';
    if (s === "finished") return m.result_published ? '<span class="st st-ft">انتهت</span>' : '<span class="st st-pending">قيد الاعتماد</span>';
    if (s === "postponed") return '<span class="st st-post">مؤجلة</span>';
    if (s === "cancelled") return '<span class="st st-can">ملغاة</span>';
    return '<span class="st st-up">لم تبدأ</span>';
  }
  const vtName = (m, home) => { const id = home ? m.home_team_id : m.away_team_id; return id ? `crest-${id}` : ""; };
  function scoreHtml(m, s, cls = "score") {
    const key = m.id, prev = prevScores.get(key), now = s ? `${s.home}-${s.away}` : "";
    const rolled = prev != null && now && prev !== now;
    return `<div class="${cls}" dir="ltr"><span class="${rolled ? "roll" : ""}">${s.away}</span><i>–</i><span class="${rolled ? "roll" : ""}">${s.home}</span></div>`;
  }
  // In RTL the home team sits on the right; the score reads right-to-left too, so the home figure goes on the right.
  function matchCard(m, opts = {}) {
    const h = V.side(m, true), a = V.side(m, false), s = V.score(m), f = fav();
    const isFav = f && (m.home_team_id === f || m.away_team_id === f);
    const won = (home) => s && m.status === "finished" && (home ? s.home > s.away : s.away > s.home);
    const mid = s
      ? scoreHtml(m, s) + (m.home_pens != null && m.status === "finished" ? `<div class="pens">ترجيح ${m.home_pens}–${m.away_pens}</div>` : "")
      : `<div class="time">${m.kickoff_at ? esc(K.fmtTime(m.kickoff_at)) : "—"}</div><div class="date">${m.kickoff_at ? esc(K.fmtShortDate(m.kickoff_at)) : "يُحدد لاحقًا"}</div>`;
    return `<a href="#match-${esc(m.id)}" class="mcard ${m.status === "live" ? "live" : ""} ${isFav ? "fav" : ""} ${m.status === "cancelled" ? "cancelled" : ""} ${opts.cls || ""}" data-vt-link>
      <div class="top"><span>${esc(stageOf(m))}</span>${status(m)}</div>
      <div class="row"><div class="tm ${won(true) ? "won" : ""}">${crest(h.team, 48, "", h.label)}<b>${esc(h.label)}</b></div>
        <div class="mid">${mid}</div>
        <div class="tm ${won(false) ? "won" : ""}">${crest(a.team, 48, "", a.label)}<b>${esc(a.label)}</b></div></div>
      <div class="mfoot"><span>${s && m.kickoff_at ? esc(K.fmtShortDate(m.kickoff_at)) + " · " : ""}${esc(m.venue || "")}</span>${ic("arrow")}</div></a>`;
  }
  function fixtureRow(m) {
    const h = V.side(m, true), a = V.side(m, false);
    return `<a href="#match-${esc(m.id)}" class="frow" data-vt-link><div class="t">${m.kickoff_at ? esc(K.fmtTime(m.kickoff_at)) : "—"}<small>${esc(m.venue || "")}</small></div>
      <div class="side">${crest(h.team, 34, "", h.label)}<span>${esc(h.label)}</span></div><span class="vs">${m.status === "postponed" ? "مؤجلة" : "×"}</span>
      <div class="side a">${crest(a.team, 34, "", a.label)}<span>${esc(a.label)}</span></div></a>`;
  }
  function seg(name, items, current) {
    return `<div class="seg" role="tablist" data-seg="${name}">${items.map(([k, l]) => `<button type="button" role="tab" data-segv="${esc(k)}" aria-selected="${current === k}">${/^المجموعة /.test(l) ? `<span class="seg-lg">المجموعة </span>${esc(l.slice(9))}` : esc(l)}</button>`).join("")}<span class="thumb"></span></div>`;
  }
  function standingsTable(tb, compact = false) {
    const q = S.tournament.qualifiers_per_group, f = fav();
    const rows = tb.rows.map((r, idx) => {
      const qual = tb.played > 0 && r.position <= q;
      const first = tb.played > 0 && r.position === 1;
      return `<tr class="r ${qual ? "q" : ""} ${first ? "first" : ""} ${f === r.team.id ? "fav" : ""}" data-flip="${esc(r.team.id)}">
        <td><span class="pos">${tb.played ? r.position : idx + 1}</span></td>
        <td><a class="tn" href="#team-${esc(r.team.id)}" data-vt-link>${crest(r.team, 30)}<span>${esc(r.team.name_ar)}</span>${r.tiedUnresolved ? '<span style="color:var(--gold-d)">*</span>' : ""}</a></td>
        <td class="n">${r.p}</td>
        ${compact ? "" : `<td class="n hm">${r.w}</td><td class="n hm">${r.d}</td><td class="n hm">${r.l}</td><td class="n hd">${r.gf}</td><td class="n hd">${r.ga}</td>`}
        <td class="n" dir="ltr">${r.gd > 0 ? "+" + r.gd : r.gd}</td>
        <td class="pts"><b>${r.pts}</b></td>
        ${compact ? "" : `<td class="hd"><div class="form">${r.form.map((x) => `<i class="${x}">${{ W: "ف", D: "ت", L: "خ" }[x]}</i>`).join("")}</div></td>`}</tr>`;
    }).join("");
    return `<table class="stable"><thead><tr><th>#</th><th>الفريق</th><th>لعب</th>${compact ? "" : '<th class="hm">ف</th><th class="hm">ت</th><th class="hm">خ</th><th class="hd">له</th><th class="hd">عليه</th>'}<th>±</th><th>نقاط</th>${compact ? "" : '<th class="hd">آخر 5</th>'}</tr></thead><tbody>${rows}</tbody></table>`;
  }
  function podium(list) {
    if (!list.length) return "";
    const order = [list[1], list[0], list[2]];
    const cls = ["p2", "p1", "p3"];
    return `<div class="podium">${order.map((s, i) => s ? `<a href="#player-${esc(s.player.id)}" class="pod ${cls[i]} sr" style="--d:${[120, 0, 220][i]}ms"><span class="rk">${s.rank}</span>
      <span class="av">${img(s.player.photo_url) && s.player.photo_consent ? `<img src="${esc(img(s.player.photo_url))}" alt="">` : crest(s.team, i === 1 ? 64 : 48)}</span>
      <span class="g" data-count="${s.goals}">${s.goals}</span><span class="gl">${s.goals === 1 ? "هدف" : s.goals === 2 ? "هدفان" : s.goals <= 10 ? "أهداف" : "هدفًا"}</span>
      <span class="nm">${esc(s.player.name_ar)}</span><span class="tmn">${esc(s.team?.name_ar || "")}</span></a>` : "<div></div>").join("")}</div>`;
  }
  function scorerRows(list, light = false) {
    return `<div class="slist ${light ? "light-list" : ""}">${list.map((s, i) => `<a href="#player-${esc(s.player.id)}" class="srow sr" style="--d:${i * 60}ms"><span class="r">${s.rank}</span>${crest(s.team, 36)}<span><b>${esc(s.player.name_ar)}</b><small>${esc(s.team?.name_ar || "")}${s.penalties ? ` · ${s.penalties} من ركلات جزاء` : ""}</small></span><span class="g" data-count="${s.goals}">${s.goals}</span></a>`).join("")}</div>`;
  }
  function teamCard(t, row, i = 0) {
    const [c1] = colours(t), f = fav();
    return `<a href="#team-${esc(t.id)}" class="tcard2 sr" style="--tc:${c1};--d:${(i % 4) * 70}ms" data-vt-link>${f === t.id ? `<span class="favstar">${ic("star", "", true)}</span>` : ""}
      ${crest(t, 76)}<h3>${esc(t.name_ar)}</h3><span class="gp">${esc(V.groupById.get(t.group_id)?.name || "لم تُحدد المجموعة")}${teamPlayers(t.id).length ? ` · ${ar(teamPlayers(t.id).length, "لاعب", "لاعبان", "لاعبين", "لاعبًا")}` : ""}</span>
      ${row && row.p ? `<span class="stats"><span>المركز<b>${row.position}</b></span><span>النقاط<b>${row.pts}</b></span></span>` : ""}<span class="go">استعرض الفريق ←</span></a>`;
  }
  function newsCategory(n) { return n.category || (n.is_pinned ? "إعلان" : "أخبار البطولة"); }
  function cover(n, i) { const c = img(n.cover_url); return c ? `<img src="${esc(c)}" alt="" loading="lazy">` : coverArt(n.id + i, "2026"); }
  const empty = (t, note, icon = "ball") => `<div class="empty sr"><div class="ic">${ic(icon)}</div><b>${esc(t)}</b>${note ? `<p>${esc(note)}</p>` : ""}</div>`;
  function shareBar(title, hashName) {
    const here = /^https?:$/.test(location.protocol) && !/^(localhost|127\.)/.test(location.hostname) ? location.origin + location.pathname : "";
    const base = here || https(S.site_url), url = base ? `${base}#${hashName}` : "";
    return `<div class="share"><a class="btn btn-wa" href="https://wa.me/?text=${encodeURIComponent(url ? `${title}\n${url}` : title)}" target="_blank" rel="noopener noreferrer">${WA} مشاركة عبر واتساب</a>${url ? `<button type="button" class="btn btn-soft" data-copy="${esc(url)}">${ic("share")} <span>نسخ الرابط</span></button>` : ""}</div>`;
  }
  const secHead = (title, sub, more) => `<div class="sec-head sr"><div><span class="kicker-line"></span><h2>${esc(title)}</h2>${sub ? `<p>${esc(sub)}</p>` : ""}</div>${more || ""}</div>`;
  const moreLink = (href, l) => `<a class="more" href="${href}">${esc(l)} ${ic("arrow")}</a>`;
  const phero = (title, lead, extra = "") => `<section class="phero"><span class="glow"></span><div class="wrap"><h1><span class="reveal"><span>${esc(title)}</span></span></h1>${lead ? `<p class="lead seq" style="--d:.25s">${esc(lead)}</p>` : ""}${extra}</div></section>`;

  // ================================================================ HOME
  function pageHome() {
    const t = S.tournament;
    const toStart = K.daysUntil(t.start_date);
    const open = regOpen();
    const live = V.live[0];
    const feat = live || V.upcoming.find((m) => m.status === "scheduled") || null;
    let h = "";

    // ---- hero: real pitch photo, short headline, next match card in the empty side
    const heroCard = (() => {
      if (!feat) return "";
      const hh = V.side(feat, true), aa = V.side(feat, false), sc = V.score(feat);
      return `<a href="#match-${esc(feat.id)}" class="hx-card seq" style="--d:.7s" data-vt-link>
        <div class="hx-ct"><span>${live ? "المباراة الجارية" : "المباراة القادمة"}</span>${status(feat, true)}</div>
        <div class="hx-teams"><div class="tm">${crest(hh.team, 64, "", hh.label)}<b>${esc(hh.label)}</b></div>
          <div class="mid">${sc ? scoreHtml(feat, sc) : `<div class="time">${feat.kickoff_at ? esc(K.fmtTime(feat.kickoff_at)) : "—"}</div>`}<small>${feat.kickoff_at ? esc(K.fmtDate(feat.kickoff_at)) : ""}</small></div>
          <div class="tm">${crest(aa.team, 64, "", aa.label)}<b>${esc(aa.label)}</b></div></div>
        ${!sc && feat.kickoff_at ? `<div class="countdown" data-until="${esc(feat.actual_kickoff_at || feat.kickoff_at)}" aria-label="الوقت المتبقي على المباراة"></div>` : ""}
        <div class="hx-cf"><span>${ic("pin")}${esc(feat.venue || t.venue_ar || "")} · ${esc(stageOf(feat))}</span><span class="go">مركز المباراة ${ic("arrow")}</span></div></a>`;
    })();
    h += `<section class="hx" id="hero">
      <picture class="hx-bg" data-par=".18"><source media="(max-width: 760px)" srcset="img/hero-m.webp"><img src="img/hero.webp" alt="ملعب كرة قدم مضاء ليلًا" fetchpriority="high"></picture>
      <div class="hx-shade"></div>
      <div class="wrap hx-in">
        <div class="hx-copy">
          <p class="hx-kicker seq" style="--d:.2s">${esc(t.name_ar)}</p>
          <h1><span class="reveal" style="--d:.28s"><span>هنا تبدأ</span></span><span class="reveal" style="--d:.36s"><span class="g">حكاية المنافسة</span></span></h1>
          <div class="meta seq" style="--d:.5s">${t.start_date ? `<span class="chip-g">${ic("cal")}${esc(K.fmtDate(t.start_date, { year: "numeric" }))}</span>` : ""}${t.venue_ar ? `<span class="chip-g">${ic("pin")}${esc(t.venue_ar)}</span>` : ""}</div>
          <div class="ctas"><a class="btn btn-gold seq" style="--d:.6s" href="#matches">${ic("ball")} جدول المباريات</a><a class="btn btn-glass seq" style="--d:.66s" href="#standings">${ic("table")} الترتيب</a></div>
          ${open ? `<div class="reg seq" style="--d:.75s"><p>التسجيل مفتوح حتى <b>${esc(K.fmtDate(t.registration_deadline))}</b></p><a class="btn btn-gold btn-sm" href="${esc(t.registration_url)}" target="_blank" rel="noopener noreferrer">سجّل فريقك</a></div>` : ""}
        </div>
        ${heroCard}
      </div></section>`;

    // ---- 2 · latest results
    if (V.results.length) {
      h += `<section class="sec sec-dark"><div class="wrap">${secHead("آخر النتائج", "لا تُحتسب في الترتيب إلا النتائج المعتمدة.", `<div class="rail-btns"><button class="rbtn" type="button" data-rail="prev" aria-label="السابق">${ic("chev", "", false).replace("<svg", '<svg style="transform:scaleX(-1)"')}</button><button class="rbtn" type="button" data-rail="next" aria-label="التالي">${ic("chev")}</button></div>`)}
        <div class="rail" id="rail-results">${V.results.slice(0, 8).map((m, i) => `<div class="sr" style="--d:${i * 70}ms">${matchCard(m)}</div>`).join("")}</div>
        <div style="margin-top:10px">${moreLink("#matches", "كل النتائج")}</div></div></section>`;
    }

    // ---- 3 · upcoming fixtures
    h += `<section class="sec"><div class="wrap">${secHead("أيام البطولة", S.matches.length ? "اختر يومًا لعرض مبارياته، ثم اضغط على أي مباراة لعرض تفاصيلها." : "", S.matches.length ? moreLink("#matches", "الجدول الكامل") : "")}`;
    if (!S.matches.length) h += empty("جدول المباريات يُعلن بعد القرعة", "ستظهر هنا جميع المباريات ومواعيدها فور اعتماد الجدول.", "cal");
    else {
      const days = matchDays();
      if (!ui.homeDay || !days.some((d) => d.key === ui.homeDay)) ui.homeDay = (days.find((d) => d.upcoming) || days[days.length - 1]).key;
      h += `${dayStrip(days, ui.homeDay, "homeDay")}<div class="flist swap" id="home-day">${dayFixtures(ui.homeDay)}</div>`;
    }
    h += `</div></section>`;

    // ---- teams marquee
    if (S.teams.length) {
      const strip = S.teams.map((t) => `<a href="#team-${esc(t.id)}" class="mq-item" data-vt-link>${crest(t, 40)}<span>${esc(t.name_ar)}</span></a>`).join("");
      h += `<section class="mq" aria-label="الفرق المشاركة"><div class="mq-track">${strip}${strip.replace(/data-vt-link/g, 'aria-hidden="true" tabindex="-1"')}</div></section>`;
    }

    // ---- 4 · standings
    if (V.tables.length) {
      const gid = ui.homeGroup && V.tables.some((x) => x.groupId === ui.homeGroup) ? ui.homeGroup : V.tables[0].groupId;
      ui.homeGroup = gid;
      const tb = V.tables.find((x) => x.groupId === gid);
      h += `<section class="sec sec-paper"><div class="wrap">${secHead("ترتيب المجموعات", "يتحدث تلقائيًا بعد اعتماد كل نتيجة.", moreLink("#standings", "الترتيب الكامل"))}
        <div class="sr" style="margin-bottom:16px">${seg("homeGroup", V.tables.map((x) => [x.groupId, V.groupById.get(x.groupId)?.name || ""]), gid)}</div>
        <div class="tcard sr" id="home-table">${standingsTable(tb, true)}</div></div></section>`;
    }

    // ---- photo highlights (latest round)
    const lastR = (S.highlights || []).filter((r) => r.photos && r.photos.length).slice(-1)[0];
    if (lastR) h += `<section class="sec sec-dark"><div class="wrap">${secHead(`مقتطفات ${lastR.title}`, lastR.subtitle || "", moreLink("#gallery", "كل الصور"))}${bento(lastR.photos.filter((p) => p.kind !== "team").concat(lastR.photos.filter((p) => p.kind === "team")), 7)}</div></section>`;

    // ---- road to the final
    if (S.matches.some((m) => m.stage !== "group")) {
      h += `<section class="sec sec-dark"><div class="wrap">${secHead("الطريق إلى النهائي", "مرّر على أي مباراة لترى طريقها إلى النهائي.", moreLink("#bracket", "عرض المخطط كاملًا"))}${bracket()}</div></section>`;
    }

    // ---- 5 · scorers
    if (S.matches.length) {
      h += `<section class="sec sec-dark"><div class="wrap">${secHead("أفضل الهدافين", "", moreLink("#stats", "كل الهدافين"))}
        ${V.scorers.length ? `<div style="padding-top:22px">${podium(V.scorers.slice(0, 3))}</div>${V.scorers.length > 3 ? scorerRows(V.scorers.slice(3, 7)) : ""}` : empty("لم تُسجل أهداف بعد", "يظهر الهدافون هنا تلقائيًا بعد تسجيل الأهداف.", "trophy")}</div></section>`;
    }

    // ---- 6 · news & photos
    const news = [...S.news].sort((a, b) => Number(b.is_pinned) - Number(a.is_pinned) || (b.published_at || "").localeCompare(a.published_at || ""));
    if (news.length) {
      const [f0, ...rest] = news;
      h += `<section class="sec"><div class="wrap">${secHead("الأخبار والصور", "تقارير المباريات وإعلانات اللجنة المنظمة.", moreLink("#news", "كل الأخبار"))}
        <div class="ngrid"><a href="#news-${esc(f0.id)}" class="nfeat sr-img"><span class="cover">${cover(f0, 0)}</span><div class="txt"><span class="ncat"><em>${esc(newsCategory(f0))}</em>${f0.published_at ? esc(K.fmtDate(f0.published_at)) : ""}</span><h3>${esc(f0.title)}</h3>${f0.excerpt ? `<p>${esc(f0.excerpt)}</p>` : ""}</div></a>
          <div class="nside">${rest.slice(0, 3).map((n, i) => `<a href="#news-${esc(n.id)}" class="ncard sr" style="--d:${i * 80}ms"><span class="thumb"><span class="cover">${cover(n, i + 1)}</span></span><span><span class="ncat"><em>${esc(newsCategory(n))}</em></span><h4 style="margin-top:6px">${esc(n.title)}</h4><time>${n.published_at ? esc(K.fmtDate(n.published_at)) : ""}</time></span></a>`).join("")}</div></div>
        ${(S.highlights || []).some((r) => r.photos && r.photos.length) ? "" : galleryHtml(news.flatMap((n) => (n.images || []).map(img).filter(Boolean)).slice(0, 8))}</div></section>`;
    }

    // ---- 7 · tournament info & follow links
    h += `<section class="sec sec-paper" id="info"><div class="wrap">${secHead("معلومات البطولة", t.about_ar || "")}
      <div class="info-grid">${[
        ["cal", "الانطلاق", t.start_date ? K.fmtDate(t.start_date, { year: "numeric" }) : "يُعلن لاحقًا"],
        ["pin", "المكان", t.venue_ar || "—"],
        ["users", "تشكيل الفريق", "13 لاعبًا + مدرب + إداري"],
        ["clock", "المجموعات", t.draw_date_text || "تُعلن بعد القرعة"],
      ].map(([i, l, v], k) => `<div class="itile sr" style="--d:${k * 70}ms"><div class="ic">${ic(i)}</div><small>${l}</small><b>${esc(v)}</b></div>`).join("")}</div>
      ${open ? `<div class="reg-band sr"><div><h3>سجّل فريق قسمك</h3><p>آخر موعد ${esc(K.fmtDate(t.registration_deadline, { year: "numeric" }))}.</p></div><a class="btn btn-gold" href="${esc(t.registration_url)}" target="_blank" rel="noopener noreferrer">نموذج التسجيل ${ic("arrow")}</a></div>` : ""}
      ${(t.links || []).filter((l) => https(l.url)).length ? `<div class="share" style="margin-top:16px">${t.links.filter((l) => https(l.url)).map((l) => `<a class="btn btn-soft" href="${esc(l.url)}" target="_blank" rel="noopener noreferrer">${esc(l.label)}</a>`).join("")}</div>` : ""}
      <div class="maker sr" id="maker"><div><h3>${S.teams.length ? "بطاقة فريقك" : "صمّم قميص فريقك"}</h3><p class="d">${S.teams.length ? "اختر فريقك لترى بطاقته ومركزه ومباراته القادمة، أو صمّم قميصًا بألوان قسمك." : "اكتب اسم قسمك واختر الألوان لترى شكل فريقك في البطولة."}</p><div class="ctrl" id="maker-ctrl">${makerControls()}</div></div>
        <div class="badge-stage" id="badge-stage">${badgeCard()}</div></div>
    </div></section>`;
    return h;
  }

  // ---- highlights: photo picks per round
  function bento(photos, limit) {
    const list = limit ? photos.slice(0, limit) : photos;
    return `<div class="bento">${list.map((p, i) => `<button type="button" class="bt-${p.kind || "action"} ${i === 0 ? "lead" : ""} sr-img" style="--d:${(i % 6) * 60}ms" data-lb="${i}" data-src="${esc(img(p.src, 2000))}" aria-label="${esc(p.caption || `صورة ${i + 1}`)}"><img src="${esc(img(p.src, i === 0 ? 1400 : 800))}" alt="${esc(p.caption || "")}" loading="lazy">${p.caption ? `<span class="cap">${esc(p.caption)}</span>` : ""}</button>`).join("")}</div>`;
  }
  function pageGallery() {
    const rounds = (S.highlights || []).filter((r) => r.photos && r.photos.length).slice().reverse();
    let h = phero("المقتطفات", "أجمل لقطات البطولة من الملعب، جولة بجولة. اضغط على أي صورة لتكبيرها.");
    h += `<div class="wrap page">`;
    if (!rounds.length) h += empty("تُنشر الصور بعد كل جولة", "", "news");
    for (const r of rounds) h += `<section class="hl-round"><div class="hl-h sr"><div><span class="kicker-line"></span><h2>${esc(r.title)}</h2>${r.subtitle ? `<p>${esc(r.subtitle)}</p>` : ""}</div><span class="hl-n">${ar(r.photos.length, "صورة واحدة", "صورتان", "صور", "صورة")}</span></div>${bento(r.photos)}</section>`;
    return h + `</div>`;
  }

  function galleryHtml(list) {
    if (!list.length) return "";
    return `<div class="gallery">${list.map((src, i) => `<button type="button" data-lb="${i}" data-src="${esc(src)}" aria-label="عرض الصورة ${i + 1}"><img src="${esc(src.replace(/=w\d+$/, "=w600"))}" alt="" loading="lazy"></button>`).join("")}</div>`;
  }

  // ================================================================ team card maker
  const KITS = ["#0F5236", "#1E3A5F", "#7B1E1E", "#D9B45F", "#03170F", "#2B6CB0", "#E35D2F", "#FFFFFF"];
  const maker = { name: "فريق قسمي", c1: "#0F5236", c2: "#D9B45F", pattern: "stripes", no: "10", mode: "", team: null };
  function kit(c1, c2, pattern, no) {
    const id = "k" + ++uid, body = "M60 30 L85 22 Q100 36 115 22 L140 30 L142 178 L58 178 Z";
    const pat = pattern === "stripes" ? [70, 94, 118].map((x) => `<rect x="${x}" y="20" width="12" height="170" fill="${c2}"/>`).join("") : pattern === "halves" ? `<rect x="100" y="20" width="50" height="170" fill="${c2}"/>` : pattern === "band" ? `<rect x="50" y="70" width="110" height="22" fill="${c2}"/>` : "";
    return `<svg viewBox="0 0 200 200" role="img" aria-label="قميص الفريق"><defs><clipPath id="${id}"><path d="${body}"/></clipPath></defs><path d="M60 30 L22 58 L38 88 L58 78 Z" fill="${c2}"/><path d="M140 30 L178 58 L162 88 L142 78 Z" fill="${c2}"/><path d="${body}" fill="${c1}"/><g clip-path="url(#${id})">${pat}</g><path d="M85 22 Q100 40 115 22" fill="none" stroke="${c2}" stroke-width="7" stroke-linecap="round"/><text x="${pattern === "halves" ? 80 : 100}" y="138" text-anchor="middle" font-family="Tajawal, sans-serif" font-weight="800" font-size="46" fill="${onC(c1)}">${esc(no)}</text></svg>`;
  }
  function badgeCard() {
    if (!maker.mode) { maker.mode = S.teams.length ? "pick" : "make"; if (maker.mode === "pick") maker.team = (fav() && V.teamById.get(fav())) ? fav() : S.teams[0].id; }
    let title, c1, c2, pattern, no, foot;
    const team = maker.mode === "pick" && maker.team ? V.teamById.get(maker.team) : null;
    if (team) {
      [c1, c2] = colours(team); pattern = team.pattern || "plain"; no = ""; title = team.name_ar;
      const row = V.tables.flatMap((tb) => tb.rows).find((r) => r.team.id === team.id);
      const nx = V.sorted.find((m) => (m.home_team_id === team.id || m.away_team_id === team.id) && ["scheduled", "live"].includes(m.status));
      foot = `<div><b>${esc(V.groupById.get(team.group_id)?.name || "")}</b><span>${row && row.p ? `المركز ${row.position}` : "لم يلعب بعد"}</span>${nx && nx.kickoff_at ? `<span>القادمة: ${esc(K.fmtShortDate(nx.kickoff_at))}</span>` : ""}</div><div class="no">${row && row.p ? row.pts : "–"}</div>`;
    } else {
      c1 = maker.c1; c2 = maker.c2; pattern = maker.pattern; no = maker.no; title = maker.name.trim() || "فريق قسمي";
      foot = `<div><b>كأس موظفي الجامعة</b><span>بطاقة فريق · 2026</span></div><div class="no">${esc(no)}</div>`;
    }
    return `<div class="badge" id="badge" style="--c1:${c1};--on1:${onC(c1)}"><span class="hole"></span><div class="top"><p>نادي موظفي جامعة السلطان قابوس</p><h4>${esc(title)}</h4></div><div class="kit">${kit(c1, c2, pattern, no)}</div><div class="bf">${foot}</div></div>`;
  }
  function makerControls() {
    const sw = (key) => KITS.map((c) => `<button type="button" class="sw" style="--c:${c}" data-sw="${key}" data-c="${c}" aria-pressed="${maker[key] === c}" aria-label="لون"></button>`).join("");
    const tabs = S.teams.length ? `<div class="chips"><button type="button" class="chip2" data-mode="make" aria-pressed="${maker.mode === "make"}">صمّم قميصًا</button><button type="button" class="chip2" data-mode="pick" aria-pressed="${maker.mode === "pick"}">فرق البطولة</button></div>` : "";
    if (maker.mode === "pick" && S.teams.length) {
      return `${tabs}<div><span class="lbl">اختر فريقًا</span><div class="chips">${[...S.teams].sort((a, b) => a.name_ar.localeCompare(b.name_ar, "ar")).map((t) => `<button type="button" class="chip2" data-pick="${esc(t.id)}" aria-pressed="${maker.team === t.id}">${esc(t.name_ar)}</button>`).join("")}</div></div>
        ${maker.team ? `<div class="share"><button type="button" class="btn btn-dark btn-sm" data-fav="${esc(maker.team)}">${ic("star", "", fav() === maker.team)} ${fav() === maker.team ? "فريقك المفضل" : "اجعله فريقي المفضل"}</button><a class="btn btn-soft btn-sm" href="#team-${esc(maker.team)}">صفحة الفريق</a></div>` : ""}`;
    }
    return `${tabs}<div><label class="lbl" for="mk-name">اسم الفريق</label><input id="mk-name" type="text" maxlength="28" value="${esc(maker.name)}" autocomplete="off"></div>
      <div><span class="lbl">اللون الأساسي</span><div class="swatches">${sw("c1")}</div></div>
      <div><span class="lbl">لون الأكمام والتفاصيل</span><div class="swatches">${sw("c2")}</div></div>
      <div><span class="lbl">التصميم</span><div class="chips">${[["plain", "سادة"], ["stripes", "مخطط"], ["halves", "نصفين"], ["band", "حزام"]].map(([k, l]) => `<button type="button" class="chip2" data-pat="${k}" aria-pressed="${maker.pattern === k}">${l}</button>`).join("")}</div></div>
      <div class="share">${regOpen() ? `<a class="btn btn-dark btn-sm" href="${esc(S.tournament.registration_url)}" target="_blank" rel="noopener noreferrer">سجّل هذا الفريق</a>` : ""}<button type="button" class="btn btn-soft btn-sm" data-random="1">تصميم عشوائي</button></div>`;
  }
  function refreshMaker(ctrl = true) { const st = document.getElementById("badge-stage"); if (st) st.innerHTML = badgeCard(); if (ctrl) { const c = document.getElementById("maker-ctrl"); if (c) c.innerHTML = makerControls(); } }

  function matchDays() {
    const map = new Map();
    for (const m of V.sorted) { const k = K.dayKey(m.kickoff_at); if (!map.has(k)) map.set(k, []); map.get(k).push(m); }
    return [...map.entries()].map(([key, ms]) => ({ key, ms, iso: ms[0].kickoff_at, upcoming: ms.some((m) => ["scheduled", "live", "postponed"].includes(m.status)), live: ms.some((m) => m.status === "live"), stage: ms.every((m) => m.stage === ms[0].stage) ? (ms[0].stage === "group" ? `الجولة ${ms[0].round || ""}` : K.STAGE_LABELS[ms[0].stage]) : "" }));
  }
  function dayStrip(days, cur, key) {
    const today = K.dayKey(new Date().toISOString());
    return `<div class="days sr" role="tablist" data-days="${key}">${days.map((d) => {
      if (d.all) return `<button type="button" role="tab" class="day all" data-day="" aria-selected="${cur === ""}"><small>عرض</small><b>الكل</b><i>${d.ms.length} مباراة</i></button>`;
      const dt = d.iso ? new Date(d.iso) : null;
      const wd = dt ? new Intl.DateTimeFormat("ar-OM", { timeZone: "Asia/Muscat", weekday: "short" }).format(dt) : "";
      const dn = dt ? new Intl.DateTimeFormat("ar-OM-u-nu-latn", { timeZone: "Asia/Muscat", day: "numeric" }).format(dt) : "؟";
      const mo = dt ? new Intl.DateTimeFormat("ar-OM", { timeZone: "Asia/Muscat", month: "short" }).format(dt) : "يُحدد";
      return `<button type="button" role="tab" class="day ${d.key === today ? "today" : ""} ${d.live ? "is-live" : ""}" data-day="${esc(d.key)}" aria-selected="${d.key === cur}"><small>${esc(wd || "لاحقًا")}</small><b class="num">${esc(dn)}</b><small>${esc(mo)}</small><i>${d.ms.length} ${d.ms.length === 1 ? "مباراة" : d.ms.length === 2 ? "مباراتان" : "مباريات"}</i></button>`;
    }).join("")}</div>`;
  }
  function dayFixtures(key) {
    const d = matchDays().find((x) => x.key === key);
    if (!d) return "";
    return `<div class="dayhead">${key === "tbd" ? "موعد يُحدد لاحقًا" : esc(K.fmtDate(d.iso, { year: "numeric" }))}${d.stage ? ` · ${esc(d.stage)}` : ""}</div>` + d.ms.map((m, i) => `<div class="pop" style="--d:${i * 60}ms">${fixtureRow(m)}</div>`).join("");
  }
  function calLink(m) {
    if (!m.kickoff_at) return "";
    const st = new Date(m.kickoff_at), en = new Date(st.getTime() + 60 * 6e4);
    const f = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
    const title = `${V.side(m, true).label} × ${V.side(m, false).label} · ${S.tournament.name_ar}`;
    const url = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${f(st)}/${f(en)}&location=${encodeURIComponent([m.venue, S.tournament.venue_ar].filter(Boolean).join("، "))}&details=${encodeURIComponent("الحضور قبل المباراة بنصف ساعة مع بطاقة الموظف.")}`;
    return `<a class="btn btn-soft" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${ic("cal")} أضف إلى التقويم</a>`;
  }
  // knockout bracket: quarter-finals → semis → final, each slot links to its match
  const FEEDS = { q1: "s1", q3: "s1", q2: "s2", q4: "s2", s1: "f1", s2: "f1" };
  function bracket() {
    const ko = (st) => V.sorted.filter((m) => m.stage === st);
    const qf = ko("qf"), sf = ko("sf"), fn = ko("final");
    if (!qf.length && !sf.length && !fn.length) return "";
    const slot = (m) => {
      const s = V.score(m);
      const side = (home) => { const x = V.side(m, home); const g = s ? (home ? s.home : s.away) : null; const p = home ? m.home_pens : m.away_pens; const won = s && m.status === "finished" && m.result_published && K.winnerOf(m, s) === (home ? m.home_team_id : m.away_team_id); return `<div class="bt ${x.team ? "" : "tbd"} ${won ? "won" : ""}">${crest(x.team, 26, "", x.label)}<span class="bn">${esc(x.label)}</span>${g != null ? `<b class="num">${g}${p != null ? `<small>(${p})</small>` : ""}</b>` : ""}</div>`; };
      return `<a href="#match-${esc(m.id)}" class="bslot" data-bid="${esc(m.id)}" data-next="${esc(FEEDS[m.id] || "")}" data-vt-link><span class="bh">${m.match_no ? `مباراة ${m.match_no} · ` : ""}${m.kickoff_at ? esc(K.fmtShortDate(m.kickoff_at)) + " · " + esc(K.fmtTime(m.kickoff_at)) : "الموعد يُحدد لاحقًا"}</span>${side(true)}${side(false)}</a>`;
    };
    const col = (title, ms, cls) => `<div class="bcol ${cls}"><h3>${title}</h3><div class="bslots">${ms.map(slot).join("")}</div></div>`;
    return `<div class="bracket" data-bracket>${col("دور الثمانية", [qf[0], qf[2], qf[1], qf[3]].filter(Boolean), "c1")}${col("نصف النهائي", sf, "c2")}${col("النهائي", fn, "c3")}<div class="bcup" aria-hidden="true">${ic("trophy")}</div></div>`;
  }
  function pageBracket() {
    return phero("الطريق إلى النهائي", "مخطط الأدوار الإقصائية. يتحدث تلقائيًا بعد اعتماد نتائج دور المجموعات.") + `<div class="wrap page"><div class="sec-dark bracket-wrap">${bracket() || empty("الأدوار الإقصائية تُعلن لاحقًا", "", "trophy")}</div>
      <p style="margin-top:14px;color:var(--muted);font-size:14px">يتأهل إلى دور الثمانية أول وثاني كل مجموعة، إضافة إلى أفضل ${S.tournament.best_thirds === 2 ? "فريقين" : (S.tournament.best_thirds || 0) + " فرق"} في المركز الثالث.</p></div>`;
  }

  // ================================================================ MATCHES
  function pageMatches() {
    let list = V.sorted;
    if (ui.show === "upcoming") list = list.filter((m) => ["scheduled", "live", "postponed"].includes(m.status));
    if (ui.show === "results") list = list.filter((m) => m.status === "finished").reverse();
    if (ui.show === "live") list = list.filter((m) => m.status === "live");
    if (ui.team) list = list.filter((m) => m.home_team_id === ui.team || m.away_team_id === ui.team);
    if (ui.group) list = list.filter((m) => (ui.group === "ko" ? m.stage !== "group" : m.group_id === ui.group));
    if (ui.round) list = list.filter((m) => String(m.round) === ui.round);
    if (ui.day) list = list.filter((m) => K.dayKey(m.kickoff_at) === ui.day);
    const days = new Map();
    for (const m of list) { const k = K.dayKey(m.kickoff_at); days.set(k, [...(days.get(k) || []), m]); }
    const rounds = [...new Set(S.matches.map((m) => m.round).filter((r) => r != null))].sort((a, b) => a - b);
    const opt = (v, l, sel) => `<option value="${esc(v)}"${sel ? " selected" : ""}>${esc(l)}</option>`;
    const f = fav(), ft = f && V.teamById.get(f);
    let favbar = "";
    if (ft) {
      const nx = V.sorted.find((m) => (m.home_team_id === f || m.away_team_id === f) && ["scheduled", "live"].includes(m.status));
      favbar = `<div class="favbar">${ic("star", "", true)}<div><b>${esc(ft.name_ar)}</b><span>${nx ? `القادمة: ${esc(V.side(nx, true).label)} × ${esc(V.side(nx, false).label)} · ${nx.kickoff_at ? esc(K.fmtShortDate(nx.kickoff_at) + " " + K.fmtTime(nx.kickoff_at)) : "يُحدد لاحقًا"}` : "لا توجد مباراة قادمة حاليًا"}</span></div><button type="button" class="btn btn-soft btn-sm" data-team-filter="${esc(ft.id)}">مبارياته</button></div>`;
    }
    const tabs = [["all", "الكل"], ["upcoming", "القادمة"], ["results", "النتائج"], ...(V.live.length ? [["live", "مباشر"]] : [])];
    let body;
    if (!S.matches.length) body = empty("جدول المباريات يُعلن بعد القرعة", "ستظهر هنا جميع المباريات ومواعيدها فور اعتماد الجدول.", "cal");
    else if (!list.length) body = empty("لا توجد مباريات مطابقة", "غيّر خيارات التصفية لعرض مباريات أخرى.", "cal");
    else body = [...days.entries()].map(([d, ms]) => `<div class="dayhead">${d === "tbd" ? "مواعيد تُحدد لاحقًا" : esc(K.fmtDate(ms[0].kickoff_at, { year: "numeric" }))}</div><div class="mgrid">${ms.map((m, i) => `<div class="sr" style="--d:${i * 60}ms">${matchCard(m)}</div>`).join("")}</div>`).join("");
    return phero("المباريات والنتائج", "كل مباريات البطولة بمواعيدها ونتائجها. اضغط على أي مباراة لعرض تفاصيلها.") +
      `<div class="wrap page" id="list-area">${S.matches.length ? `<div style="margin-top:4px">${seg("show", tabs, ui.show)}</div>
        <div class="filters"><label class="select"><span class="sr-only">الفريق</span><select data-filter="team">${opt("", "كل الفرق", !ui.team)}${[...S.teams].sort((a, b) => a.name_ar.localeCompare(b.name_ar, "ar")).map((t) => opt(t.id, t.name_ar, ui.team === t.id)).join("")}</select></label>
        <label class="select"><span class="sr-only">المجموعة</span><select data-filter="group">${opt("", "المجموعة", !ui.group)}${S.groups.map((g) => opt(g.id, g.name, ui.group === g.id)).join("")}${S.matches.some((m) => m.stage !== "group") ? opt("ko", "الإقصائيات", ui.group === "ko") : ""}</select></label>
        <label class="select"><span class="sr-only">الجولة</span><select data-filter="round">${opt("", "الجولة", !ui.round)}${rounds.map((r) => opt(String(r), "الجولة " + r, ui.round === String(r))).join("")}</select></label></div>` : ""}
        ${S.matches.length ? `<div style="margin-top:14px">${dayStrip([{ key: "", ms: S.matches, all: true }, ...matchDays()], ui.day || "", "day")}</div>` : ""}
        ${favbar}<div class="swap" id="match-list">${body}</div></div>`;
  }

  // ================================================================ MATCH CENTER
  const EV = { goal: "هدف", penalty_goal: "ركلة جزاء", own_goal: "هدف عكسي", yellow: "بطاقة صفراء", red: "بطاقة حمراء" };
  function pageMatch(id) {
    const m = S.matches.find((x) => x.id === id);
    if (!m) return notFound();
    const h = V.side(m, true), a = V.side(m, false), s = V.score(m);
    const evs = s ? V.byMatch.get(m.id) || [] : [];
    const title = s ? `${h.label} ${s.home}–${s.away} ${a.label}` : `${h.label} × ${a.label}`;
    const goalsOf = (home) => evs.filter((e) => K.GOAL_TYPES.has(e.type) && e.team_id === (home ? m.home_team_id : m.away_team_id)).map((e) => { const p = V.playerById.get(e.player_id); return `<p>${esc(e.forfeit ? "هدف اعتباري (انسحاب)" : p && p.is_public ? p.name_ar : "الهداف يُحدد لاحقًا")} <span class="num">${e.minute != null ? e.minute + "'" : ""}</span>${e.type === "own_goal" ? " (ع)" : e.type === "penalty_goal" ? " (ج)" : ""}</p>`; }).join("");
    const tabs = [["events", "الأحداث"], ["scorers", "الهدافون"], ["stats", "الإحصائيات"], ["info", "معلومات"]];
    if (!tabs.some(([k]) => k === ui.mcTab)) ui.mcTab = "events";
    return `<section class="phero mc-board"><span class="glow"></span><div class="wrap">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap"><a class="more" style="color:var(--gold-l)" href="#matches">${ic("arrow", "", false).replace("<svg", '<svg style="transform:scaleX(-1)"')} المباريات</a>${status(m)}</div>
        <div class="teams">${[h, a].map((x, i) => { const inner = `${crest(x.team, 92, vtName(m, i === 0), x.label)}<b>${esc(x.label)}</b>`; return x.team ? `<a class="tm" style="order:${i ? 3 : 1}" href="#team-${esc(x.team.id)}" data-vt-link>${inner}</a>` : `<div class="tm" style="order:${i ? 3 : 1}">${inner}</div>`; }).join("")}
          <div class="mid" style="order:2">${s ? scoreHtml(m, s) + (m.home_pens != null && m.status === "finished" ? `<div class="chip-g" style="margin-top:10px">ركلات الترجيح <span class="num">${m.home_pens}–${m.away_pens}</span></div>` : "") : `<div class="time">${m.kickoff_at ? esc(K.fmtTime(m.kickoff_at)) : "—"}</div>`}
            ${m.status === "finished" && !m.result_published ? '<div class="chip-g" style="margin-top:10px">النتيجة قيد الاعتماد</div>' : ""}
            ${!s && m.kickoff_at && m.status === "scheduled" ? `<div class="countdown" style="margin-top:14px;justify-content:center" data-until="${esc(m.kickoff_at)}"></div>` : ""}</div></div>
        ${evs.some((e) => K.GOAL_TYPES.has(e.type)) ? `<div class="scl"><div>${goalsOf(true)}</div><div>${goalsOf(false)}</div></div>` : ""}
        <div class="info">${m.kickoff_at ? `<span class="chip-g">${ic("cal")}${esc(K.fmtDate(m.kickoff_at, { year: "numeric" }))} · ${esc(K.fmtTime(m.kickoff_at))}</span>` : ""}${m.venue ? `<span class="chip-g">${ic("pin")}${esc(m.venue)}</span>` : ""}<span class="chip-g">${ic("trophy")}${esc(stageOf(m))}</span></div>
        <div class="tabs" role="tablist" data-tabs>${tabs.map(([k, l]) => `<button type="button" role="tab" data-tab="${k}" aria-selected="${ui.mcTab === k}">${l}</button>`).join("")}<span class="bar"></span></div>
      </div></section>
      <div class="wrap page"><div class="panel swap" id="mc-panel">${matchPanel(m, s, evs)}</div>
        ${m.notes ? `<div class="favbar" style="max-width:760px;margin:18px auto 0">${ic("info")}<div><b>ملاحظة</b><span style="white-space:normal">${esc(m.notes)}</span></div></div>` : ""}
        <div class="panel" style="margin-top:26px;display:flex;flex-wrap:wrap;gap:10px">${shareBar(title, "match-" + m.id)}${m.status === "scheduled" ? calLink(m) : ""}</div></div>`;
  }
  function matchPanel(m, s, evs) {
    const homeId = m.home_team_id;
    if (ui.mcTab === "events") {
      if (!s) return empty("لم تبدأ المباراة بعد", "تظهر الأهداف والبطاقات هنا عند بدء المباراة.", "whistle");
      if (!evs.length) return empty("لا توجد أحداث مسجلة", "", "whistle");
      const rows = evs.map((e, i) => {
        const home = e.team_id === homeId, p = V.playerById.get(e.player_id), pt = p && V.teamById.get(p.team_id);
        const icon = e.type === "yellow" || e.type === "red" ? cardIc(e.type) : ballIc;
        const who = p && p.is_public ? `<a href="#player-${esc(p.id)}">${esc(p.name_ar)}</a>` : e.type.includes("goal") ? "لاعب غير محدد" : "—";
        return `<div class="tl ${home ? "home" : "away"} sr" style="--d:${i * 70}ms"><div class="ev ${K.GOAL_TYPES.has(e.type) ? "goal" : ""}"><span class="ico">${icon}</span><span><b>${who}</b><small>${EV[e.type]}${e.type === "own_goal" && pt ? ` · ${esc(pt.name_ar)}` : ""}</small></span></div><span class="min">${e.minute != null ? e.minute + "'" : "–"}</span><span class="sp"></span></div>`;
      }).join("");
      return `<div class="timeline">${rows}${m.status === "finished" ? `<div class="tl-end">${m.result_published ? "نهاية المباراة" : "انتهت · قيد الاعتماد"}</div>` : ""}</div>`;
    }
    if (ui.mcTab === "scorers") {
      const goals = evs.filter((e) => K.GOAL_TYPES.has(e.type));
      if (!goals.length) return empty("لا توجد أهداف مسجلة", "", "ball");
      return `<div class="slist light-list">${goals.map((e, i) => { const p = V.playerById.get(e.player_id), t = V.teamById.get(e.team_id); return `<div class="srow sr" style="--d:${i * 60}ms"><span class="r">${e.minute != null ? e.minute + "'" : "–"}</span>${crest(t, 36)}<span><b>${esc(e.forfeit ? "هدف اعتباري (انسحاب)" : p && p.is_public ? p.name_ar : "لاعب غير محدد")}</b><small>${EV[e.type]} · ${esc(t?.name_ar || "")}</small></span><span class="g">⚽</span></div>`; }).join("")}</div>`;
    }
    if (ui.mcTab === "stats") {
      if (!s) return empty("الإحصائيات تظهر بعد بدء المباراة", "", "table");
      const cnt = (team, types) => evs.filter((e) => e.team_id === team && types.includes(e.type)).length;
      const rows = [["الأهداف", ["goal", "penalty_goal", "own_goal"]], ["أهداف من ركلات جزاء", ["penalty_goal"]], ...(S.tournament.cards_enabled ? [["البطاقات الصفراء", ["yellow"]], ["البطاقات الحمراء", ["red"]]] : [])]
        .map(([l, types]) => { const x = cnt(m.home_team_id, types), y = cnt(m.away_team_id, types), mx = Math.max(x, y, 1); return `<div class="cmpr"><div class="lbl"><span class="num">${x}</span><span>${l}</span><span class="num">${y}</span></div><div class="bars"><i style="--w:${(x / mx) * 100}%"></i><i style="--w:${(y / mx) * 100}%"></i></div></div>`; }).join("");
      return `<div class="cmp sr"><div class="hd"><span>${esc(V.side(m, true).label)}</span><span>${esc(V.side(m, false).label)}</span></div>${rows}<p style="color:var(--muted);font-size:14px">تُحسب من الأحداث المسجلة فقط، ولا تُعرض إحصائيات غير مسجلة.</p></div>`;
    }
    const rowsI = [["البطولة", S.tournament.name_ar], ["الدور", stageOf(m)], ["رقم المباراة", m.match_no || "—"], ["التاريخ", m.kickoff_at ? K.fmtDate(m.kickoff_at, { year: "numeric" }) : "يُحدد لاحقًا"], ["الوقت", m.kickoff_at ? K.fmtTime(m.kickoff_at) : "—"], ["الملعب", m.venue || "—"], ["الحالة", K.STATUS_LABELS[m.status]]];
    return `<dl class="infol">${rowsI.map(([k, v], i) => `<div class="sr" style="--d:${i * 50}ms"><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>`;
  }

  // ================================================================ STANDINGS
  function pageStandings() {
    const t = S.tournament;
    if (!V.tables.length) return phero("المجموعات والترتيب", "يتحدث الترتيب تلقائيًا بعد اعتماد نتيجة كل مباراة.") + `<div class="wrap page">${empty("المجموعات تُعلن بعد القرعة", t.draw_date_text ? "موعد القرعة: " + t.draw_date_text : "", "table")}</div>`;
    const gid = ui.standGroup && V.tables.some((x) => x.groupId === ui.standGroup) ? ui.standGroup : V.tables[0].groupId;
    ui.standGroup = gid;
    const tb = V.tables.find((x) => x.groupId === gid);
    const q = t.qualifiers_per_group;
    const KO = ["r16", "qf", "sf", "third", "final"].map((s) => ({ s, ms: V.sorted.filter((m) => m.stage === s) })).filter((x) => x.ms.length);
    return phero("المجموعات والترتيب", "يتحدث الترتيب تلقائيًا بعد اعتماد نتيجة كل مباراة.") +
      `<div class="wrap page"><div style="margin-bottom:16px">${seg("standGroup", V.tables.map((x) => [x.groupId, V.groupById.get(x.groupId)?.name || ""]), gid)}</div>
      <div class="tcard swap" id="stand-table"><h3>${esc(V.groupById.get(gid)?.name || "")}</h3>${standingsTable(tb)}</div>
      <div class="legend">${q > 0 ? `<span><i style="background:var(--gold)"></i>المتصدر</span><span><i style="background:var(--g500)"></i>مراكز التأهل (أول ${q === 1 ? "فريق" : q === 2 ? "فريقين" : q + " فرق"})</span>` : ""}${t.best_thirds ? `<span>ويتأهل أيضًا أفضل ${t.best_thirds === 2 ? "فريقين" : t.best_thirds + " فرق"} في المركز الثالث</span>` : ""}
        <span>الفوز ${t.points_win} · التعادل ${t.points_draw} · الخسارة ${t.points_loss}</span>
        <span>كسر التعادل: ${esc(t.tiebreakers.map((k) => K.TIEBREAKER_LABELS[k]).join(" ← "))}${t.tiebreakers_confirmed ? "" : " <b style='color:var(--gold-d)'>(مبدئية حتى اعتمادها)</b>"}</span>
        ${tb.rows.some((r) => r.tiedUnresolved) ? `<span style="color:var(--gold-d)">* متساوٍ في جميع المعايير، ويُحسم بقرار اللجنة</span>` : ""}</div>
      ${t.best_thirds && V.tables.length > 1 ? thirdsTable(t.best_thirds) : ""}
      ${KO.length ? `<div style="margin-top:44px">${secHead("الأدوار الإقصائية", "")}<div class="rail" style="grid-auto-columns:min(86%,300px)">${KO.map(({ s, ms }) => `<div><h3 class="h3">${K.STAGE_LABELS[s]}</h3><div style="display:grid;gap:12px">${ms.map((m) => matchCard(m)).join("")}</div></div>`).join("")}</div></div>` : ""}</div>`;
  }

  function thirdsTable(n) {
    const thirds = V.tables.map((tb) => tb.rows[2] && { r: tb.rows[2], g: V.groupById.get(tb.groupId)?.name || "", played: tb.played }).filter(Boolean)
      .sort((a, b) => b.r.pts - a.r.pts || b.r.gd - a.r.gd || b.r.gf - a.r.gf);
    if (!thirds.length) return "";
    return `<div style="margin-top:36px"><h2 class="h3 sr">ترتيب أصحاب المركز الثالث</h2><div class="tcard sr"><table class="stable"><thead><tr><th>#</th><th>الفريق</th><th>المجموعة</th><th>لعب</th><th>±</th><th>نقاط</th></tr></thead><tbody>${thirds.map((x, i) => `<tr class="r ${i < n && x.r.p > 0 ? "q" : ""}"><td><span class="pos">${i + 1}</span></td><td><a class="tn" href="#team-${esc(x.r.team.id)}" data-vt-link>${crest(x.r.team, 30)}<span>${esc(x.r.team.name_ar)}</span></a></td><td class="n">${esc(x.g)}</td><td class="n">${x.r.p}</td><td class="n" dir="ltr">${x.r.gd > 0 ? "+" + x.r.gd : x.r.gd}</td><td class="pts"><b>${x.r.pts}</b></td></tr>`).join("")}</tbody></table></div>
      <p style="margin-top:10px;color:var(--muted);font-size:14px">ترتيب مبدئي بالنقاط ثم فارق الأهداف ثم الأهداف المسجلة. المجموعة الثالثة فيها 3 فرق، فيلعب كل فريق فيها مباراتين بدل ثلاث، وطريقة المقارنة النهائية تعتمدها اللجنة المنظمة.</p></div>`;
  }

  // ================================================================ TEAMS
  function pageTeams() {
    if (!S.teams.length) return phero("الفرق المشاركة", "") + `<div class="wrap page">${empty("تُعلن الفرق بعد إغلاق التسجيل", "سجّل فريقك من الصفحة الرئيسية قبل الموعد النهائي.", "users")}</div>`;
    const rows = new Map(V.tables.flatMap((tb) => tb.rows.map((r) => [r.team.id, r])));
    const teams = [...S.teams].sort((a, b) => (V.groupById.get(a.group_id)?.sort_order ?? 99) - (V.groupById.get(b.group_id)?.sort_order ?? 99) || (rows.get(a.id)?.position ?? 99) - (rows.get(b.id)?.position ?? 99) || a.name_ar.localeCompare(b.name_ar, "ar"));
    const shown = ui.teamGroup ? teams.filter((t) => t.group_id === ui.teamGroup) : teams;
    return phero("الفرق المشاركة", `${ar(S.teams.length, "فريق واحد", "فريقان", "فرق", "فريقًا")} من الجامعة والمدينة الطبية الجامعية، في ${ar(S.groups.length, "مجموعة واحدة", "مجموعتين", "مجموعات", "مجموعة")}.`) + `<div class="wrap page">${S.groups.length > 1 ? `<div style="margin-bottom:18px">${seg("teamGroup", [["", "الكل"], ...[...S.groups].sort((a, b) => a.sort_order - b.sort_order).map((g) => [g.id, g.name])], ui.teamGroup || "")}</div>` : ""}<label class="psearch sr"><span>${ic("users")}</span><input id="psearch" type="search" placeholder="ابحث عن لاعب أو مدرب بالاسم" autocomplete="off" enterkeyhint="search"></label><div class="presults" id="presults" hidden></div><div class="tgrid swap" id="team-grid">${shown.map((t, i) => teamCard(t, rows.get(t.id), i)).join("")}</div></div>`;
  }
  function pageTeam(id) {
    const team = V.teamById.get(id);
    if (!team) return notFound();
    const [c1] = colours(team);
    const g = V.groupById.get(team.group_id);
    const row = V.tables.flatMap((tb) => tb.rows).find((r) => r.team.id === id);
    const rec = K.teamRecord(S, id);
    const mine = V.sorted.filter((m) => m.home_team_id === id || m.away_team_id === id);
    const up = mine.filter((m) => ["scheduled", "live", "postponed"].includes(m.status));
    const past = mine.filter((m) => m.status === "finished" && m.result_published).reverse();
    const sc = V.scorers.filter((s) => s.player.team_id === id).slice(0, 5);
    const on = fav() === id;
    const stats = [["المركز", row && row.p ? row.position : "–", true], ["النقاط", row ? row.pts : 0, true], ["لعب", rec.p], ["فوز", rec.w], ["تعادل", rec.d], ["خسارة", rec.l], ["الأهداف", `${rec.gf}:${rec.ga}`]];
    return `<section class="phero thero" style="--tc:${c1}"><span class="glow"></span><div class="wrap">
        <div class="row">${crest(team, 110, `crest-${team.id}`)}<div><h1 style="font-size:clamp(30px,5vw,60px)"><span class="reveal"><span>${esc(team.name_ar)}</span></span></h1><p class="lead seq" style="--d:.2s">${esc(g ? g.name : "لم تُحدد المجموعة")}${team.coach_name ? ` · المدرب: ${esc(team.coach_name)}` : ""}${teamPlayers(id).length ? ` · ${ar(teamPlayers(id).length, "لاعب", "لاعبان", "لاعبين", "لاعبًا")}` : ""}</p></div></div>
        <div class="statg">${stats.map(([l, v, hl], i) => `<div class="stat ${hl ? "hl" : ""} seq" style="--d:${0.25 + i * 0.05}s"><b ${typeof v === "number" ? `data-count="${v}"` : ""}>${v}</b><span>${l}</span></div>`).join("")}</div>
        <div class="share" style="margin-top:22px"><button type="button" class="btn ${on ? "btn-gold" : "btn-glass"}" data-fav="${esc(id)}">${ic("star", "", on)} ${on ? "فريقك المفضل" : "تابع الفريق"}</button></div>
      </div></section>
      <div class="wrap page"><div class="two"><div>
        <h2 class="h3 sr">المباريات القادمة</h2>${up.length ? `<div class="mgrid" style="grid-template-columns:1fr">${up.map((m, i) => `<div class="sr" style="--d:${i * 60}ms">${matchCard(m)}</div>`).join("")}</div>` : empty("لا توجد مباريات قادمة", "", "cal")}
        ${past.length ? `<h2 class="h3 sr" style="margin-top:30px">النتائج السابقة</h2><div class="mgrid" style="grid-template-columns:1fr">${past.map((m, i) => `<div class="sr" style="--d:${i * 60}ms">${matchCard(m)}</div>`).join("")}</div>` : ""}
      </div><div>
        ${sc.length ? `<h2 class="h3 sr">هدافو الفريق</h2>${scorerRows(sc, true)}<div style="height:28px"></div>` : ""}
        ${sc.length ? "" : `<h2 class="h3 sr">هدافو الفريق</h2>${empty("لم يسجل الفريق أهدافًا بعد", "يظهر هدافو الفريق هنا بعد أول مباراة.", "ball")}<div style="height:28px"></div>`}
        <div>${shareBar(team.name_ar, "team-" + id)}</div>
      </div></div>${roster(team)}</div>`;
  }

  // ================================================================ SCORERS
  function pageStats() {
    const st = K.tournamentStats(S);
    const playedIds = new Set(S.matches.filter((m) => m.status === "finished" && m.result_published).map((m) => m.id));
    const cnt = (t) => S.events.filter((e) => e.type === t && playedIds.has(e.match_id)).length;
    const scorersN = new Set(S.events.filter((e) => playedIds.has(e.match_id) && (e.type === "goal" || e.type === "penalty_goal") && e.player_id).map((e) => e.player_id)).size;
    const tiles = [["الفرق", st.teams], ["اللاعبون", S.players.filter((p) => p.is_public).length], ["المباريات الملعوبة", st.played], ["الأهداف", st.goals], ["معدل الأهداف للمباراة", st.avgGoals], ["لاعبون سجّلوا", scorersN], ["البطاقات الصفراء", cnt("yellow")], ["البطاقات الحمراء", cnt("red")]];
    return `<section class="phero"><span class="glow"></span><div class="wrap"><h1><span class="reveal"><span>الهدافون والإحصائيات</span></span></h1><p class="lead seq" style="--d:.2s">تُحسب تلقائيًا من أحداث المباريات المعتمدة.</p>
        <div class="statg statg8">${tiles.map(([l, v], i) => `<div class="stat seq" style="--d:${0.25 + i * 0.06}s"><b data-count="${v}">${v}</b><span>${l}</span></div>`).join("")}</div>
        ${V.scorers.length ? `<div style="padding-top:48px">${podium(V.scorers.slice(0, 3))}</div>` : ""}</div></section>
      <div class="wrap page">${V.scorers.length > 3 ? `<h2 class="h3 sr">بقية الهدافين</h2>${scorerRows(V.scorers.slice(3), true)}` : V.scorers.length ? "" : empty("لم تُسجل أهداف بعد", "يظهر الهدافون هنا بعد تسجيل الأهداف.", "trophy")}
        ${(() => { const a = S.tournament.awards; if (!a) return ""; const T = (id) => V.teamById.get(id), P = (id) => V.playerById.get(id); const rows = [[T(a.champion), "بطل البطولة", T(a.champion)?.name_ar], [T(a.runner_up), "الوصيف", T(a.runner_up)?.name_ar], [P(a.best_player) && T(P(a.best_player).team_id), "أفضل لاعب", P(a.best_player)?.name_ar], [P(a.top_scorer) && T(P(a.top_scorer).team_id), "هداف البطولة", P(a.top_scorer)?.name_ar], [P(a.best_goalkeeper) && T(P(a.best_goalkeeper).team_id), "أفضل حارس", P(a.best_goalkeeper)?.name_ar]].filter((r) => r[2]); return `<h2 class="h3 sr" style="margin-top:8px">جوائز البطولة</h2><div class="info-grid" style="margin:14px 0 30px;grid-template-columns:repeat(auto-fit,minmax(220px,1fr))">${rows.map(([t, l, n]) => `<div class="itile sr" style="display:flex;gap:14px;align-items:center">${crest(t, 52)}<span><small>${l}</small><b>${esc(n)}</b></span></div>`).join("")}</div>`; })()}
        ${st.topAttack || st.bestDefence ? `<div class="info-grid" style="margin-top:30px;grid-template-columns:repeat(auto-fit,minmax(240px,1fr))">${st.topAttack ? `<a class="itile sr" href="#team-${esc(st.topAttack.team.id)}" style="display:flex;gap:14px;align-items:center">${crest(st.topAttack.team, 52)}<span><small>الأقوى هجومًا</small><b>${esc(st.topAttack.team.name_ar)} · <span class="num">${st.topAttack.gf}</span> أهداف</b></span></a>` : ""}${st.bestDefence ? `<a class="itile sr" href="#team-${esc(st.bestDefence.team.id)}" style="display:flex;gap:14px;align-items:center">${crest(st.bestDefence.team, 52)}<span><small>الأقوى دفاعًا</small><b>${esc(st.bestDefence.team.name_ar)} · استقبل <span class="num">${st.bestDefence.ga}</span></b></span></a>` : ""}</div>` : ""}
        <p style="margin-top:18px;color:var(--muted);font-size:14px">لا تُحتسب الأهداف العكسية ولا ركلات الترجيح ضمن أهداف اللاعب.</p></div>`;
  }
  function pagePlayer(id) {
    const p = V.playerById.get(id);
    if (!p || !p.is_public) return notFound();
    const team = V.teamById.get(p.team_id);
    const vis = new Set(S.matches.filter(K.isScoreVisible).map((m) => m.id));
    const mine = S.events.filter((e) => e.player_id === id && vis.has(e.match_id));
    const goals = mine.filter((e) => e.type === "goal" || e.type === "penalty_goal");
    const per = new Map(); for (const g of goals) per.set(g.match_id, (per.get(g.match_id) || 0) + 1);
    const stats = [["الأهداف", goals.length, true], ...(S.tournament.cards_enabled ? [["إنذارات", mine.filter((e) => e.type === "yellow").length], ["طرد", mine.filter((e) => e.type === "red").length]] : []), ["أفضل لاعب", S.matches.filter((m) => m.mvp_player_id === id && vis.has(m.id)).length]];
    const photo = img(p.photo_url) && p.photo_consent ? img(p.photo_url) : null;
    return `<section class="phero thero" style="--tc:${team ? colours(team)[0] : "#0B5236"}"><span class="glow"></span><div class="wrap"><div class="row">
        <span class="crest" style="width:110px;height:110px;border-radius:30px;background:rgba(0,0,0,.25);box-shadow:inset 0 0 0 2px var(--gold);overflow:hidden">${photo ? `<img src="${esc(photo)}" alt="" style="object-fit:cover">` : pkit(team, p.shirt_number, 86)}</span>
        <div><h1 style="font-size:clamp(30px,5vw,56px)"><span class="reveal"><span>${esc(p.name_ar)}</span></span></h1>${team ? `<a class="lead seq" style="--d:.2s;display:inline-flex;gap:8px;align-items:center" href="#team-${esc(team.id)}">${crest(team, 26)} ${esc(team.name_ar)}</a>` : ""}</div></div>
        <div class="statg" style="grid-template-columns:repeat(${stats.length},minmax(0,1fr))">${stats.map(([l, v, hl], i) => `<div class="stat ${hl ? "hl" : ""} seq" style="--d:${0.25 + i * 0.06}s"><b data-count="${v}">${v}</b><span>${l}</span></div>`).join("")}</div></div></section>
      <div class="wrap page">${per.size ? `<h2 class="h3 sr">أهدافه في البطولة</h2><div class="mgrid">${[...per.keys()].map((mid, i) => `<div class="sr" style="--d:${i * 60}ms">${matchCard(S.matches.find((x) => x.id === mid))}</div>`).join("")}</div>` : empty("لم يسجل أهدافًا بعد", "", "ball")}</div>`;
  }

  // ================================================================ NEWS
  function pageNews() {
    const news = [...S.news].sort((a, b) => Number(b.is_pinned) - Number(a.is_pinned) || (b.published_at || "").localeCompare(a.published_at || ""));
    if (!news.length) return phero("الأخبار والصور", "") + `<div class="wrap page">${empty("لا توجد أخبار بعد", "", "news")}</div>`;
    const [f0, ...rest] = news;
    return phero("الأخبار والصور", "أخبار البطولة وتقارير المباريات وإعلانات اللجنة المنظمة.") +
      `<div class="wrap page"><a href="#news-${esc(f0.id)}" class="nfeat sr-img" style="min-height:clamp(320px,42vw,520px)"><span class="cover">${cover(f0, 0)}</span><div class="txt"><span class="ncat"><em>${esc(newsCategory(f0))}</em>${f0.published_at ? esc(K.fmtDate(f0.published_at)) : ""}</span><h3>${esc(f0.title)}</h3>${f0.excerpt ? `<p>${esc(f0.excerpt)}</p>` : ""}</div></a>
      ${rest.length ? `<div class="nfull" style="margin-top:18px">${rest.map((n, i) => `<a href="#news-${esc(n.id)}" class="ncol sr" style="--d:${(i % 3) * 80}ms"><span class="thumb">${cover(n, i + 1)}</span><div class="b"><span class="ncat"><em>${esc(newsCategory(n))}</em><span class="nmeta">${n.published_at ? esc(K.fmtDate(n.published_at)) : ""}</span></span><h3>${esc(n.title)}</h3>${n.excerpt ? `<p>${esc(n.excerpt)}</p>` : ""}</div></a>`).join("")}</div>` : ""}
      ${galleryHtml(news.flatMap((n) => (n.images || []).map(img).filter(Boolean)))}</div>`;
  }
  function pageNewsItem(id) {
    const n = S.news.find((x) => x.id === id);
    if (!n) return notFound();
    const paras = (n.body || "").split(/\n{2,}/).map((x) => x.trim()).filter(Boolean);
    return `<section class="phero" style="padding-bottom:90px"><span class="glow"></span><div class="wrap article"><a class="more" style="color:var(--gold-l)" href="#news">${ic("arrow").replace("<svg", '<svg style="transform:scaleX(-1)"')} كل الأخبار</a>
        <div class="ncat seq" style="--d:.1s;margin-top:14px"><em>${esc(newsCategory(n))}</em>${n.published_at ? esc(K.fmtDate(n.published_at, { year: "numeric" })) : ""}</div>
        <h1 style="font-size:clamp(28px,4.4vw,52px);margin-top:12px"><span class="reveal"><span>${esc(n.title)}</span></span></h1></div></section>
      <div class="wrap page"><article class="article"><div class="cov sr-img">${cover(n, 0)}</div>
        ${n.excerpt ? `<p class="sr" style="font-size:21px;font-weight:700;margin-top:26px;line-height:1.7">${esc(n.excerpt)}</p>` : ""}
        <div class="body">${paras.map((p) => `<p class="sr">${esc(p)}</p>`).join("")}</div>
        ${galleryHtml((n.images || []).map(img).filter(Boolean))}
        <div style="margin-top:30px">${shareBar(n.title, "news-" + n.id)}</div></article></div>`;
  }
  const notFound = () => phero("الصفحة غير موجودة", "") + `<div class="wrap page">${empty("لم نجد ما تبحث عنه", "", "info")}<div style="text-align:center;margin-top:18px"><a class="btn btn-dark" href="#">العودة إلى الرئيسية</a></div></div>`;

  function markHtml(size) {
    const logo = img(S.tournament.logo_url);
    return logo ? `<img src="${esc(logo)}" alt="" style="width:${size}px;height:${size}px;border-radius:12px;background:#fff;object-fit:contain;padding:3px">`
      : `<span style="width:${size}px;height:${size}px;display:grid;place-items:center;border-radius:14px;background:linear-gradient(180deg,var(--gold-l),var(--gold));color:#2a1f05;flex:none">${ic("trophy").replace("<svg", `<svg style="width:${Math.round(size * 0.58)}px;height:${Math.round(size * 0.58)}px"`)}</span>`;
  }

  // ================================================================ shell
  const NAV = [["", "الرئيسية", "home"], ["matches", "المباريات", "ball"], ["standings", "الترتيب", "table"], ["teams", "الفرق", "shield"], ["stats", "الهدافون", "trophy"], ["news", "الأخبار", "news"], ["gallery", "الصور", "cam"]];
  const ROOT_OF = { match: "matches", team: "teams", player: "stats", news: "news", bracket: "standings" };
  function shell(route) {
    const t = S.tournament, cur = ROOT_OF[route] ?? route;
    const note = document.getElementById("demo-note");
    note.hidden = !S.demo;
    document.documentElement.style.setProperty("--note-h", S.demo ? `${note.offsetHeight}px` : "0px");
    document.getElementById("brand").innerHTML = `${markHtml(38)}<span><b>كأس موظفي الجامعة ${esc(t.season || "2026")}</b><small>نادي موظفي جامعة السلطان قابوس</small></span>`;
    document.getElementById("links").innerHTML = NAV.map(([k, l]) => `<a href="#${k}"${cur === k ? ' aria-current="page"' : ""}>${l}</a>`).join("") + '<span class="ink"></span>';
    document.getElementById("nav-act").innerHTML = regOpen() ? `<a class="btn btn-gold btn-sm" href="${esc(t.registration_url)}" target="_blank" rel="noopener noreferrer">سجّل فريقك</a>` : `<a class="btn btn-gold btn-sm" href="#matches">المباريات</a>`;
    const B = [["", "الرئيسية", "home"], ["matches", "المباريات", "ball"], ["standings", "الترتيب", "table"], ["teams", "الفرق", "shield"]];
    const inMore = ["stats", "news", "bracket", "gallery"].includes(cur);
    document.getElementById("bnav").innerHTML = B.map(([k, l, i]) => `<a href="#${k}"${cur === k ? ' aria-current="page"' : ""}>${ic(i)}${l}</a>`).join("") + `<button type="button" data-sheet="open"${inMore ? ' aria-current="page"' : ""}>${ic("dots")}المزيد</button><span class="pill"></span>`;
    document.getElementById("sheet-nav").innerHTML = [["gallery", "مقتطفات بالصور", "cam"], ["bracket", "الطريق إلى النهائي", "trophy"], ["stats", "الهدافون والإحصائيات", "users"], ["news", "الأخبار والصور", "news"], ["info", "معلومات البطولة", "info"]].map(([k, l, i]) => `<a href="#${k}"><span class="i">${ic(i)}</span>${l}</a>`).join("") + (regOpen() ? `<a href="${esc(t.registration_url)}" target="_blank" rel="noopener noreferrer"><span class="i">${ic("edit")}</span>سجّل فريقك</a>` : "");
    const wa = t.whatsapp ? t.whatsapp.replace(/\D/g, "") : "";
    document.getElementById("foot").innerHTML = `<div class="wrap"><div class="g"><div><div class="brand" style="margin-bottom:12px">${markHtml(44)}<span><b style="color:#fff">كأس موظفي الجامعة ${esc(t.season || "2026")}</b><small>المركز الإعلامي للبطولة</small></span></div><p style="max-width:44ch">${esc(t.about_ar || "")}</p><div class="foot-logo"><img src="img/club-lockup.webp" alt="جامعة السلطان قابوس · نادي الموظفين" width="215" height="72" loading="lazy"></div></div>
      <div><h4>الأقسام</h4><nav>${NAV.map(([k, l]) => `<a href="#${k}">${l}</a>`).join("")}</nav></div>
      <div><h4>تابع البطولة</h4><nav>${regOpen() ? `<a href="${esc(t.registration_url)}" target="_blank" rel="noopener noreferrer">نموذج التسجيل</a>` : ""}${wa ? `<a href="https://wa.me/${esc(wa)}" target="_blank" rel="noopener noreferrer" dir="ltr">واتساب ${esc(t.whatsapp)}</a>` : ""}${(t.links || []).filter((l) => https(l.url)).map((l) => `<a href="${esc(l.url)}" target="_blank" rel="noopener noreferrer">${esc(l.label)}</a>`).join("")}<span>${esc(t.venue_ar || "")}</span></nav></div></div>
      <div class="copy"><span>© ${esc(t.season || "2026")} نادي موظفي جامعة السلطان قابوس</span>${S.updated_at ? `<span>آخر تحديث للبيانات: ${esc(K.fmtShortDate(S.updated_at))} ${esc(K.fmtTime(S.updated_at))}</span>` : ""}</div></div>`;
  }

  function parse() {
    const h = decodeURIComponent(location.hash.replace(/^#/, ""));
    const m = h.match(/^(match|team|player|news)-([\w\-]+)$/);
    if (m) return { route: m[1], id: m[2] };
    return { route: ["matches", "standings", "teams", "stats", "news", "bracket", "gallery"].includes(h) ? h : h === "info" ? "" : "", id: null, anchor: h === "info" ? "info" : null };
  }
  const TITLES = { "": "", matches: "المباريات", standings: "الترتيب", teams: "الفرق", stats: "الهدافون", news: "الأخبار", bracket: "الطريق إلى النهائي", gallery: "المقتطفات" };

  function render({ scroll = false } = {}) {
    if (!S) return;
    V = makeView();
    const { route, id, anchor } = parse();
    // remember row positions for the standings layout animation
    const before = new Map([...app.querySelectorAll("[data-flip]")].map((el) => [el.dataset.flip, el.getBoundingClientRect().top]));
    shell(route);
    const pages = { "": pageHome, matches: pageMatches, standings: pageStandings, teams: pageTeams, stats: pageStats, news: pageNews, bracket: pageBracket, gallery: pageGallery };
    const detail = { match: pageMatch, team: pageTeam, player: pagePlayer, news: pageNewsItem };
    app.innerHTML = id ? detail[route](id) : pages[route]();
    document.title = (TITLES[route] ? TITLES[route] + " · " : "") + "كأس موظفي جامعة السلطان قابوس 2026";
    if (scroll) { if (anchor) document.getElementById(anchor)?.scrollIntoView(); else window.scrollTo(0, 0); }
    // FLIP: rows that moved slide to their new place (data refresh only)
    if (!scroll && before.size && !RM.matches) app.querySelectorAll("[data-flip]").forEach((el) => { const b = before.get(el.dataset.flip); if (b == null) return; const d = b - el.getBoundingClientRect().top; if (Math.abs(d) > 2) el.animate([{ transform: `translateY(${d}px)` }, { transform: "none" }], { duration: 600, easing: "cubic-bezier(.16,1,.3,1)" }); });
    // remember scores so a changed score rolls next time
    for (const m of S.matches) { const s = V.score(m); if (s) prevScores.set(m.id, `${s.home}-${s.away}`); }
    lastRoute = route;
    after();
  }

  // ================================================================ behaviours after each render
  let io = null;
  function after() {
    // scroll reveal (once)
    if (io) io.disconnect();
    const els = app.querySelectorAll(".sr, .sr-img");
    if ("IntersectionObserver" in window) {
      io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); countUp(e.target); io.unobserve(e.target); } }), { rootMargin: "0px 0px -6% 0px" });
      els.forEach((el) => io.observe(el));
    } else els.forEach((el) => el.classList.add("in"));
    app.querySelectorAll(".phero [data-count], .hero [data-count]").forEach((el) => countOne(el));
    placeThumbs();
    placeNavInk();
    tick();
    bindTilt();
    onScroll();
    app.querySelectorAll(".cmpr .bars i").forEach((i) => { const w = i.style.getPropertyValue("--w"); i.style.setProperty("--w", "0%"); requestAnimationFrame(() => setTimeout(() => i.style.setProperty("--w", w), 80)); });
  }
  function countUp(root) { (root.matches?.("[data-count]") ? [root] : []).concat([...root.querySelectorAll?.("[data-count]") || []]).forEach(countOne); }
  function countOne(el) {
    if (el.dataset.done) return; el.dataset.done = "1";
    const target = parseFloat(el.dataset.count); if (!isFinite(target) || RM.matches || target === 0) return;
    const dec = String(el.dataset.count).includes(".") ? 1 : 0, t0 = performance.now(), dur = 900;
    const step = (now) => { const k = Math.min(1, (now - t0) / dur), v = target * (1 - Math.pow(1 - k, 3)); el.textContent = v.toFixed(dec); if (k < 1) requestAnimationFrame(step); else el.textContent = el.dataset.count; };
    requestAnimationFrame(step);
  }
  function placeThumbs() {
    document.querySelectorAll(".seg").forEach((s) => { const on = s.querySelector('[aria-selected="true"]'), th = s.querySelector(".thumb"); if (!on || !th) return; const a = on.getBoundingClientRect(), b = s.getBoundingClientRect(); th.style.width = a.width + "px"; th.style.right = "auto"; th.style.left = "0px"; th.style.transform = `translateX(${a.left - b.left + s.scrollLeft}px)`; });
    document.querySelectorAll("[data-tabs]").forEach((s) => { const on = s.querySelector('[aria-selected="true"]'), bar = s.querySelector(".bar"); if (!on || !bar) return; bar.style.width = on.offsetWidth + "px"; bar.style.left = "0px"; bar.style.transform = `translateX(${on.offsetLeft}px)`; });
    const bn = document.getElementById("bnav"), pill = bn.querySelector(".pill"), cur = bn.querySelector('[aria-current="page"]');
    if (pill) { if (cur) { pill.style.opacity = "1"; pill.style.width = cur.offsetWidth + "px"; pill.style.left = "0px"; pill.style.transform = `translateX(${cur.offsetLeft}px)`; } else pill.style.opacity = "0"; }
  }
  function placeNavInk() {
    const links = document.getElementById("links"), ink = links.querySelector(".ink"), cur = links.querySelector('[aria-current="page"]');
    if (!ink) return; if (!cur) { ink.style.width = "0"; return; }
    ink.style.left = "0px"; ink.style.width = cur.offsetWidth - 28 + "px"; ink.style.transform = `translateX(${cur.offsetLeft + 14}px)`;
  }
  function tick() {
    document.querySelectorAll("[data-until]").forEach((el) => {
      const ms = new Date(el.dataset.until).getTime() - Date.now();
      if (!(ms > 0)) { el.innerHTML = ""; return; }
      const d = Math.floor(ms / 864e5), h = Math.floor((ms % 864e5) / 36e5), mi = Math.floor((ms % 36e5) / 6e4);
      const prev = [...el.querySelectorAll("b")].map((x) => x.textContent);
      el.innerHTML = [[d, unit(d, "يوم", "يومان", "أيام")], [h, unit(h, "ساعة", "ساعتان", "ساعات")], [mi, unit(mi, "دقيقة", "دقيقتان", "دقائق")]].map(([v, l], i) => `<div><b class="${prev.length && prev[i] !== String(v) ? "tick" : ""}">${v}</b><span>${l}</span></div>`).join("");
    });
  }
  function bindTilt() {
    const st = document.getElementById("badge-stage"); if (!st || RM.matches) return;
    st.onpointermove = (e) => { const b = document.getElementById("badge"); if (!b) return; const r = b.getBoundingClientRect(); b.style.setProperty("--ry", `${((e.clientX - r.left) / r.width - 0.5) * 14}deg`); b.style.setProperty("--rx", `${-((e.clientY - r.top) / r.height - 0.5) * 10}deg`); };
    st.onpointerleave = () => { const b = document.getElementById("badge"); if (b) { b.style.setProperty("--rx", "0deg"); b.style.setProperty("--ry", "0deg"); } };
  }
  // navbar: transparent over the hero, solid once scrolled; hero layers drift at different speeds
  let ticking = false;
  function onScroll() {
    const y = window.scrollY;
    document.getElementById("nav").classList.toggle("solid", y > 40);
    if (!RM.matches) document.querySelectorAll("[data-par]").forEach((el) => { el.style.transform = `translate3d(0, ${y * parseFloat(el.dataset.par)}px, 0)`; });
    ticking = false;
  }
  window.addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener("resize", () => { placeThumbs(); placeNavInk(); });

  // tap the hero ball: it is kicked, spins and drops back
  function kick(b) {
    if (RM.matches) return;
    b.classList.remove("float");
    b.animate([{ transform: "translate(0,0) rotate(0)" }, { transform: "translate(-40px,-120px) rotate(-260deg)", offset: 0.45 }, { transform: "translate(-10px,10px) rotate(-520deg)", offset: 0.8 }, { transform: "translate(0,0) rotate(-720deg)" }], { duration: 1100, easing: "cubic-bezier(.3,.7,.4,1)" }).onfinish = () => b.classList.add("float");
    burst(b, 10);
  }
  // a small gold burst for moments worth celebrating
  function burst(el, n = 14) {
    if (RM.matches) return;
    const r = el.getBoundingClientRect();
    for (let i = 0; i < n; i++) {
      const p = document.createElement("i");
      p.className = "spark";
      p.style.left = r.left + r.width / 2 + "px"; p.style.top = r.top + r.height / 2 + "px";
      document.body.appendChild(p);
      const a = (Math.PI * 2 * i) / n + Math.random() * 0.5, dist = 40 + Math.random() * 50;
      p.animate([{ transform: "translate(-50%,-50%) scale(1)", opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(a) * dist}px), calc(-50% + ${Math.sin(a) * dist}px)) scale(.3)`, opacity: 0 }], { duration: 700 + Math.random() * 300, easing: "cubic-bezier(.16,1,.3,1)" }).onfinish = () => p.remove();
    }
  }

  function unit(n, one, two, few) { return n === 2 ? two : n >= 3 && n <= 10 ? few : one; }

  function toast(msg) {
    const t = document.getElementById("toast"); t.innerHTML = msg; t.classList.add("show");
    clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("show"), 2200);
  }

  // ================================================================ navigation with view transitions
  let pendingVt = null;
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[href^='#']");
    if (!a) return;
    // shared element: the crests in the clicked card morph into the next page's crests
    const crests = a.matches("[data-vt-link]") ? [...a.querySelectorAll(".crest")] : [];
    pendingVt = crests;
  }, true);
  function go() {
    const swap = () => render({ scroll: true });
    if (document.startViewTransition && !RM.matches) {
      // name the clicked card's crests so they travel to the matching crests on the new page
      const { route, id } = parse();
      const names = [];
      if (pendingVt && pendingVt.length) document.querySelectorAll(".crest").forEach((c) => { if (!pendingVt.includes(c)) c.style.viewTransitionName = ""; });
      if (pendingVt && pendingVt.length) {
        const ids = route === "team" ? [id] : route === "match" ? (() => { const m = S.matches.find((x) => x.id === id); return m ? [m.home_team_id, m.away_team_id] : []; })() : [];
        pendingVt.slice(0, ids.length).forEach((c, i) => { if (ids[i]) { c.style.viewTransitionName = `crest-${ids[i]}`; names.push(c); } });
      }
      pendingVt = null;
      document.startViewTransition(swap);
    } else { pendingVt = null; swap(); app.classList.remove("page-in"); void app.offsetWidth; app.classList.add("page-in"); }
  }
  window.addEventListener("hashchange", go);

  // ================================================================ interactions
  document.addEventListener("click", async (e) => {
    const b = e.target.closest("button, a[data-anchor]");
    if (!b) return;
    const d = b.dataset;
    if (d.sheet === "open") { openSheet(true); return; }
    if (d.sheet === "close") { openSheet(false); return; }
    if (d.anchor) { openSheet(false); return; }
    if (d.segv != null) {
      const segEl = b.closest("[data-seg]"), key = segEl.dataset.seg;
      ui[key] = d.segv;
      segEl.querySelectorAll("button").forEach((x) => x.setAttribute("aria-selected", x === b));
      placeThumbs();
      if (key === "homeGroup") { const tb = V.tables.find((x) => x.groupId === d.segv); const el = document.getElementById("home-table"); el.innerHTML = standingsTable(tb, true); el.classList.remove("swap"); void el.offsetWidth; el.classList.add("swap"); }
      else if (key === "standGroup") { const tb = V.tables.find((x) => x.groupId === d.segv); const el = document.getElementById("stand-table"); el.innerHTML = `<h3>${esc(V.groupById.get(d.segv)?.name || "")}</h3>${standingsTable(tb)}`; el.classList.remove("swap"); void el.offsetWidth; el.classList.add("swap"); }
      else if (key === "teamGroup") { const el = document.getElementById("team-grid"); const rows = new Map(V.tables.flatMap((tb) => tb.rows.map((r) => [r.team.id, r]))); const list = [...S.teams].filter((t) => !d.segv || t.group_id === d.segv).sort((a, b) => (rows.get(a.id)?.position ?? 99) - (rows.get(b.id)?.position ?? 99)); el.innerHTML = list.map((t, i) => teamCard(t, rows.get(t.id), i)).join(""); el.classList.remove("swap"); void el.offsetWidth; el.classList.add("swap"); after(); }
      else renderKeep();
      return;
    }
    if (d.day != null && b.closest("[data-days]")) {
      const key = b.closest("[data-days]").dataset.days;
      ui[key] = d.day;
      b.closest("[data-days]").querySelectorAll("button").forEach((x) => x.setAttribute("aria-selected", x === b));
      b.scrollIntoView({ behavior: RM.matches ? "auto" : "smooth", block: "nearest", inline: "center" });
      if (key === "homeDay") { const el = document.getElementById("home-day"); el.innerHTML = dayFixtures(d.day); el.classList.remove("swap"); void el.offsetWidth; el.classList.add("swap"); }
      else renderKeep();
      return;
    }
    if (d.kick) { kick(b); return; }
    if (d.tab) { ui.mcTab = d.tab; b.closest("[data-tabs]").querySelectorAll("button").forEach((x) => x.setAttribute("aria-selected", x === b)); placeThumbs(); const { id } = parse(); const m = S.matches.find((x) => x.id === id); const s = V.score(m); const p = document.getElementById("mc-panel"); p.innerHTML = matchPanel(m, s, s ? V.byMatch.get(m.id) || [] : []); p.classList.remove("swap"); void p.offsetWidth; p.classList.add("swap"); after(); return; }
    if (d.fav) { const on = fav() === d.fav; setFav(on ? null : d.fav); if (!on) burst(b); toast(on ? "أُزيل الفريق من المفضلة" : `${ic("star", "", true).replace("<svg", '<svg width="18" height="18" style="color:var(--gold)"')} أصبح فريقك المفضل`); if (b.closest("#maker")) refreshMaker(); else renderKeep(); return; }
    if (d.teamFilter) { ui.team = d.teamFilter; ui.group = ui.round = ""; ui.show = "all"; renderKeep(); return; }
    if (d.copy) { const l = b.querySelector("span"); try { await navigator.clipboard.writeText(d.copy); l.textContent = "تم نسخ الرابط"; toast("تم نسخ الرابط"); } catch { l.textContent = d.copy; } return; }
    if (d.rail) { const r = b.closest("section").querySelector(".rail"); const w = (r.firstElementChild?.getBoundingClientRect().width || 300) + 16; r.scrollBy({ left: d.rail === "next" ? -w : w, behavior: RM.matches ? "auto" : "smooth" }); return; }
    if (d.sw) { maker[d.sw] = d.c; refreshMaker(); return; }
    if (d.pat) { maker.pattern = d.pat; refreshMaker(); return; }
    if (d.mode) { maker.mode = d.mode; if (maker.mode === "pick" && !maker.team) maker.team = fav() && V.teamById.get(fav()) ? fav() : S.teams[0]?.id || null; refreshMaker(); return; }
    if (d.pick) { maker.team = d.pick; refreshMaker(); return; }
    if (d.random) { const pk = (a) => a[Math.floor(Math.random() * a.length)]; maker.c1 = pk(KITS); do { maker.c2 = pk(KITS); } while (maker.c2 === maker.c1); maker.pattern = pk(["plain", "stripes", "halves", "band"]); maker.no = String(1 + Math.floor(Math.random() * 23)); refreshMaker(); return; }
    if (d.lb != null) { openLb([...b.closest(".gallery, .bento").querySelectorAll("[data-src]")].map((x) => x.dataset.src), +d.lb); return; }
  });
  document.addEventListener("pointerover", (e) => {
    const sl = e.target.closest?.(".bslot");
    const br = e.target.closest?.("[data-bracket]");
    if (!br) return;
    br.querySelectorAll(".bslot").forEach((x) => x.classList.remove("path"));
    if (!sl) { br.classList.remove("hl"); return; }
    br.classList.add("hl");
    let cur = sl;
    while (cur) { cur.classList.add("path"); const nx = cur.dataset.next; cur = nx ? br.querySelector(`[data-bid="${nx}"]`) : null; }
  });
  document.addEventListener("pointerout", (e) => { const br = e.target.closest?.("[data-bracket]"); if (br && !br.contains(e.relatedTarget)) { br.classList.remove("hl"); br.querySelectorAll(".path").forEach((x) => x.classList.remove("path")); } });
  // desktop: hero layers follow the pointer a little
  document.addEventListener("pointermove", (e) => {
    if (RM.matches || e.pointerType !== "mouse") return;
    const hero = document.getElementById("hero"); if (!hero) return;
    const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
    hero.style.setProperty("--mx", x.toFixed(3)); hero.style.setProperty("--my", y.toFixed(3));
  }, { passive: true });
  document.addEventListener("pointerdown", (e) => { const b = e.target.closest?.(".btn"); if (!b) return; const r = b.getBoundingClientRect(); b.style.setProperty("--px", `${e.clientX - r.left}px`); b.style.setProperty("--py", `${e.clientY - r.top}px`); });
  const norm = (x) => String(x || "").replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/[\u064B-\u0652]/g, "").toLowerCase();
  function searchPeople(q) {
    const box = document.getElementById("presults"); if (!box) return;
    const n = norm(q).trim();
    if (n.length < 2) { box.hidden = true; box.innerHTML = ""; return; }
    const hits = [];
    for (const p of S.players) if (p.is_public && norm(p.name_ar).includes(n)) hits.push({ name: p.name_ar, team: V.teamById.get(p.team_id), href: `#player-${p.id}`, role: "لاعب" });
    for (const t of S.teams) for (const x of teamStaff(t)) if (norm(x.name).includes(n)) hits.push({ name: x.name, team: t, href: `#team-${t.id}`, role: x.role });
    box.hidden = false;
    box.innerHTML = hits.length ? `<p class="pr-n">${ar(hits.length, "نتيجة واحدة", "نتيجتان", "نتائج", "نتيجة")}</p>${hits.slice(0, 60).map((h) => `<a href="${esc(h.href)}" class="pr">${pkit(h.team, null, 34)}<span><b>${esc(h.name)}</b><small>${esc(h.role)} · ${esc(h.team?.name_ar || "")}</small></span>${ic("chev")}</a>`).join("")}` : `<p class="pr-n">لا يوجد اسم يطابق «${esc(q)}»</p>`;
  }
  document.addEventListener("input", (e) => { if (e.target.id === "mk-name") { maker.name = e.target.value; refreshMaker(false); } if (e.target.id === "psearch") searchPeople(e.target.value); });
  document.addEventListener("change", (e) => { const s = e.target.closest("select[data-filter]"); if (s) { ui[s.dataset.filter] = s.value; renderKeep(); } });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") { openSheet(false); closeLb(); } if (lbState && (e.key === "ArrowLeft" || e.key === "ArrowRight")) moveLb(e.key === "ArrowLeft" ? 1 : -1); });
  function renderKeep() { const y = window.scrollY; render(); window.scrollTo(0, y); }
  function openSheet(open) { document.getElementById("sheet").classList.toggle("open", open); document.getElementById("sheet-bg").classList.toggle("open", open); document.getElementById("sheet").setAttribute("aria-hidden", String(!open)); }
  document.getElementById("sheet-bg").addEventListener("click", () => openSheet(false));
  document.getElementById("sheet").addEventListener("click", (e) => { if (e.target.closest("a")) setTimeout(() => openSheet(false), 50); });

  // lightbox
  let lbState = null;
  const lb = document.getElementById("lb");
  function openLb(list, i) { lbState = { list, i }; showLb(); lb.classList.add("open"); }
  function showLb() { lb.querySelector("img").src = lbState.list[lbState.i]; }
  function moveLb(k) { if (!lbState) return; lbState.i = (lbState.i + k + lbState.list.length) % lbState.list.length; showLb(); }
  function closeLb() { lbState = null; lb.classList.remove("open"); }
  lb.addEventListener("click", (e) => { if (e.target.closest(".x") || e.target === lb) closeLb(); if (e.target.closest(".nx")) moveLb(1); if (e.target.closest(".pv")) moveLb(-1); });

  // ================================================================ data
  // match clock: a scheduled match turns "playing now" at kickoff and "awaiting result" ~55 min later,
  // with no score shown until the real result is entered in data.json
  const PLAY_MIN = 55;
  function applyClock() {
    if (!S) return false;
    const now = Date.now(); let changed = false;
    for (const m of S.matches) {
      if (m._raw === undefined) m._raw = { status: m.status, result_published: m.result_published };
      if (m._raw.status !== "scheduled" || !m.kickoff_at) continue;
      // actual_kickoff_at = when it really starts on the day; the published time (kickoff_at) stays as scheduled
      const k = new Date(m.actual_kickoff_at || m.kickoff_at).getTime();
      const want = now < k ? "scheduled" : now < k + PLAY_MIN * 6e4 ? "live" : "finished";
      if (m.status !== want || !!m._auto !== (want !== "scheduled")) {
        m.status = want; m.result_published = want === "finished" ? false : m._raw.result_published; m._auto = want !== "scheduled"; changed = true;
      }
    }
    return changed;
  }
  async function load(first) {
    try {
      const res = await fetch("data.json", { cache: "no-store" });
      if (!res.ok) throw new Error(res.status);
      const text = await res.text();
      if (text === lastJson) return;
      const d = JSON.parse(text);
      d.tournament.links = d.tournament.links || [];
      d.tournament.tiebreakers = d.tournament.tiebreakers || ["points", "gd", "gf"];
      lastJson = text; S = d; applyClock();
      if (first) render({ scroll: !!location.hash }); else renderKeep();
    } catch { if (!S) fail(); }
  }
  function fail() {
    app.innerHTML = `<div class="wrap page" style="padding-top:140px">${empty("تعذر تحميل بيانات البطولة", "تحقق من الاتصال ثم أعد المحاولة.", "info")}<div style="text-align:center;margin-top:16px"><button class="btn btn-dark" type="button" onclick="location.reload()">إعادة المحاولة</button></div></div>`;
  }
  const failTimer = setTimeout(() => { if (!S) fail(); }, 10000);
  load(true).then(() => clearTimeout(failTimer));
  setInterval(tick, 30000);
  // while a match is live, check for new goals every 30 seconds
  setInterval(() => {
    if (!S || document.visibilityState !== "visible") return;
    if (applyClock()) renderKeep();
    if (S.matches.some((m) => m.status === "live" || m._auto)) load(false);
  }, 30000);
}
