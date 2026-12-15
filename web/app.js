"use strict";
const $ = (id) => document.getElementById(id),
  sea = seaside($("sea"));
const { build, dirs, symbols, shortest, audit } = Slip;
const symbol = (d) => symbols[dirs.indexOf(d)];
let index,
  board,
  opt,
  run,
  tape,
  skip,
  animation = null,
  step = -1,
  sound = false,
  audio,
  results = {},
  draft,
  brush = "#",
  imported = "",
  completed = false;
const counts = [1, 30, 4, 4, 7, 17, 1, 6, 2, 2, 68, 3];
const key = "SlipPost-v1",
  limit = 36;
try {
  const prior = JSON.parse(localStorage.getItem(key) || "{}");
  for (let k = 0; k < ports.length; k++)
    if (Number.isInteger(prior[k]) && prior[k] > 0 && prior[k] <= limit) results[k] = prior[k];
} catch {}
function playNote(index) {
  if (!sound) return;
  try {
    audio ??= new AudioContext();
    if (audio.state === "suspended") audio.resume();
    const osc = audio.createOscillator(),
      amp = audio.createGain(),
      t = audio.currentTime;
    osc.frequency.value = [392, 493.88, 587.33, 659.25, 783.99][index];
    amp.gain.setValueAtTime(0.0001, t);
    amp.gain.exponentialRampToValueAtTime(0.04, t + 0.01);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + 0.32);
    osc.connect(amp);
    amp.connect(audio.destination);
    osc.start(t);
    osc.stop(t + 0.34);
  } catch {
    sound = false;
    $("sound").textContent = "♪ 关";
  }
}
function enter(i, custom = null, plan = "") {
  index = i;
  const [name, note, rows] = custom || ports[i];
  board = build(rows);
  opt = shortest(board);
  $("harbor").textContent = name;
  $("note").textContent = note;
  $("number").textContent =
    i < 0 ? "原创海图　/　FREE SAIL" : `第 ${String(i + 1).padStart(2, "0")} 岛　/　12`;
  $("prev").disabled = i === 0;
  $("next").disabled = i === ports.length - 1;
  sea.background(board, i);
  completed = false;
  setTape(plan);
}
function stop() {
  animation = null;
  step = -1;
  $("play").textContent = "▶　试航";
  $("tape")
    .querySelectorAll("button")
    .forEach((el) => el.classList.remove("active"));
}
function setTape(s) {
  stop();
  tape = s;
  skip = -1;
  run = audit(board, tape);
  const saved = results[index];
  if (run.perfect && index >= 0 && (!saved || saved > s.length)) {
    results[index] = s.length;
    try {
      localStorage.setItem(key, JSON.stringify(results));
    } catch {}
  }
  if (!completed && run.perfect) playNote(4);
  completed = run.perfect;
  $("length").textContent = `${s.length} 步　/　最短 ${opt.tape?.length ?? "?"}`;
  $("score").textContent = run.count + " / " + run.outcomes.length;
  $("bar").firstElementChild.style.width = (run.count * 100) / run.outcomes.length + "%";
  $("bar").classList.toggle("won", run.perfect);
  $("advance").hidden = !run.perfect;
  $("advance").textContent =
    index === ports.length - 1 || index < 0 ? "邮件已送达　·　返回航海图" : "邮件已送达　·　下一岛 →";
  $("fail").disabled = run.perfect || !tape;
  $("play").disabled = !tape;
  $("remove").disabled = !tape;
  $("reset").disabled = !tape;
  $("hint").disabled = run.perfect || s.length >= limit;
  $("loss").replaceChildren();
  run.outcomes.forEach((item, i) => {
    const label = i === 0 ? "完整接收" : `漏收第 ${i} 步　${symbol(s[i - 1])}`;
    $("loss").add(new Option(label + (item.arrived ? "　✓" : "　×"), i - 1));
  });
  $("tape").replaceChildren();
  if (!tape) $("tape").innerHTML = "<span>点下方方向键，写下第一步。</span>";
  for (const [k, d] of [...tape].entries()) {
    const btn = document.createElement("button");
    btn.textContent = symbol(d);
    btn.title = "漏收第 " + (k + 1) + " 步";
    btn.setAttribute("aria-label", btn.title);
    btn.className = run.outcomes[k + 1].arrived ? "safe" : "";
    btn.onclick = () => choose(skip === k ? -1 : k);
    $("tape").append(btn);
  }
  choose(-1);
}
function choose(k) {
  stop();
  skip = k;
  $("loss").value = k;
  $("tape")
    .querySelectorAll("button")
    .forEach((btn, i) => btn.classList.toggle("omit", i === k));
  const current = run.outcomes[k + 1];
  $("message").textContent = run.perfect
    ? tape.length === opt.tape?.length
      ? index < 0
        ? "金色邮戳！最短航线通过全部测试。"
        : "金色邮戳！本关有 " + counts[index] + " 条最短航线，你找到了一条。"
      : "每种情况都能送达！可以再试试缩短航线。"
    : !tape
      ? "先试试完整航线，再看看哪一步漏掉会偏航。"
      : k < 0
        ? current.arrived
          ? "正常送达，但漏收某一步仍会偏航。"
          : "完整接收时，纸船还没停在投递码头。"
        : `漏收第 ${k + 1} 步时，${current.arrived ? "仍然抵达码头。" : "这条航线会偏航。"}`;
  render(performance.now());
}
function append(d) {
  if (tape.length >= limit) {
    $("message").textContent = "电报最多 36 步，请撤回几步再试。";
    return;
  }
  playNote(dirs.indexOf(d));
  setTape(tape + d);
}
function render(now) {
  let p = tape.length;
  if (animation !== null) {
    p = Math.min(tape.length, Math.max(0, (now - animation) / 360));
    if (Math.floor(p) !== step) {
      step = Math.floor(p);
      if (step < tape.length && step !== skip) playNote(dirs.indexOf(tape[step]));
      $("tape")
        .querySelectorAll("button")
        .forEach((btn, i) => btn.classList.toggle("active", i === step));
    }
    if (p === tape.length) stop();
  }
  const ghosts = skip < 0 ? run.outcomes.slice(1).map((v) => v.stops.at(-1)) : [];
  sea.draw(board, run.outcomes[skip + 1], ghosts, now * 0.001, p, run.perfect && animation === null);
}
const reduced = matchMedia("(prefers-reduced-motion:reduce)");
let last = 0;
function loop(now) {
  if (animation !== null || (!reduced.matches && now - last > 65)) {
    render(now);
    last = now;
  }
  requestAnimationFrame(loop);
}
function sail() {
  animation = performance.now();
  step = -1;
  $("play").textContent = "■　停止";
}
for (const b of document.querySelectorAll("#pad button")) b.onclick = () => append(b.dataset.dir);
$("loss").onchange = (e) => choose(+e.target.value);
$("remove").onclick = () => setTape(tape.slice(0, -1));
$("reset").onclick = () => setTape("");
$("play").onclick = () => {
  if (animation === null) sail();
  else choose(skip);
};
$("fail").onclick = () => {
  for (let j = 1; j <= run.outcomes.length; j++) {
    const k = (skip + 1 + j) % run.outcomes.length;
    if (!run.outcomes[k].arrived) {
      choose(k - 1);
      sail();
      return;
    }
  }
};
$("hint").onclick = () => {
  const res = shortest(board, run.front);
  if (!res.tape || res.tape.length + tape.length > limit) {
    $("message").textContent =
      `从当前航线未找到预算内的补法。请撤回几步，或从起点尝试 ${symbol(opt.tape[0])}。`;
    return;
  }
  $("message").textContent =
    `建议下一步 ${symbol(res.tape[0])}　·　保留当前指令，最少还需 ${res.tape.length} 步。`;
};
$("sound").onclick = () => {
  sound = !sound;
  $("sound").textContent = sound ? "♪ 开" : "♪ 关";
  playNote(0);
};
$("guide").onclick = () => $("manual").showModal();
$("prev").onclick = () => enter(index < 0 ? 0 : index - 1);
$("next").onclick = () => enter(index + 1);
$("advance").onclick = () => (index < 0 || index === ports.length - 1 ? browse() : enter(index + 1));
function browse() {
  $("islands").replaceChildren();
  ports.forEach(([name, note, rows], i) => {
    const b = document.createElement("button"),
      best = results[i],
      gold = best && best === shortest(build(rows)).tape.length;
    b.className = gold ? "gold" : best ? "done" : "";
    b.innerHTML = `<small>${String(i + 1).padStart(2, "0")}　/　${gold ? "★" : best ? "✓" : "○"}</small><b>${name}</b><span>${best ? best + " 步" : "尚未送达"}</span>`;
    b.onclick = () => {
      $("map").close();
      enter(i);
    };
    $("islands").append(b);
  });
  $("map").showModal();
}
$("browse").onclick = browse;
document.querySelectorAll("[data-close]").forEach((b) => (b.onclick = () => b.closest("dialog").close()));
document.addEventListener("keydown", (e) => {
  if (
    document.querySelector("dialog[open]") ||
    e.target.matches("select,input") ||
    e.ctrlKey ||
    e.metaKey ||
    e.altKey
  )
    return;
  const d = { ArrowUp: "U", ArrowRight: "R", ArrowDown: "D", ArrowLeft: "L" }[e.key];
  if (!d && e.key !== "Backspace") return;
  e.preventDefault();
  if (e.repeat) return;
  if (d) append(d);
  else setTape(tape.slice(0, -1));
});
$("share").onclick = () => {
  const body = {
    name: "SlipPost",
    version: 1,
    rows: board.rows,
    tape,
    arrived: run.outcomes.map((v) => v.arrived),
    shortest: opt.tape.length,
  };
  const a = document.createElement("a");
  a.download = "SlipPost-route.json";
  a.href = URL.createObjectURL(new Blob([JSON.stringify(body, null, 2)], { type: "application/json" }));
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
};
const icons = { ".": "水", "#": "礁", S: "船", G: "旗", U: "↑", R: "→", D: "↓", L: "←" };
function edit() {
  $("paints").replaceChildren();
  $("draft").replaceChildren();
  for (const [v, s] of Object.entries(icons)) {
    const b = document.createElement("button");
    b.setAttribute("aria-pressed", v === brush);
    b.textContent = s;
    b.onclick = () => {
      brush = v;
      edit();
    };
    $("paints").append(b);
  }
  draft.forEach((v, i) => {
    const b = document.createElement("button");
    b.textContent = icons[v];
    b.className = "cell" + (v === "#" ? "rock" : v === "." ? "sea" : v);
    b.onclick = () => {
      if (["S", "G"].includes(v) && v !== brush) {
        $("warning").textContent = "先用船或旗画笔把这个标记移到别处。";
        return;
      }
      if (["S", "G"].includes(brush)) draft[draft.indexOf(brush)] = ".";
      draft[i] = brush;
      imported = "";
      $("warning").textContent = "";
      edit();
    };
    $("draft").append(b);
  });
}
$("make").onclick = () => {
  draft = [...board.map];
  imported = "";
  $("warning").textContent = "";
  edit();
  $("editor").showModal();
};
$("read").onclick = () => $("file").click();
$("file").onchange = async () => {
  const f = $("file").files[0];
  $("file").value = "";
  if (!f) return;
  try {
    if (f.size > 10000) throw Error("文件超过 10 KB");
    const data = JSON.parse(await f.text());
    if (
      data.name !== "SlipPost" ||
      data.version !== 1 ||
      typeof data.tape !== "string" ||
      !/^[URDL]{0,36}$/.test(data.tape)
    )
      throw Error("请载入 SlipPost 航线文件");
    const b = build(data.rows);
    draft = [...b.map];
    imported = data.tape;
    edit();
    $("warning").textContent = "已载入海图与电报，点击试航可重新检验。";
  } catch (e) {
    $("warning").textContent = e.message;
  }
};
$("launch").onclick = () => {
  const rows = draft.join("").match(/.{6}/g);
  const res = shortest(build(rows));
  if (!res.tape || res.tape.length > limit) {
    $("warning").textContent = res.limited
      ? "搜索达到上限，无法确认解。试试调整礁石。"
      : "没有 36 步内的可靠航线。";
    return;
  }
  $("editor").close();
  enter(-1, ["自制海岛", "你的海图已就绪。试试能否用最短电报完成投递。", rows], imported);
};
enter(0);
requestAnimationFrame(loop);
