var K = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // src/kit.ts
  var kit_exports = {};
  __export(kit_exports, {
    GOAL_TYPES: () => GOAL_TYPES,
    STAGE_LABELS: () => STAGE_LABELS,
    STATUS_LABELS: () => STATUS_LABELS,
    TIEBREAKER_LABELS: () => TIEBREAKER_LABELS,
    computeScorers: () => computeScorers,
    computeStandings: () => computeStandings,
    dayKey: () => dayKey,
    daysLabel: () => daysLabel,
    daysUntil: () => daysUntil,
    eventsByMatch: () => eventsByMatch,
    fmtDate: () => fmtDate,
    fmtShortDate: () => fmtShortDate,
    fmtTime: () => fmtTime,
    fromLocalInput: () => fromLocalInput,
    initials: () => initials,
    isCounted: () => isCounted,
    isScoreVisible: () => isScoreVisible,
    scoreOf: () => scoreOf,
    teamRecord: () => teamRecord,
    toLocalInput: () => toLocalInput,
    tournamentStats: () => tournamentStats,
    winnerOf: () => winnerOf
  });

  // ../squ-cup/lib/compute.ts
  var GOAL_TYPES = /* @__PURE__ */ new Set(["goal", "penalty_goal", "own_goal"]);
  function isScoreVisible(m) {
    return m.status === "live" || m.status === "finished" && m.result_published;
  }
  function isCounted(m) {
    return m.status === "finished" && m.result_published && !!m.home_team_id && !!m.away_team_id;
  }
  function eventsByMatch(events) {
    var _a;
    const map = /* @__PURE__ */ new Map();
    for (const e of events) {
      const list = (_a = map.get(e.match_id)) != null ? _a : [];
      list.push(e);
      map.set(e.match_id, list);
    }
    for (const list of map.values()) {
      list.sort((a, b) => {
        var _a2, _b;
        return ((_a2 = a.minute) != null ? _a2 : 999) - ((_b = b.minute) != null ? _b : 999) || a.created_at.localeCompare(b.created_at);
      });
    }
    return map;
  }
  function scoreOf(m, events) {
    let home = 0;
    let away = 0;
    for (const e of events) {
      if (e.match_id !== m.id || !GOAL_TYPES.has(e.type)) continue;
      if (e.team_id === m.home_team_id) home++;
      else if (e.team_id === m.away_team_id) away++;
    }
    return { home, away };
  }
  function winnerOf(m, s) {
    if (!isCounted(m)) return null;
    if (s.home > s.away) return m.home_team_id;
    if (s.away > s.home) return m.away_team_id;
    if (m.home_pens != null && m.away_pens != null && m.home_pens !== m.away_pens) {
      return m.home_pens > m.away_pens ? m.home_team_id : m.away_team_id;
    }
    return null;
  }
  function blankRow(team) {
    return { team, p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, gd: 0, pts: 0, cardPoints: 0, form: [], position: 0, tiedUnresolved: false };
  }
  function tally(teams, results, t) {
    const rows = /* @__PURE__ */ new Map();
    for (const team of teams) rows.set(team.id, blankRow(team));
    for (const r of results) {
      const h = rows.get(r.home);
      const a = rows.get(r.away);
      if (!h || !a) continue;
      h.p++;
      a.p++;
      h.gf += r.hs;
      h.ga += r.as;
      a.gf += r.as;
      a.ga += r.hs;
      if (r.hs > r.as) {
        h.w++;
        a.l++;
        h.pts += t.points_win;
        a.pts += t.points_loss;
        h.form.push("W");
        a.form.push("L");
      } else if (r.hs < r.as) {
        a.w++;
        h.l++;
        a.pts += t.points_win;
        h.pts += t.points_loss;
        a.form.push("W");
        h.form.push("L");
      } else {
        h.d++;
        a.d++;
        h.pts += t.points_draw;
        a.pts += t.points_draw;
        h.form.push("D");
        a.form.push("D");
      }
    }
    for (const row of rows.values()) {
      row.gd = row.gf - row.ga;
      row.form = row.form.slice(-5);
    }
    return rows;
  }
  function rankBy(rows, rules, results, t) {
    var _a;
    if (rows.length <= 1 || rules.length === 0) return [rows];
    const [rule, ...rest] = rules;
    let value;
    if (rule.startsWith("h2h_")) {
      const ids = new Set(rows.map((r) => r.team.id));
      const mini = tally(
        rows.map((r) => r.team),
        results.filter((x) => ids.has(x.home) && ids.has(x.away)),
        t
      );
      const key = rule === "h2h_points" ? "pts" : rule === "h2h_gd" ? "gd" : "gf";
      value = (r) => mini.get(r.team.id)[key];
    } else if (rule === "lot") {
      value = (r) => r.team.lot_order == null ? -9999 : -r.team.lot_order;
    } else {
      value = (r) => {
        switch (rule) {
          case "points":
            return r.pts;
          case "gd":
            return r.gd;
          case "gf":
            return r.gf;
          case "wins":
            return r.w;
          case "ga_low":
            return -r.ga;
          case "fair_play":
            return -r.cardPoints;
          default:
            return 0;
        }
      };
    }
    const buckets = /* @__PURE__ */ new Map();
    for (const r of rows) {
      const v = value(r);
      buckets.set(v, [...(_a = buckets.get(v)) != null ? _a : [], r]);
    }
    const sortedKeys = [...buckets.keys()].sort((a, b) => b - a);
    const out = [];
    for (const k of sortedKeys) {
      const bucket = buckets.get(k);
      if (bucket.length === 1) out.push(bucket);
      else out.push(...rankBy(bucket, rest, results, t));
    }
    return out;
  }
  function computeStandings(snap) {
    const { tournament: t, groups, teams, matches, events } = snap;
    const byMatch = eventsByMatch(events);
    return [...groups].sort((a, b) => a.sort_order - b.sort_order || a.name.localeCompare(b.name, "ar")).map((g) => {
      var _a;
      const groupTeams = teams.filter((x) => x.group_id === g.id);
      const groupMatches = matches.filter((m) => m.stage === "group" && m.group_id === g.id && isCounted(m)).sort((a, b) => {
        var _a2, _b;
        return ((_a2 = a.kickoff_at) != null ? _a2 : "").localeCompare((_b = b.kickoff_at) != null ? _b : "");
      });
      const results = groupMatches.map((m) => {
        var _a2;
        const s = scoreOf(m, (_a2 = byMatch.get(m.id)) != null ? _a2 : []);
        return { home: m.home_team_id, away: m.away_team_id, hs: s.home, as: s.away };
      });
      const rowsMap = tally(groupTeams, results, t);
      for (const m of groupMatches) {
        for (const e of (_a = byMatch.get(m.id)) != null ? _a : []) {
          const row = rowsMap.get(e.team_id);
          if (!row) continue;
          if (e.type === "yellow") row.cardPoints += 1;
          if (e.type === "red") row.cardPoints += 3;
        }
      }
      const rules = t.tiebreakers.length ? t.tiebreakers : ["points", "gd", "gf"];
      const ranked = rankBy([...rowsMap.values()], rules, results, t);
      const rows = [];
      let pos = 1;
      for (const bucket of ranked) {
        const sorted = [...bucket].sort((a, b) => a.team.name_ar.localeCompare(b.team.name_ar, "ar"));
        const unresolved = sorted.length > 1 && sorted.some((r) => r.p > 0);
        for (const r of sorted) {
          r.position = pos;
          r.tiedUnresolved = unresolved;
          rows.push(r);
        }
        pos += sorted.length;
      }
      return { groupId: g.id, rows, played: groupMatches.length };
    });
  }
  function computeScorers(snap) {
    var _a;
    const visible = new Set(snap.matches.filter(isScoreVisible).map((m) => m.id));
    const players = new Map(snap.players.map((p) => [p.id, p]));
    const teams = new Map(snap.teams.map((t) => [t.id, t]));
    const tally2 = /* @__PURE__ */ new Map();
    for (const e of snap.events) {
      if (!visible.has(e.match_id) || !e.player_id) continue;
      if (e.type !== "goal" && e.type !== "penalty_goal") continue;
      const cur = (_a = tally2.get(e.player_id)) != null ? _a : { goals: 0, penalties: 0 };
      cur.goals++;
      if (e.type === "penalty_goal") cur.penalties++;
      tally2.set(e.player_id, cur);
    }
    const rows = [];
    for (const [pid, v] of tally2) {
      const player = players.get(pid);
      if (!player || !player.is_public) continue;
      rows.push({ player, team: teams.get(player.team_id), goals: v.goals, penalties: v.penalties, rank: 0 });
    }
    rows.sort((a, b) => b.goals - a.goals || a.penalties - b.penalties || a.player.name_ar.localeCompare(b.player.name_ar, "ar"));
    let last = -1;
    rows.forEach((r, i) => {
      if (r.goals !== last) r.rank = i + 1;
      else r.rank = rows[i - 1].rank;
      last = r.goals;
    });
    return rows;
  }
  function teamRecord(snap, teamId) {
    var _a;
    const byMatch = eventsByMatch(snap.events);
    const rec = { p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0 };
    for (const m of snap.matches) {
      if (!isCounted(m)) continue;
      if (m.home_team_id !== teamId && m.away_team_id !== teamId) continue;
      const s = scoreOf(m, (_a = byMatch.get(m.id)) != null ? _a : []);
      const mine = m.home_team_id === teamId ? s.home : s.away;
      const theirs = m.home_team_id === teamId ? s.away : s.home;
      rec.p++;
      rec.gf += mine;
      rec.ga += theirs;
      if (mine > theirs) rec.w++;
      else if (mine < theirs) rec.l++;
      else rec.d++;
    }
    return rec;
  }
  function tournamentStats(snap) {
    var _a;
    const counted = snap.matches.filter(isCounted);
    const byMatch = eventsByMatch(snap.events);
    let goals = 0;
    for (const m of counted) {
      const s = scoreOf(m, (_a = byMatch.get(m.id)) != null ? _a : []);
      goals += s.home + s.away;
    }
    let topAttack = null;
    let bestDefence = null;
    for (const team of snap.teams) {
      const r = teamRecord(snap, team.id);
      if (r.p === 0) continue;
      if (!topAttack || r.gf > topAttack.gf) topAttack = { team, gf: r.gf };
      if (!bestDefence || r.ga < bestDefence.ga) bestDefence = { team, ga: r.ga };
    }
    return {
      teams: snap.teams.length,
      played: counted.length,
      goals,
      avgGoals: counted.length ? Math.round(goals / counted.length * 10) / 10 : 0,
      topAttack,
      bestDefence
    };
  }
  var TIEBREAKER_LABELS = {
    points: "\u0627\u0644\u0646\u0642\u0627\u0637",
    gd: "\u0641\u0627\u0631\u0642 \u0627\u0644\u0623\u0647\u062F\u0627\u0641",
    gf: "\u0627\u0644\u0623\u0647\u062F\u0627\u0641 \u0627\u0644\u0645\u0633\u062C\u0644\u0629",
    wins: "\u0639\u062F\u062F \u0645\u0631\u0627\u062A \u0627\u0644\u0641\u0648\u0632",
    ga_low: "\u0627\u0644\u0623\u0642\u0644 \u0627\u0633\u062A\u0642\u0628\u0627\u0644\u064B\u0627 \u0644\u0644\u0623\u0647\u062F\u0627\u0641",
    h2h_points: "\u0646\u0642\u0627\u0637 \u0627\u0644\u0645\u0648\u0627\u062C\u0647\u0627\u062A \u0627\u0644\u0645\u0628\u0627\u0634\u0631\u0629",
    h2h_gd: "\u0641\u0627\u0631\u0642 \u0623\u0647\u062F\u0627\u0641 \u0627\u0644\u0645\u0648\u0627\u062C\u0647\u0627\u062A \u0627\u0644\u0645\u0628\u0627\u0634\u0631\u0629",
    h2h_gf: "\u0623\u0647\u062F\u0627\u0641 \u0627\u0644\u0645\u0648\u0627\u062C\u0647\u0627\u062A \u0627\u0644\u0645\u0628\u0627\u0634\u0631\u0629",
    fair_play: "\u0627\u0644\u0644\u0639\u0628 \u0627\u0644\u0646\u0638\u064A\u0641 (\u0627\u0644\u0628\u0637\u0627\u0642\u0627\u062A)",
    lot: "\u0627\u0644\u0642\u0631\u0639\u0629"
  };
  var STAGE_LABELS = {
    group: "\u062F\u0648\u0631 \u0627\u0644\u0645\u062C\u0645\u0648\u0639\u0627\u062A",
    r16: "\u062F\u0648\u0631 \u0627\u0644\u064016",
    qf: "\u0631\u0628\u0639 \u0627\u0644\u0646\u0647\u0627\u0626\u064A",
    sf: "\u0646\u0635\u0641 \u0627\u0644\u0646\u0647\u0627\u0626\u064A",
    third: "\u062A\u062D\u062F\u064A\u062F \u0627\u0644\u0645\u0631\u0643\u0632 \u0627\u0644\u062B\u0627\u0644\u062B",
    final: "\u0627\u0644\u0646\u0647\u0627\u0626\u064A"
  };
  var STATUS_LABELS = {
    scheduled: "\u0644\u0645 \u062A\u0628\u062F\u0623",
    live: "\u062C\u0627\u0631\u064A\u0629 \u0627\u0644\u0622\u0646",
    finished: "\u0627\u0646\u062A\u0647\u062A",
    postponed: "\u0645\u0624\u062C\u0644\u0629",
    cancelled: "\u0645\u0644\u063A\u0627\u0629"
  };

  // ../squ-cup/lib/format.ts
  var TZ = "Asia/Muscat";
  var LOCALE = "ar-OM-u-nu-latn";
  function fmtDate(iso, opts = {}) {
    if (!iso) return "";
    const d = iso.length === 10 ? /* @__PURE__ */ new Date(iso + "T12:00:00+04:00") : new Date(iso);
    return new Intl.DateTimeFormat(LOCALE, { timeZone: TZ, weekday: "long", day: "numeric", month: "long", ...opts }).format(d);
  }
  function fmtShortDate(iso) {
    return fmtDate(iso, { weekday: "short", day: "numeric", month: "short" });
  }
  function fmtTime(iso) {
    if (!iso) return "";
    return new Intl.DateTimeFormat(LOCALE, { timeZone: TZ, hour: "numeric", minute: "2-digit" }).format(new Date(iso));
  }
  function dayKey(iso) {
    if (!iso) return "tbd";
    const d = new Date(new Date(iso).getTime() + 4 * 36e5);
    return d.toISOString().slice(0, 10);
  }
  function toLocalInput(iso) {
    if (!iso) return "";
    return new Date(new Date(iso).getTime() + 4 * 36e5).toISOString().slice(0, 16);
  }
  function fromLocalInput(v) {
    if (!v) return null;
    return (/* @__PURE__ */ new Date(v + ":00+04:00")).toISOString();
  }
  function daysUntil(dateStr, now = /* @__PURE__ */ new Date()) {
    if (!dateStr) return null;
    const target = (/* @__PURE__ */ new Date(dateStr + "T00:00:00+04:00")).getTime();
    return Math.ceil((target - now.getTime()) / 864e5);
  }
  function daysLabel(n) {
    if (n === 1) return "\u064A\u0648\u0645 \u0648\u0627\u062D\u062F";
    if (n === 2) return "\u064A\u0648\u0645\u0627\u0646";
    if (n <= 10) return `${n} \u0623\u064A\u0627\u0645`;
    return `${n} \u064A\u0648\u0645\u064B\u0627`;
  }
  function initials(name) {
    var _a, _b;
    const words = name.replace(/^(فريق|نادي)\s+/, "").trim().split(/\s+/);
    const w = ((_a = words[0]) != null ? _a : "").replace(/^ال(?=..)/, "");
    const ch = (_b = w[0]) != null ? _b : "\u061F";
    return ch === "\u0647" ? "\u0647\u0640" : ch;
  }
  return __toCommonJS(kit_exports);
})();
