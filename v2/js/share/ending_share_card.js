// ending_share_card.js — 엔딩 폴라로이드 720×960 공유 카드 (대선(@daeseon9)님 비서 모듈 원문)
// ending_share_card.js
// 720x960 폴라로이드 공유 카드 생성 및 공유/다운로드 모듈 (ES Module)

const CARD_W = 720;
const CARD_H = 960;

function loadImage(src) {
  return new Promise((resolve) => {
    if (!src) {
      resolve(null);
      return;
    }
    const img = new Image();
    if (!src.startsWith('data:') && !src.startsWith('blob:')) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawHanjiBackground(ctx) {
  // 따뜻한 크림색 한지 베이스
  const grad = ctx.createLinearGradient(0, 0, 0, CARD_H);
  grad.addColorStop(0, '#fbf6eb');
  grad.addColorStop(1, '#f3ead8');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  // 은은한 한지 섬유 질감 (결정론적 패턴)
  ctx.save();
  ctx.strokeStyle = 'rgba(182, 158, 124, 0.09)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 110; i++) {
    const x = ((i * 197) % CARD_W);
    const y = ((i * 313) % CARD_H);
    const len = 14 + (i % 24);
    const angle = (i * 0.7) % Math.PI;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(angle) * len, y + Math.sin(angle) * len);
    ctx.stroke();
  }
  ctx.restore();
}

function wrapText(ctx, text, maxWidth, maxLines = 3) {
  const chars = Array.from(String(text || ''));
  const lines = [];
  let line = '';

  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    if (ch === '\n') {
      lines.push(line);
      line = '';
      if (lines.length >= maxLines) break;
      continue;
    }
    const testLine = line + ch;
    if (ctx.measureText(testLine).width > maxWidth && line.length > 0) {
      lines.push(line);
      line = ch;
      if (lines.length >= maxLines) break;
    } else {
      line = testLine;
    }
  }
  if (line && lines.length < maxLines) {
    lines.push(line);
  }
  if (lines.length === maxLines && chars.join('').length > lines.join('').length) {
    lines[maxLines - 1] = lines[maxLines - 1].slice(0, -1) + '…';
  }
  return lines;
}

function drawCoverImage(ctx, img, x, y, w, h) {
  const imgRatio = img.width / img.height;
  const boxRatio = w / h;
  let sx = 0;
  let sy = 0;
  let sw = img.width;
  let sh = img.height;

  if (imgRatio > boxRatio) {
    sw = img.height * boxRatio;
    sx = (img.width - sw) / 2;
  } else {
    sh = img.width / boxRatio;
    sy = (img.height - sh) / 2;
  }
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

export async function createEndingShareCard({
  catName = '길냥이',
  breedLabel = '삼색이',
  endingTitle = '따뜻한 골목의 기억',
  endingDesc = '사계절을 함께 지나며 소중한 인연을 남겼습니다.',
  albumCount = 0,
  albumTotal = 20,
  weeks = 52,
  imageSrc = '',
} = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = CARD_W;
  canvas.height = CARD_H;
  const ctx = canvas.getContext('2d');

  // 1. 한지 배경
  drawHanjiBackground(ctx);

  // 2. 폴라로이드 카드 외곽 프레임
  const frameX = 44;
  const frameY = 44;
  const frameW = CARD_W - 88;
  const frameH = CARD_H - 116;

  ctx.save();
  ctx.shadowColor = 'rgba(92, 74, 52, 0.14)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 10;
  ctx.fillStyle = '#fffdf8';
  drawRoundedRect(ctx, frameX, frameY, frameW, frameH, 18);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = 'rgba(205, 190, 165, 0.55)';
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, frameX, frameY, frameW, frameH, 18);
  ctx.stroke();

  // 3. 상단 수채화 엔딩 이미지 영역
  const photoX = frameX + 26;
  const photoY = frameY + 26;
  const photoW = frameW - 52;
  const photoH = 490;

  ctx.save();
  drawRoundedRect(ctx, photoX, photoY, photoW, photoH, 10);
  ctx.clip();

  const img = await loadImage(imageSrc);
  if (img) {
    drawCoverImage(ctx, img, photoX, photoY, photoW, photoH);
  } else {
    // 이미지 로드 실패/미지정 시 수채화 파스텔 폴백
    const fallbackGrad = ctx.createLinearGradient(photoX, photoY, photoX + photoW, photoY + photoH);
    fallbackGrad.addColorStop(0, '#f4d9c6');
    fallbackGrad.addColorStop(0.55, '#ebd9c5');
    fallbackGrad.addColorStop(1, '#d8e3d5');
    ctx.fillStyle = fallbackGrad;
    ctx.fillRect(photoX, photoY, photoW, photoH);

    ctx.fillStyle = 'rgba(110, 92, 74, 0.55)';
    ctx.font = '600 24px "Nanum Pen Script", "KyoboHand", "Apple SD Gothic Neo", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🐾 수채화 추억 한 장', photoX + photoW / 2, photoY + photoH / 2);
  }
  ctx.restore();

  // 4. 메타 배지 (이름 · 품종 · 주차 · 앨범)
  const textStartX = photoX + 4;
  const metaY = photoY + photoH + 46;
  ctx.textAlign = 'left';
  ctx.fillStyle = '#8b735b';
  ctx.font = '600 22px "Apple SD Gothic Neo", "Noto Sans KR", sans-serif';
  ctx.fillText(`${catName} (${breedLabel}) · ${weeks}주간의 기록`, textStartX, metaY);

  // 앨범 진행도 우측 정렬
  ctx.textAlign = 'right';
  ctx.fillStyle = '#a36b4f';
  ctx.font = '700 21px "Apple SD Gothic Neo", "Noto Sans KR", sans-serif';
  ctx.fillText(`앨범 ${albumCount} / ${albumTotal}`, photoX + photoW - 4, metaY);

  // 5. 손글씨 느낌의 엔딩 제목
  ctx.textAlign = 'left';
  ctx.fillStyle = '#3b2f26';
  ctx.font = '700 40px "Nanum Pen Script", "KyoboHand", "Apple Myungjo", serif';
  ctx.fillText(endingTitle, textStartX, metaY + 56);

  // 6. 엔딩 설명 (최대 3줄 줄바꿈)
  ctx.fillStyle = '#5c4d41';
  ctx.font = '400 23px "Apple SD Gothic Neo", "Noto Sans KR", sans-serif';
  const descLines = wrapText(ctx, endingDesc, photoW - 8, 3);
  descLines.forEach((line, idx) => {
    ctx.fillText(line, textStartX, metaY + 104 + idx * 34);
  });

  // 7. 하단 워터마크
  ctx.textAlign = 'center';
  ctx.fillStyle = '#8e7c68';
  ctx.font = '600 20px "Apple SD Gothic Neo", "Noto Sans KR", sans-serif';
  ctx.fillText('길냥이 메이커 · Alley Cat Maker', CARD_W / 2, CARD_H - 30);

  const dataUrl = canvas.toDataURL('image/png');
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
  const fileName = `길냥이메이커_${catName}_${endingTitle}.png`.replace(/\s+/g, '_');

  const download = () => {
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const share = async () => {
    if (blob && typeof navigator !== 'undefined' && navigator.share) {
      const file = new File([blob], fileName, { type: 'image/png' });
      const shareData = {
        title: `길냥이 메이커 - ${endingTitle}`,
        text: `${catName}(${breedLabel})와 함께한 ${weeks}주의 기록!`,
        files: [file],
      };
      if (!navigator.canShare || navigator.canShare({ files: [file] })) {
        try {
          await navigator.share(shareData);
          return { method: 'web-share', shared: true };
        } catch (err) {
          if (err && err.name === 'AbortError') {
            return { method: 'web-share', shared: false, cancelled: true };
          }
        }
      }
    }
    download();
    return { method: 'download', shared: true };
  };

  return { dataUrl, blob, fileName, share, download };
}

export default createEndingShareCard;
