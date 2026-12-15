const test = require("node:test"),
  assert = require("node:assert/strict");
const ports = require("../web/ports");
const { build, route, dirs, audit, shortest, won, initial, advance } = require("../web/core");
const par = [4, 8, 9, 10, 7, 9, 8, 11, 9, 10, 12, 13];
const ways = [1, 30, 4, 4, 7, 17, 1, 6, 2, 2, 68, 3];
test("All twelve shortest paths and each possible erasure", () => {
  ports.forEach(([name, _, rows], i) => {
    const b = build(rows),
      { tape } = shortest(b);
    assert.equal(tape.length, par[i]);
    assert.ok(audit(b, tape).perfect);
    for (let j = 0; j < tape.length; j++) {
      const reduced = tape.slice(0, j) + tape.slice(j + 1);
      assert.ok(route(b, reduced).arrived);
      assert.ok(!audit(b, reduced).perfect);
    }
  });
});
test("Count equally short telegrams with a separate layered DP", () => {
  for (let i = 0; i < ports.length; i++) {
    const b = build(ports[i][2]);
    let layer = [{ f: initial(b), n: 1 }];
    let wins = 0;
    for (let k = 0; k < par[i]; k++) {
      assert.equal(wins, 0);
      const next = new Map();
      for (const { f, n } of layer)
        for (let d = 0; d < 4; d++) {
          const v = advance(b, f, d);
          if (won(b, v)) {
            wins += n;
            continue;
          }
          const id = v.main + 32 * v.lost;
          if (!next.has(id)) next.set(id, { f: v, n: 0 });
          next.get(id).n += n;
        }
      layer = [...next.values()];
    }
    assert.equal(wins, ways[i]);
  }
});
test("Frontier equals all explicit single-deletion paths", () => {
  let seed = 233;
  const rand = () => (seed = (seed * 16807) % 2147483647) % 4;
  for (const entry of ports) {
    const b = build(entry[2]);
    for (let k = 0; k < 150; k++) {
      const s = Array.from({ length: k % 37 }, () => dirs[rand()]).join("");
      const { front, perfect, outcomes } = audit(b, s);
      const lost = outcomes.slice(1).reduce((m, o) => m | (1 << o.stops.at(-1)), 0);
      assert.equal(lost, front.lost);
      assert.equal(
        perfect,
        outcomes.every((r) => r.arrived),
      );
    }
  }
});
test("Currents do not chain, no movement on erasure, dock is not absorbing", () => {
  const b = build(["SRRG..", "......", "......", "......", "......"]);
  assert.deepEqual(route(b, "R").stops, [0, 2]);
  assert.deepEqual(route(b, "RRR").stops, [0, 2, 3, 4]);
  assert.deepEqual(route(b, "RL").stops, [0, 2, 2]);
  assert.deepEqual(route(b, "R", 0).stops, [0, 0]);
  assert.throws(() => build(["SSG..."]));
  assert.throws(() => build(["SSG...", "......", "......", "......", "......"]));
  assert.throws(() => route(b, "Y"));
});
test("No route, budget cutoff and shortest suffix", () => {
  const b = build(["S#G...", "######", "......", "......", "......"]);
  assert.equal(shortest(b).tape, null);
  assert.equal(shortest(b).limited, false);
  const first = build(ports[0][2]);
  assert.equal(shortest(first, initial(first), 1).limited, true);
  assert.equal(shortest(first, audit(first, "RR").front).tape, "RR");
});
