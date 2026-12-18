// jukebox_ui.js — 아지트 주크박스(6곡) 감상실 UI (알밤2호(@albam2ho9)님 비서 모듈 원문)
import { decorateSheet } from './sheet_kit.js';
/**
 * 〈길냥이 메이커 2.0〉 아지트 주크박스 (jukebox_ui.js)
 * - 6곡 BGM(봄·여름·가을·겨울·놀이·엔딩) 해금 목록 & 감상실 UI
 * - 외부 오디오 콜백(onPlayTrack/onStopTrack) 또는 내장 WebAudio 멜로디 지원
 */
export const JUKEBOX_TRACKS = [
  { id: "bgm_spring", title: "봄날의 꽃잎 산책", season: "🌸 봄", hint: "봄 계절 진입 시 해금", notes: [523, 659, 784, 659, 880, 784] },
  { id: "bgm_summer", title: "초록 그늘 아래 낮잠", season: "🌿 여름", hint: "여름 계절 진입 시 해금", notes: [587, 698, 880, 784, 698, 659] },
  { id: "bgm_autumn", title: "단풍 골목의 저녁 종소리", season: "🍁 가을", hint: "가을 계절 진입 시 해금", notes: [440, 523, 659, 587, 523, 493] },
  { id: "bgm_winter", title: "함박눈과 따뜻한 담요", season: "❄️ 겨울", hint: "겨울 계절 진입 시 해금", notes: [392, 493, 587, 659, 587, 493] },
  { id: "bgm_play", title: "깃털 낚싯대 대작전", season: "🧶 놀이", hint: "놀이/미니게임 1회 플레이 시 해금", notes: [523, 587, 659, 784, 880, 1046] },
  { id: "bgm_ending", title: "우리가 함께 걸은 52주", season: "✨ 엔딩", hint: "엔딩 1종 이상 달성 시 해금", notes: [440, 554, 659, 880, 784, 659] }
];

export function mountJukebox(options = {}) {
  const {
    container = document.body,
    unlockedTracks = ["bgm_spring"],
    currentTrackId = null,
    onPlayTrack = null,
    onStopTrack = null,
    onClose = null
  } = options;

  const unlockedSet = new Set(unlockedTracks);
  let activeId = currentTrackId;
  let loopTimer = null;

  // 내장 WebAudio 폴백
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  let audioCtx = null;

  function stopInternalAudio() {
    if (loopTimer) {
      clearInterval(loopTimer);
      loopTimer = null;
    }
  }

  function playInternalPreview(track) {
    stopInternalAudio();
    if (!AudioCtx) return;
    if (!audioCtx) audioCtx = new AudioCtx();
    if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});

    let step = 0;
    const playOne = () => {
      if (!audioCtx) return;
      const freq = track.notes[step % track.notes.length];
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.44);
      step += 1;
    };
    playOne();
    loopTimer = setInterval(playOne, 480);
  }

  const STYLE_ID = "cat-jukebox-style";
  if (!document.getElementById(STYLE_ID)) {
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `
      .jb-backdrop{position:fixed;inset:0;background:rgba(24,20,30,.58);backdrop-filter:blur(3px);display:flex;align-items:center;justify-content:center;padding:16px;z-index:9991}
      .jb-panel{width:100%;max-width:420px;background:linear-gradient(180deg,#fffaf1,#f3e6cf);border:2px solid #d2bc96;border-radius:18px;box-shadow:0 18px 40px rgba(0,0,0,.3);color:#403023;font-family:"Apple SD Gothic Neo","Malgun Gothic",sans-serif;overflow:hidden}
      .jb-head{display:flex;align-items:center;justify-content:space-between;padding:14px 18px;border-bottom:1px dashed #cbb692}
      .jb-title{margin:0;font-size:17px;font-weight:800}
      .jb-close{border:none;background:rgba(120,92,62,.12);width:30px;height:30px;border-radius:50%;cursor:pointer;font-size:15px}
      .jb-now{padding:10px 18px;background:#ebd9b9;font-size:13px;font-weight:700;display:flex;justify-content:space-between;align-items:center}
      .jb-stop{border:1px solid #b89c72;background:#fffaf0;color:#4a3728;padding:4px 10px;border-radius:8px;font-size:12px;font-weight:700;cursor:pointer}
      .jb-list{list-style:none;margin:0;padding:12px 14px;display:flex;flex-direction:column;gap:8px;max-height:56vh;overflow-y:auto}
      .jb-item{display:flex;align-items:center;justify-content:space-between;padding:10px 12px;border-radius:12px;border:1px solid #dfcca9;background:#fffdf8}
      .jb-item.is-active{border-color:#d9822b;background:#fff3df;box-shadow:0 0 0 2px rgba(217,130,43,.15)}
      .jb-item.is-locked{opacity:.58;background:#f4ecde}
      .jb-meta{display:flex;flex-direction:column;gap:2px}
      .jb-name{font-size:14px;font-weight:800}
      .jb-sub{font-size:12px;color:#7e6449}
      .jb-play{border:none;background:#d9822b;color:#fff;padding:7px 12px;border-radius:10px;font-size:12.5px;font-weight:700;cursor:pointer}
      .jb-play:disabled{background:#b9aa96;cursor:default}
    `;
    document.head.appendChild(style);
  }

  const backdrop = document.createElement("div");
  backdrop.className = "jb-backdrop";
  const panel = document.createElement("div");
  panel.className = "jb-panel";

  const head = document.createElement("div");
  head.className = "jb-head";
  head.innerHTML = `<h2 class="jb-title">🎵 아지트 주크박스 (${unlockedSet.size}/${JUKEBOX_TRACKS.length})</h2>`;
  const closeBtn = document.createElement("button");
  closeBtn.className = "jb-close";
  closeBtn.type = "button";
  closeBtn.textContent = "✕";
  head.appendChild(closeBtn);

  const nowBar = document.createElement("div");
  nowBar.className = "jb-now";
  const nowLabel = document.createElement("span");
  const stopBtn = document.createElement("button");
  stopBtn.className = "jb-stop";
  stopBtn.type = "button";
  stopBtn.textContent = "■ 정지";
  nowBar.append(nowLabel, stopBtn);

  const list = document.createElement("ul");
  list.className = "jb-list";

  panel.append(head, nowBar, list);
  backdrop.appendChild(panel);
  container.appendChild(backdrop);
  decorateSheet({ panel, overlay: backdrop, close });

  function render() {
    const activeTrack = JUKEBOX_TRACKS.find((t) => t.id === activeId);
    nowLabel.textContent = activeTrack ? `재생 중: ${activeTrack.season} ${activeTrack.title}` : "재생 중인 곡이 없습니다";
    stopBtn.style.visibility = activeTrack ? "visible" : "hidden";

    list.innerHTML = "";
    for (const track of JUKEBOX_TRACKS) {
      const unlocked = unlockedSet.has(track.id);
      const isPlaying = activeId === track.id;

      const li = document.createElement("li");
      li.className = `jb-item${isPlaying ? " is-active" : ""}${!unlocked ? " is-locked" : ""}`;

      const meta = document.createElement("div");
      meta.className = "jb-meta";
      meta.innerHTML = `
        <span class="jb-name">${track.season} ${unlocked ? track.title : "??? (미해금 곡)"}</span>
        <span class="jb-sub">${unlocked ? "해금 완료 · 다시 듣기 가능" : track.hint}</span>
      `;

      const btn = document.createElement("button");
      btn.className = "jb-play";
      btn.type = "button";
      btn.disabled = !unlocked;
      btn.textContent = !unlocked ? "🔒 잠김" : isPlaying ? "♪ 재생 중" : "▶ 듣기";
      btn.addEventListener("click", () => {
        if (!unlocked) return;
        activeId = track.id;
        if (typeof onPlayTrack === "function") {
          onPlayTrack(track.id, track);
        } else {
          playInternalPreview(track);
        }
        render();
      });

      li.append(meta, btn);
      list.appendChild(li);
    }
  }

  stopBtn.addEventListener("click", () => {
    activeId = null;
    stopInternalAudio();
    if (typeof onStopTrack === "function") onStopTrack();
    render();
  });

  function close() {
    stopInternalAudio();
    if (audioCtx) {
      audioCtx.close().catch(() => {});
      audioCtx = null;
    }
    backdrop.remove();
    if (typeof onClose === "function") onClose();
  }

  closeBtn.addEventListener("click", close);
  backdrop.addEventListener("click", (e) => {
    if (e.target === backdrop) close();
  });

  render();
  return close;
}
