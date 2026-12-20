// kneading_ui.js — 꾹꾹이(2종) · 눈키스(Slow Blink) 특별 이벤트 모달
//   이벤트 데이터(kneading_events_data.js)의 선택지 2개를 보여 주고, 선택 결과·효과·칭호·일기를 보여 준다.
// 8차 — 꾹꾹이(album_kneading) · 눈키스(album_slow_blink) 전용 수채화 일러스트를 모달에 표시.
import { kneadingArt, kneadingArtInfo } from '../data/art_map.js';
import { assetUrl } from './dom.js';
const STYLE_ID = 'v2-kneading-ui-style';

function ensureStyle() {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = `
    .kd-backdrop{position:fixed;inset:0;background:radial-gradient(circle at 30% 20%,rgba(120,88,54,.88),rgba(34,24,16,.92));backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;padding:16px;z-index:9996;animation:kdFade .28s ease}
    @keyframes kdFade{from{opacity:0}to{opacity:1}}
    .kd-card{width:100%;max-width:390px;max-height:88vh;overflow-y:auto;background:linear-gradient(180deg,#fffaf1 0%,#f6e9d2 100%);border:2px solid #d3b78c;border-radius:22px;box-shadow:0 22px 50px rgba(0,0,0,.4);padding:18px 16px 16px;color:#3f2e1f;font-family:"Apple SD Gothic Neo","Malgun Gothic",sans-serif}
    .kd-kicker{font-size:10.5px;font-weight:800;letter-spacing:1px;color:#b0782f;text-align:center}
    .kd-title{margin:6px 0 4px;font-size:18px;font-weight:900;text-align:center;color:#422d1a}
    .kd-emoji{text-align:center;font-size:34px;margin:4px 0 6px}
    .kd-desc{font-size:12.8px;line-height:1.68;color:#54412e;background:#fffdf7;border:1px solid #eadbc0;border-radius:14px;padding:12px 13px;white-space:pre-line}
    .kd-choices{display:flex;flex-direction:column;gap:8px;margin-top:12px}
    .kd-choice-btn{text-align:left;font-family:inherit;font-size:12.8px;line-height:1.45;padding:12px 13px;border-radius:12px;border:1px solid #e0cfb4;background:#fffdf8;color:#40301f;font-weight:700;cursor:pointer;box-shadow:0 2px 6px rgba(110,80,45,.08)}
    .kd-choice-btn:active{transform:scale(.99);background:#fff5e4}
    .kd-result{margin-top:12px;background:#fffdf7;border:1.5px solid #d9c29b;border-radius:14px;padding:13px}
    .kd-result-text{font-size:13px;line-height:1.65;color:#463423;margin:0 0 8px}
    .kd-chips{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}
    .kd-chip{font-size:11px;font-weight:800;padding:3px 9px;border-radius:999px;background:#eef4e7;border:1px solid #d3e0c4;color:#5d7149}
    .kd-chip.title{background:#fff2dc;border-color:#e8c79a;color:#8a5a2b}
    .kd-diario{font-size:11.5px;line-height:1.55;color:#6f5842;border-left:3px solid #cfa56e;padding:6px 9px;background:#faf2e2;border-radius:6px;margin-top:6px}
    .kd-continue{width:100%;margin-top:10px;border:none;border-radius:12px;padding:11px;background:#6b5344;color:#fffaf2;font-size:13.5px;font-weight:800;cursor:pointer}
    .kd-skip-btn{width:100%;margin-top:8px;border:1px solid #e0cfb4;border-radius:12px;padding:9px;background:#fffdf8;color:#7a654f;font-size:12.5px;font-weight:700;font-family:inherit;cursor:pointer}
    .kd-art{margin:8px 0 10px;border-radius:14px;overflow:hidden;border:1px solid #e2d0b2;box-shadow:0 6px 16px rgba(90,60,30,.14);background:#f6e9d2}
    .kd-art img{display:block;width:100%;height:158px;object-fit:cover;object-position:center 42%}
  `;
  document.head.appendChild(style);
}

const STAT_LABEL = { obedience: '순응', wild: '야생', curiosity: '호기심', bond: '유대감', stamina: '체력' };

export function openKneadingModal({ container = document.body, event, onChoose, onClose, onSkip = null, artSuffix = null } = {}) {
  if (!event) return null;
  ensureStyle();
  const backdrop = document.createElement('div');
  backdrop.className = 'kd-backdrop';
  const card = document.createElement('div');
  card.className = 'kd-card';
  card.setAttribute('data-event-id', event.id);
  backdrop.appendChild(card);
  container.appendChild(backdrop);

  let result = null;

  function render() {
    card.innerHTML = '';
    const kicker = document.createElement('div');
    kicker.className = 'kd-kicker';
    kicker.textContent = result ? 'SPECIAL MEMORY' : '고양이의 특별한 순간';
    const emoji = document.createElement('div');
    emoji.className = 'kd-emoji';
    emoji.textContent = event.id === 'event_slow_blink_kiss' ? '😽' : '🐾';
    const title = document.createElement('h3');
    title.className = 'kd-title';
    title.textContent = event.title;
    card.append(kicker, emoji, title);

    // 8차 — 이벤트 전용 일러스트 (꾹꾹이 → album_kneading · 눈키스 → album_slow_blink)
    // v2.6 P1 — 전용 단일 삽화(특정 품종 고양이)를 그대로 보여 주지 않고 [소프트 배경 + 내 품종 스프라이트] 합성
    const artInfo = kneadingArtInfo(event.id, artSuffix);
    if (artInfo.kind !== 'none') {
      const artBox = document.createElement('div');
      artBox.className = 'kd-art';
      if (artInfo.kind === 'illustration') {
        artBox.dataset.art = artInfo.src;
        const img = document.createElement('img');
        img.src = assetUrl(artInfo.src);
        img.alt = event.title;
        img.loading = 'lazy';
        artBox.appendChild(img);
      } else {
        artBox.dataset.soft = artInfo.softSrc;
        const comp = document.createElement('div');
        comp.className = 'own-composite';
        comp.style.backgroundImage = `url("${assetUrl(artInfo.softSrc)}")`;
        const cap = document.createElement('span');
        cap.className = 'own-breed-caption';
        cap.textContent = '내 고양이와 함께';
        const img = document.createElement('img');
        img.className = 'own-breed-sprite';
        img.dataset.ownSprite = '1';
        img.src = assetUrl(artInfo.spriteSrc);
        img.alt = event.title;
        img.loading = 'lazy';
        comp.append(cap, img);
        artBox.appendChild(comp);
      }
      card.appendChild(artBox);
    }

    if (!result) {
      const desc = document.createElement('div');
      desc.className = 'kd-desc';
      desc.textContent = event.description || '';
      card.appendChild(desc);

      const list = document.createElement('div');
      list.className = 'kd-choices';
      // v2.4 P0-4 — 선택지 2개 이하
      (event.choices || []).slice(0, 2).forEach((c, i) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'kd-choice-btn';
        btn.textContent = c.label;
        btn.addEventListener('click', () => {
          result = typeof onChoose === 'function' ? onChoose(c, i) : null;
          render();
        });
        list.appendChild(btn);
      });
      card.appendChild(list);
      const skip = document.createElement('button');
      skip.type = 'button';
      skip.className = 'kd-skip-btn';
      skip.textContent = '건너뛰기 ⏭';
      skip.addEventListener('click', () => {
        backdrop.remove();
        if (typeof onSkip === 'function') onSkip();
        else if (typeof onClose === 'function') onClose();
      });
      card.appendChild(skip);
      return;
    }

    const box = document.createElement('div');
    box.className = 'kd-result';
    const p = document.createElement('p');
    p.className = 'kd-result-text';
    p.textContent = result.reply || (result.choice && result.choice.resultText) || '';
    box.appendChild(p);

    const chips = document.createElement('div');
    chips.className = 'kd-chips';
    for (const [k, v] of Object.entries(result.delta || {})) {
      if (!v) continue;
      const chip = document.createElement('span');
      chip.className = 'kd-chip';
      chip.textContent = `${STAT_LABEL[k] || k} ${v > 0 ? '+' : ''}${v}`;
      chips.appendChild(chip);
    }
    if (result.title) {
      const chip = document.createElement('span');
      chip.className = 'kd-chip title';
      chip.textContent = `🏅 칭호: ${result.title.name || result.title}`;
      chips.appendChild(chip);
    }
    if (chips.childNodes.length) box.appendChild(chips);

    if (result.choice && result.choice.diaryEntry) {
      const d = document.createElement('div');
      d.className = 'kd-diario';
      d.textContent = `📓 일기장에 기록: 「${result.choice.diaryEntry.title}」`;
      box.appendChild(d);
    }
    card.appendChild(box);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'kd-continue';
    btn.textContent = '아지트로 돌아가기';
    btn.addEventListener('click', () => {
      backdrop.remove();
      if (typeof onClose === 'function') onClose();
    });
    card.appendChild(btn);
  }

  render();
  return () => backdrop.remove();
}

export default openKneadingModal;
