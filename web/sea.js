"use strict";
function seaside(el) {
  const c = el.getContext("2d");
  const point = (p) => [170 + 140 * (p % 6), 258 + 107 * Math.floor(p / 6)];
  const frame = document.createElement("canvas");
  frame.width = 1040;
  frame.height = 800;
  const g = frame.getContext("2d");
  const tau = Math.PI * 2;
  let seed = 738;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  function grad(x, y, x1, y1, ...colors) {
    const a = g.createLinearGradient(x, y, x1, y1);
    colors.forEach((color, i) => a.addColorStop(i / (colors.length - 1), color));
    return a;
  }
  function path(d, color, ink, width = 2) {
    const k = new Path2D(d);
    if (color) {
      g.fillStyle = color;
      g.fill(k);
    }
    if (ink) {
      g.strokeStyle = ink;
      g.lineWidth = width;
      g.stroke(k);
    }
  }
  function oval(x, y, w, h, color) {
    g.fillStyle = color;
    g.beginPath();
    g.ellipse(x, y, w, h, 0, 0, tau);
    g.fill();
  }
  function wood(x, y, w, h, color) {
    g.fillStyle = color;
    g.fillRect(x, y, w, h);
  }
  function island(x, y, k, forest) {
    g.save();
    g.translate(x, y);
    g.scale(k, k);
    oval(0, 15, 59, 31, "#c9f8de8f");
    oval(0, 17, 54, 29, "#1564778a");
    path("M-49 7Q-55 -6 -28 -24L1 -30L41 -17L50 11L38 29L7 37L-19 32L-43 27Z", "#8d6948");
    path("M-43 10l17 11 5 11-21-5zM4 17L30 1L48 13L37 28L7 37Z", "#5a5540");
    path("M-48 4Q-51 -10 -28 -23L-6 -31L40 -17L50 10L38 19L3 27L-19 22L-47 14Z", "#f7c47c");
    path("M-43 -4L-34 -23L-6 -35L29 -26L42 -8L45 4L32 12L0 17L-22 14L-42 7Z", "#388364");
    path("M-43 -8L-32 -23L-6 -35L29 -26L42 -8L28 5L-8 10L-31 5Z", "#81bd62");
    path("M-43 -8L-32 -23L-6 -35L29 -26L6 -22L-26 -7Z", "#bedb73");
    if (forest)
      for (const [xx, yy, l] of [
        [-24, 0, 0.73],
        [0, -7, 1],
        [18, 5, 0.6],
      ]) {
        g.save();
        g.translate(xx, yy);
        g.scale(l, l);
        oval(4, 1, 15, 5, "#22634e7a");
        wood(-3, -20, 6, 21, "#704333");
        path(
          "M0 -70L-14 -39L-8 -40L-21 -20L-14 -20L-24 -10L0 -6L22 -12L13 -19L19 -20L8 -38L14 -37Z",
          "#114a49",
        );
        path("M0 -70L-14 -39L-8 -40L-21 -20L-14 -20L-24 -10L-2 -16L-7 -21L2 -26L-3 -39L2 -44Z", "#2d7956");
        g.restore();
      }
    else {
      path("M-29 8L-35 -11L-19 -36L3 -43L17 -11L8 5Z", "#436375");
      path("M-35 -11L-19 -36L3 -43L-9 -17L-3 5L-29 8Z", "#759298");
      path("M-19 -36L3 -43L-9 -17L-35 -11Z", "#c5c3a1");
      path("M0 8L14 -19L30 -16L38 0L31 10Z", "#426373");
      path("M0 8L14 -19L26 -8L21 4Z", "#94aaa0");
    }
    for (let i = 0; i < 4; i++) oval(rand() * 36 - 29, rand() * 8 + 7, 2.3, 1.8, "#f7db6d");
    g.restore();
  }
  function dock(x, y) {
    g.save();
    g.translate(x, y);
    oval(0, 8, 55, 40, "#ffdf7a75");
    for (let i = 0; i < 6; i++) {
      wood(-39, -25 + i * 10, 78, 12, "#8b492c");
      wood(-39, -25 + i * 10, 78, 8, i % 2 ? "#db8b46" : "#f5b250");
    }
    for (const u of [-35, 35])
      for (const v of [-27, 26]) {
        wood(u - 5, v - 4, 10, 16, "#7d4327");
        oval(u, v - 4, 5, 4, "#ffe194");
      }
    wood(28, -80, 4, 68, "#623d2e");
    path("M29 -79L-15 -77L-5 -64L-16 -51L29 -53Z", "#f6472a", "#fff8d6", 2);
    wood(-1, -71, 20, 12, "#fff4dd");
    path("M-1 -71L9 -64L19 -71", null, "#e24c27", 1.5);
    oval(30, -82, 4, 4, "#ffea78");
    g.restore();
  }
  function background(board, level) {
    seed = 772 + level;
    const sunset = level >= 8;
    wood(
      0,
      0,
      1040,
      182,
      grad(
        0,
        0,
        0,
        175,
        ...(sunset ? ["#7066a5", "#ee9f91", "#ffdfad"] : ["#67bed6", "#b8e3db", "#fff5c9"]),
      ),
    );
    oval(684, 91, 70, 70, "#ffeebd44");
    oval(684, 91, 46, 46, "#fff4c0");
    for (let i = 0; i < 10; i++) {
      const x = rand() * 1040,
        y = 14 + rand() * 91;
      oval(x, y, 68, 5, "#fff7ea99");
      oval(x + 26, y - 6, 27, 9, "#fff7ed98");
    }
    path(
      "M0 85L58 111L130 46L173 117L254 85L348 143L416 112L534 166L714 153L818 78L897 118L998 68L1040 102V190H0Z",
      sunset ? "#af8095" : "#8abab6",
    );
    path(
      "M0 142L80 94L190 147L242 132L307 159L424 172H677L754 135L826 148L960 98L1040 123V186H0Z",
      sunset ? "#695c85" : "#55989a",
    );
    wood(
      0,
      164,
      1040,
      650,
      grad(
        0,
        162,
        140,
        834,
        ...(sunset
          ? ["#ecb49d", "#6f9eb6", "#526496", "#454a7b"]
          : ["#77d5cc", "#41bdbf", "#228eaa", "#196e91"]),
      ),
    );
    for (let i = 0; i < 155; i++) {
      const t = rand() * 225;
      oval(680 + rand() * (t + 35) - (t + 35) / 2, 164 + t, rand() * 30, rand() * 2, "#fff6bc44");
    }
    for (let i = 0; i < 720; i++)
      oval(
        rand() * 1040,
        166 + rand() * 640,
        4 + rand() * 36,
        rand() * 2,
        i % 2 ? "#12496a17" : "#ecfff639",
      );
    for (let i = 0; i < 14; i++) {
      const x = 180 + rand() * 340,
        y = 30 + rand() * 60;
      g.save();
      g.translate(x, y);
      g.scale(0.4 + rand() * 0.9, 0.5 + rand() * 0.45);
      path("M-10 -4Q-4 -6 0 0Q3 -6 11 -5", null, "#355d65", 2);
      g.restore();
    }
    for (const [x, y, k] of [
      [234, 170, 0.9],
      [325, 181, 0.6],
      [786, 170, 0.44],
    ]) {
      g.save();
      g.translate(x, y);
      g.scale(k, k);
      path("M-20 0H22L17 7H-14Z", "#395565");
      path("M0 -46V-3H-17Z", "#ffffe6");
      path("M4 -37L19 -4H4Z", "#eb7750");
      g.restore();
    }
    island(968, 165, 1.65, false);
    g.save();
    g.translate(967, 122);
    path("M-18 8L-11 -64H10L19 8Z", "#fff3ca");
    path("M-13 -47H12L14 -27H-15Z", "#db533a");
    path("M-17 -11H17L19 7H-18Z", "#db533a");
    wood(-16, -65, 32, 5, "#163e4d");
    wood(-10, -83, 20, 18, "#27435a");
    wood(-7, -80, 13, 13, "#ffec72");
    path("M-17 -82L0 -98L16 -82Z", "#e85139");
    wood(0, -107, 2, 13, "#17374b");
    g.restore();
    island(29, 177, 1.56, true);
    island(81, 181, 0.76, true);
    island(25, 688, 1.46, false);
    island(1007, 715, 1.5, true);
    island(991, 419, 0.64, false);
    wood(100, 204.5, 840, 535, "#063d7320");
    for (let p = 0; p < 30; p++) {
      const [x, y] = point(p);
      if ((p + Math.floor(p / 6)) % 2 === 0) wood(x - 70, y - 53.5, 140, 107, "#b8fff714");
      if (p === board.start) {
        oval(x, y + 7, 47, 27, "#bafefd4f");
        oval(x, y + 7, 41, 23, "#257b943f");
      }
    }
    g.strokeStyle = "#f4ffec80";
    g.lineWidth = 2;
    g.setLineDash([5, 6]);
    for (let i = 1; i < 6; i++) {
      g.beginPath();
      g.moveTo(100 + i * 140, 205);
      g.lineTo(100 + i * 140, 740);
      g.stroke();
    }
    for (let i = 1; i < 5; i++) {
      g.beginPath();
      g.moveTo(100, 204.5 + i * 107);
      g.lineTo(940, 204.5 + i * 107);
      g.stroke();
    }
    g.setLineDash([]);
    g.strokeStyle = "#edffedaf";
    g.strokeRect(100, 204.5, 840, 535);
    for (let p = 0; p < 30; p++) {
      const [x, y] = point(p),
        cell = board.map[p];
      if (cell === "#") island(x, y, rand() * 0.15 + 0.86, rand() > 0.35);
      else if (cell === "G") dock(x, y);
      else if (Slip.dirs.includes(cell)) {
        g.save();
        g.translate(x, y);
        g.rotate((Slip.dirs.indexOf(cell) * Math.PI) / 2);
        path("M-27 4L0 -22L27 4M-27 23L0 -3L27 23", null, "#bcfefd", 9);
        g.restore();
      }
    }
    const pixels = g.getImageData(0, 0, 1040, 800);
    for (let i = 0; i < pixels.data.length; i += 4) {
      const v = rand() * 10 - 5;
      pixels.data[i] += v;
      pixels.data[i + 1] += v;
      pixels.data[i + 2] += v;
    }
    g.putImageData(pixels, 0, 0);
  }

  function shape(d, color) {
    c.fillStyle = color;
    c.fill(new Path2D(d));
  }
  function boat(x, y, ghost, t) {
    c.save();
    c.translate(x, y);
    c.globalAlpha = ghost ? 0.77 : 1;
    c.fillStyle = "#00375844";
    c.beginPath();
    c.ellipse(0, 17, 43, 11, 0, 0, tau);
    c.fill();
    c.translate(0, -3 + Math.sin(t * 1.7 + x) * 2.5);
    c.rotate(Math.sin(t * 2 + y) * 0.05);
    if (ghost) c.scale(0.78, 0.78);
    shape("M-52 -9L-23 -4L0 -44L25 -6L51 -14L30 19L-29 19Z", ghost ? "#a5dbfa" : "#fffde7");
    shape("M-23 -4L0 -44L1 3Z", ghost ? "#6097ba" : "#ffbb48");
    shape("M0 -44L25 -6L4 8Z", ghost ? "#377a9a" : "#eb642b");
    shape("M-52 -9L29 19H-29Z", ghost ? "#e1f4fc" : "#fffce7");
    shape("M51 -14L-29 19H30Z", ghost ? "#a4bbd5" : "#f4debd");
    shape("M-29 19H30L31 13L-24 13Z", ghost ? "#5a95ad" : "#db502f");
    if (!ghost) {
      shape("M-12 -15L5 -19L8 -8L-9 -4Z", "#fff");
      shape("M-11 -15L-1 -11L5 -19L0 -8Z", "#b23e31");
    }
    c.restore();
  }
  function line(pts, color, width) {
    c.beginPath();
    for (const [x, y] of pts) c.lineTo(x, y);
    c.strokeStyle = color;
    c.lineJoin = "round";
    c.lineWidth = width;
    c.stroke();
  }
  function draw(board, trip, ghosts, t, progress, success) {
    c.clearRect(0, 0, 1040, 800);
    c.drawImage(frame, 0, 0);
    for (let i = 0; i < 19; i++) {
      const x = ((i * 223 + t * 13) % 1090) - 20,
        y = 218 + ((i * 127) % 564);
      c.globalAlpha = 0.14 + Math.sin(i + t) * 0.11;
      line(
        [
          [x - 10, y + 3],
          [x, y],
          [x + 10, y + 3],
          [x + 20, y],
        ],
        "#fff",
        3,
      );
    }
    c.globalAlpha = 1;
    const pts = [point(board.start)];
    for (let j = 0; j < Math.floor(progress); j++) pts.push(point(trip.via[j]), point(trip.stops[j + 1]));
    let [x, y] = pts.at(-1);
    if (progress % 1) {
      const m = Math.floor(progress);
      const a = point(trip.stops[m]),
        b = point(trip.via[m]),
        d = point(trip.stops[m + 1]);
      const u = progress % 1,
        v = b[0] === d[0] && b[1] === d[1] ? u : u * 2;
      const start = v <= 1 ? a : b,
        end = v <= 1 ? b : d,
        p = v <= 1 ? v : v - 1;
      if (v > 1) pts.push(b);
      const s = p * p * (3 - 2 * p);
      x = start[0] + (end[0] - start[0]) * s;
      y = start[1] + (end[1] - start[1]) * s;
      pts.push([x, y]);
    }
    const [sx, sy] = point(board.start);
    c.beginPath();
    c.arc(sx, sy, 9, 0, tau);
    c.fillStyle = "#ffeb87";
    c.fill();
    line(pts, "#13547299", 8);
    c.setLineDash([12, 8]);
    line(pts, "#ffec84", 5);
    c.setLineDash([]);
    if (progress === trip.stops.length - 1) {
      for (const p of new Set(ghosts)) if (p !== trip.stops.at(-1)) boat(...point(p), true, t);
    }
    boat(x, y, false, t);
    if (success)
      for (let i = 0; i < 35; i++) {
        const dx = 50 * (1 + 0.7 * Math.sin(t + i)),
          a = i * 2.7 + t * 0.65;
        c.fillStyle = ["#fff", "#ffd562", "#f86741"][i % 3];
        c.fillRect(x + Math.cos(a) * dx, y + Math.sin(a) * dx, 5, 5);
      }
  }
  return { background, draw };
}
