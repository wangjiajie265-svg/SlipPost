# SlipPost · 漂流邮局

**One command may vanish. Can the paper boat still deliver its letter?** An original offline puzzle about robust plans, with twelve illustrated islands, changing currents, a level editor and an exact hint search.

[Download SlipPost.html](https://github.com/wangjiajie265-svg/SlipPost/releases/download/v0.1.0/SlipPost.html) · [Sunset map](docs/sunset.png) · [Mobile](docs/mobile.png)

![An orange paper boat, forested islands, a lighthouse and the mail pier](docs/preview.png)

## How to play

Use the on-screen arrows or the keyboard. Each command moves the paper boat one cell unless blocked by a rock or boundary. Enter a current and it pushes once, with no chain reaction. A lost command does nothing. The pier remains passable even after the first delivery opportunity.

The boat must end at the pier if all commands arrive **and** if any single command vanishes. Blue boats show possible final positions after one loss. Click a command to simulate losing that step. Green keys mean the corresponding loss still reaches the pier. Backspace removes the last move. Solve with the fewest commands for a gold postmark.

The island editor lets you draw a board, retest a route or exchange JSON postcards. Each postcard contains only the map, command sequence and check results. On import the game recomputes all results. Only campaign best lengths are stored in local browser storage if available. Sound is optional and generated with Web Audio.

## 中文玩法

点方向键编写电报。纸船每次走一格，撞到边界或礁石就不动。驶入水流时多走一格，不会连锁触发。即使丢失任意一条指令，也要在整段电报结束时停在红旗码头。码头不会自动留住纸船。

- 点击一个方向键格子，回放漏收那条指令的情况。「看失败航线」可轮流找出没到码头的走法。
- 如果一条电报有 8 步，送达测试就检查 9 种情况，其中一种是完整接收。
- 选择「提示一步」可在现有指令之后寻找最短补法。部分指令可能偏航过远，需撤回重试。
- 「造一座岛」支持 6 × 5 的自制地图，也能载入其他玩家导出的航线文件。内置海图、纸船与声音均由代码生成。

## Why this teaches fault tolerance

A route that works once can be brittle. A blocked move can intentionally merge paths from several possible locations. Even a failed delivery is useful here. Replaying the missing command that caused it gives a specific counterexample.

A search state has a nominal cell p and a set M of all current cells reachable after exactly one erasure. If T is the movement map for the next symbol, update

    p′ = T(p)
    M′ = T(M) ∪ {p}

The extra cell is what remains if this symbol is erased. The set fits in a 30-bit mask. Breadth-first search on these states gives the shortest robust continuation. The display replays all omissions individually so duplicate outcomes count correctly. Custom boards have a 45,000-state search limit and a 36-command cap. Hitting the state budget leaves solvability unknown.

## Verification

```sh
node --test tests/core.test.js
python build.py
python -m pip install playwright
python -m playwright install chromium
python tests/browser.py
```

Node checks 1,800 random routes against independent deletion replays and uses a layered dynamic program to count all shortest solutions. Browser tests cover five sizes, keyboard, on-screen controls, failure playback, JSON round trips, editing and progress. Development uses Node 22 and Python 3.12. The downloaded app needs only a modern browser.

Optional CUDA audit with an NVIDIA driver and device.

```sh
python -m pip install numpy nvidia-cuda-nvrtc-cu12
python tools/audit.py
```

A separate Python transition builder and CUDA kernel enumerate all nonempty telegrams up through each optimum. Every candidate is replayed until its first failed scenario or all omissions succeed. On an RTX 5090 Laptop GPU this checked **121,482,224** candidates. All optimum lengths and first winners matched the browser solver.

<details><summary>Shortest lengths and number of optimal telegrams</summary>

| Island | 01 | 02 | 03 | 04 | 05 | 06 | 07 | 08 | 09 | 10 | 11 | 12 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Length | 4 | 8 | 9 | 10 | 7 | 9 | 8 | 11 | 9 | 10 | 12 | 13 |
| Winners | 1 | 30 | 4 | 4 | 7 | 17 | 1 | 6 | 2 | 2 | 68 | 3 |

</details>

MIT license.
