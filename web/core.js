"use strict";
const Slip = (() => {
  const dirs = "URDL",
    symbols = "↑→↓←";
  const dr = [-1, 0, 1, 0],
    dc = [0, 1, 0, -1];
  function build(rows) {
    if (
      !Array.isArray(rows) ||
      rows.length !== 5 ||
      !rows.every((v) => typeof v === "string" && v.length === 6 && /^[.SG#URDL]+$/.test(v))
    )
      throw Error("地图应为 6 列 5 行。");
    const map = rows.join(""),
      start = map.indexOf("S"),
      goal = map.indexOf("G");
    if (start < 0 || goal < 0 || start !== map.lastIndexOf("S") || goal !== map.lastIndexOf("G"))
      throw Error("地图需要一个起点和一个终点。");
    function sail(p, d) {
      const x = (p % 6) + dc[d],
        y = Math.floor(p / 6) + dr[d];
      const q = x + y * 6;
      return x >= 0 && x < 6 && y >= 0 && y < 5 && map[q] !== "#" ? q : p;
    }
    const step = Array.from(dirs, (_, d) =>
      Array.from(map, (_, p) => {
        const mid = sail(p, d);
        const flow = dirs.indexOf(map[mid]);
        return { mid, end: mid !== p && flow >= 0 ? sail(mid, flow) : mid };
      }),
    );
    const next = step.map((a) => a.map((e) => e.end));
    return { map, rows, start, goal, step, next };
  }
  function advance(board, front, dir) {
    const jump = board.next[dir];
    let m = front.lost,
      lost = 1 << front.main;
    while (m) {
      const p = 31 - Math.clz32(m & -m);
      lost |= 1 << jump[p];
      m &= m - 1;
    }
    return { main: jump[front.main], lost };
  }
  const initial = (b) => ({ main: b.start, lost: 0 });
  const won = (b, f) => f.main === b.goal && (f.lost & ~(1 << b.goal)) === 0;
  function route(b, tape, skip = -1) {
    const stops = [b.start],
      via = [];
    for (let k = 0; k < tape.length; k++) {
      const d = dirs.indexOf(tape[k]),
        p = stops.at(-1);
      if (d < 0) throw Error("未知方向");
      const { mid, end } = b.step[d][p];
      via.push(skip === k ? p : mid);
      stops.push(skip === k ? p : end);
    }
    return { stops, via, arrived: stops.at(-1) === b.goal };
  }
  function audit(b, tape) {
    const outcomes = Array.from({ length: tape.length + 1 }, (_, i) => route(b, tape, i - 1));
    const count = outcomes.filter((v) => v.arrived).length;
    let front = initial(b);
    for (const d of tape) front = advance(b, front, dirs.indexOf(d));
    return { front, outcomes, count, perfect: won(b, front) };
  }
  // Search over the exact set of outcomes after zero and one erasure.
  function shortest(b, from = initial(b), limit = 45000) {
    const key = (x) => x.lost * 32 + x.main;
    const queue = [from],
      parent = [-1],
      by = [""];
    const seen = new Set([key(from)]);
    for (let i = 0; i < queue.length && i < limit; i++) {
      const f = queue[i];
      if (won(b, f)) {
        let tape = "";
        for (let j = i; j; j = parent[j]) tape = by[j] + tape;
        return { tape, visited: i + 1 };
      }
      for (let d = 0; d < 4; d++) {
        const a = advance(b, f, d),
          id = key(a);
        if (seen.has(id)) continue;
        seen.add(id);
        queue.push(a);
        parent.push(i);
        by.push(dirs[d]);
      }
    }
    return { tape: null, visited: Math.min(queue.length, limit), limited: queue.length > limit };
  }
  return { build, dirs, symbols, initial, advance, route, audit, shortest, won };
})();
if (typeof module !== "undefined") module.exports = Slip;
