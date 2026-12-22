import { TREE_SLOT_VISUALS, XMAS_SHARE_URL } from './data';
import { generateQrMatrix } from './qr';
import type { PosterTemplate, XmasAlbumRanked, XmasDanmaku } from './types';

export interface PosterRenderInput {
  template: PosterTemplate;
  topTen: XmasAlbumRanked[];
  myVotedAlbum: XmasAlbumRanked | null;
  myBlessing: XmasDanmaku | null;
  totalVotes: number;
  shareUrl?: string;
}

function loadImageSafe(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    if (!src) {
      resolve(null);
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawImageCoverTop(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number
) {
  const iw = img.naturalWidth || img.width || dw;
  const ih = img.naturalHeight || img.height || dh;
  const scale = Math.max(dw / iw, dh / ih);
  const sw = dw / scale;
  const sh = dh / scale;
  const sx = (iw - sw) / 2;
  const sy = Math.max(0, (ih - sh) * 0.12);
  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
}

function drawPixelSnowflake(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number
) {
  ctx.save();
  ctx.translate(cx - 12 * scale, cy - 12 * scale);
  const px = (x: number, y: number, w: number, h: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(x * scale, y * scale, w * scale, h * scale);
  };
  px(4, 3, 2, 2, '#FF2E3B');
  px(19, 5, 2, 2, '#FF2E3B');
  px(3, 18, 2, 2, '#FF2E3B');
  px(19, 19, 2, 2, '#FF2E3B');
  px(10, 1, 4, 22, '#111111');
  px(1, 10, 22, 4, '#111111');
  px(5, 5, 4, 4, '#111111');
  px(15, 5, 4, 4, '#111111');
  px(5, 15, 4, 4, '#111111');
  px(15, 15, 4, 4, '#111111');
  px(11, 2, 2, 20, '#CCFF00');
  px(2, 11, 20, 2, '#CCFF00');
  px(6, 6, 2, 2, '#CCFF00');
  px(16, 6, 2, 2, '#CCFF00');
  px(6, 16, 2, 2, '#CCFF00');
  px(16, 16, 2, 2, '#CCFF00');
  px(11, 11, 2, 2, '#FFFFFF');
  ctx.restore();
}

function drawQrCode(
  ctx: CanvasRenderingContext2D,
  url: string,
  x: number,
  y: number,
  size: number
) {
  const matrix = generateQrMatrix(url);
  const n = matrix.length;
  const quiet = 2;
  const cell = size / (n + quiet * 2);

  // Outer white box with black doodle frame
  ctx.save();
  ctx.fillStyle = '#111111';
  drawRoundedRect(ctx, x + 5, y + 5, size, size, 12);
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  drawRoundedRect(ctx, x, y, size, size, 12);
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#111111';
  ctx.stroke();

  ctx.fillStyle = '#111111';
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (matrix[r][c]) {
        const px = Math.floor(x + (c + quiet) * cell);
        const py = Math.floor(y + (r + quiet) * cell);
        const pw = Math.ceil(cell);
        ctx.fillRect(px, py, pw, pw);
      }
    }
  }
  ctx.restore();
}

function drawPaperBackdrop(ctx: CanvasRenderingContext2D, W: number, H: number) {
  ctx.fillStyle = '#FAFAFA';
  ctx.fillRect(0, 0, W, H);

  // Subtle hand-drawn polka grain
  ctx.fillStyle = 'rgba(17, 17, 17, 0.06)';
  for (let y = 26; y < H; y += 34) {
    for (let x = 26; x < W; x += 34) {
      ctx.beginPath();
      ctx.arc(x, y, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Outer zine ink border
  ctx.strokeStyle = '#111111';
  ctx.lineWidth = 8;
  drawRoundedRect(ctx, 22, 22, W - 44, H - 44, 28);
  ctx.stroke();
}

function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines = 2
): number {
  const chars = Array.from(text);
  const lines: string[] = [];
  let line = '';

  for (const ch of chars) {
    const test = line + ch;
    if (ctx.measureText(test).width > maxWidth && line.length > 0) {
      lines.push(line);
      line = ch;
      if (lines.length === maxLines - 1) {
        break;
      }
    } else {
      line = test;
    }
  }
  if (line) {
    const consumed = lines.join('').length + line.length;
    if (consumed < chars.length) {
      while (
        line.length > 1 &&
        ctx.measureText(`${line}…`).width > maxWidth
      ) {
        line = line.slice(0, -1);
      }
      lines.push(`${line}…`);
    } else {
      lines.push(line);
    }
  }

  lines.forEach((ln, idx) => {
    ctx.fillText(ln, x, y + idx * lineHeight);
  });
  return y + lines.length * lineHeight;
}

function drawVinylMini(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  labelColor: string
) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = '#111111';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#FFFFFF';
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.36, 0, Math.PI * 2);
  ctx.fillStyle = labelColor;
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.12, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.restore();
}

export async function renderXmasPosterPng(
  input: PosterRenderInput
): Promise<string> {
  const W = 900;
  const H = 1420;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('无法初始化海报画布');
  }

  const shareUrl = input.shareUrl || XMAS_SHARE_URL;
  const fontBody =
    '"DM Sans", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif';
  const fontDisplay =
    '"Archivo Black", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif';

  drawPaperBackdrop(ctx, W, H);

  if (input.template === 'tree') {
    // =========================================================================
    // TEMPLATE 1: 全景椰诞树榜单版
    // =========================================================================
    drawPixelSnowflake(ctx, 118, 286, 3.2);
    drawPixelSnowflake(ctx, 775, 250, 3.5);
    drawPixelSnowflake(ctx, 788, 635, 3.0);

    // Header
    ctx.fillStyle = '#111111';
    ctx.font = `700 24px ${fontBody}`;
    ctx.textAlign = 'center';
    ctx.fillText('YEZHIGAO RECORDS® · 椰汁糕唱片 2026 椰诞限定', W / 2, 88);

    ctx.font = `900 50px ${fontDisplay}`;
    ctx.fillText('2026 TOP 10 专辑椰诞树', W / 2, 152);

    ctx.fillStyle = '#555555';
    ctx.font = `700 22px ${fontBody}`;
    ctx.fillText(
      `当前累计 ${input.totalVotes} 票 · 树顶卫冕《${input.topTen[0]?.shortTitle || '三万孤单'}》`,
      W / 2,
      194
    );

    // Acid-lime Christmas tree triangle & trunk
    ctx.save();
    ctx.fillStyle = '#111111';
    ctx.fillRect(W / 2 - 42, 868, 84, 88);

    ctx.beginPath();
    ctx.moveTo(W / 2, 232);
    ctx.lineTo(W / 2 + 335, 880);
    ctx.lineTo(W / 2 - 335, 880);
    ctx.closePath();
    ctx.fillStyle = '#CCFF00';
    ctx.fill();
    ctx.lineWidth = 7;
    ctx.strokeStyle = '#111111';
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.restore();

    // Load all 10 cover images in parallel
    const imgs = await Promise.all(
      input.topTen.map((a) => loadImageSafe(a.coverImage))
    );

    // Pyramid coordinates (1 + 1 + 2 + 3 + 3)
    const slotCoords: Array<{ cx: number; cy: number; size: number }> = [
      { cx: 450, cy: 294, size: 146 }, // #1
      { cx: 450, cy: 422, size: 132 }, // #2
      { cx: 368, cy: 538, size: 130 }, // #3
      { cx: 534, cy: 540, size: 130 }, // #4
      { cx: 294, cy: 672, size: 128 }, // #5
      { cx: 450, cy: 678, size: 128 }, // #6
      { cx: 606, cy: 672, size: 128 }, // #7
      { cx: 274, cy: 816, size: 128 }, // #8
      { cx: 450, cy: 822, size: 128 }, // #9
      { cx: 626, cy: 816, size: 128 }, // #10
    ];

    input.topTen.forEach((album, idx) => {
      const pos = slotCoords[idx];
      const visual = TREE_SLOT_VISUALS[idx] || { matColor: '#FFF099', tiltDeg: 0 };
      const img = imgs[idx];
      if (!pos) return;

      ctx.save();
      ctx.translate(pos.cx, pos.cy);
      ctx.rotate((visual.tiltDeg * Math.PI) / 180);

      const half = pos.size / 2;

      // Hard comic shadow
      ctx.fillStyle = '#111111';
      drawRoundedRect(ctx, -half + 6, -half + 6, pos.size, pos.size, 18);
      ctx.fill();

      // Pastel sticker mat
      ctx.fillStyle = visual.matColor;
      drawRoundedRect(ctx, -half, -half, pos.size, pos.size, 18);
      ctx.fill();
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = '#111111';
      ctx.stroke();

      // Inner cover frame
      const pad = 7;
      const inner = pos.size - pad * 2;
      ctx.save();
      drawRoundedRect(ctx, -half + pad, -half + pad, inner, inner, 12);
      ctx.clip();
      ctx.fillStyle = '#111111';
      ctx.fillRect(-half + pad, -half + pad, inner, inner);
      if (img) {
        drawImageCoverTop(ctx, img, -half + pad, -half + pad, inner, inner);
      }
      // Scrim + short title
      const grad = ctx.createLinearGradient(0, half - 46, 0, half - pad);
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(1, 'rgba(0,0,0,0.84)');
      ctx.fillStyle = grad;
      ctx.fillRect(-half + pad, half - 46, inner, 46);

      ctx.fillStyle = '#FFFFFF';
      ctx.font = `700 17px ${fontBody}`;
      ctx.textAlign = 'center';
      ctx.fillText(album.shortTitle.slice(0, 7), 0, half - 14);
      ctx.restore();

      // Inner crisp border
      drawRoundedRect(ctx, -half + pad, -half + pad, inner, inner, 12);
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#111111';
      ctx.stroke();

      // Rank badge
      if (album.rank === 1) {
        ctx.fillStyle = '#FF2E3B';
        drawRoundedRect(ctx, -38, -half - 20, 76, 30, 8);
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#111111';
        ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = `900 16px ${fontBody}`;
        ctx.textAlign = 'center';
        ctx.fillText('TOP 1', 0, -half);
      } else {
        ctx.fillStyle = '#111111';
        drawRoundedRect(ctx, -half + 10, -half + 10, 34, 22, 6);
        ctx.fill();
        ctx.fillStyle = '#CCFF00';
        ctx.font = `700 13px monospace`;
        ctx.textAlign = 'center';
        ctx.fillText(`#${album.rank}`, -half + 27, -half + 25);
      }

      // Highlight user vote
      if (input.myVotedAlbum && input.myVotedAlbum.id === album.id) {
        ctx.fillStyle = '#CCFF00';
        drawRoundedRect(ctx, half - 48, half - 22, 52, 26, 7);
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = '#111111';
        ctx.stroke();
        ctx.fillStyle = '#111111';
        ctx.font = `900 14px ${fontBody}`;
        ctx.textAlign = 'center';
        ctx.fillText('我投的', half - 22, half - 4);
      }

      ctx.restore();
    });

    // Draped string lights & hanging vinyl ornaments
    const lightStrings = [
      { x1: 310, y1: 420, cx: 450, cy: 486, x2: 590, y2: 432 },
      { x1: 235, y1: 604, cx: 450, cy: 678, x2: 665, y2: 616 },
      { x1: 186, y1: 778, cx: 450, cy: 868, x2: 714, y2: 794 },
    ];
    const bulbPalette = ['#FF2E3B', '#FFD600', '#1BA9B5', '#CCFF00'];
    lightStrings.forEach((s, sIdx) => {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(s.x1, s.y1);
      ctx.quadraticCurveTo(s.cx, s.cy, s.x2, s.y2);
      ctx.strokeStyle = '#111111';
      ctx.lineWidth = 4;
      ctx.stroke();
      for (let i = 1; i <= 4; i++) {
        const t = i / 5;
        const bx = (1 - t) * (1 - t) * s.x1 + 2 * (1 - t) * t * s.cx + t * t * s.x2;
        const by = (1 - t) * (1 - t) * s.y1 + 2 * (1 - t) * t * s.cy + t * t * s.y2;
        ctx.beginPath();
        ctx.arc(bx, by + 5, 9, 0, Math.PI * 2);
        ctx.fillStyle = bulbPalette[(sIdx + i) % bulbPalette.length];
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = '#111111';
        ctx.stroke();
      }
      ctx.restore();
    });

    drawVinylMini(ctx, 578, 412, 26, '#CCFF00');
    drawVinylMini(ctx, 444, 622, 28, '#FF2E3B');
    drawVinylMini(ctx, 272, 858, 25, '#FFD600');

    // User blessing ribbon
    const ribbonText = input.myBlessing
      ? `“${input.myBlessing.text}”  —— ${input.myBlessing.nickname}`
      : input.myVotedAlbum
      ? `我已把椰诞唯一一票投给《${input.myVotedAlbum.shortTitle}》！`
      : '“哦哦哦是椰汁糕大人 · 祝群友 2026 椰诞快乐！”';

    ctx.save();
    ctx.fillStyle = '#111111';
    drawRoundedRect(ctx, 64, 966, W - 128, 86, 43);
    ctx.fill();
    ctx.fillStyle = '#FFF099';
    drawRoundedRect(ctx, 58, 960, W - 128, 86, 43);
    ctx.fill();
    ctx.lineWidth = 4.5;
    ctx.strokeStyle = '#111111';
    ctx.stroke();

    ctx.fillStyle = '#111111';
    ctx.font = `800 24px ${fontBody}`;
    ctx.textAlign = 'center';
    drawWrappedText(ctx, ribbonText, W / 2, 1012, W - 190, 30, 1);
    ctx.restore();

    // Footer QR Strip
    ctx.save();
    ctx.fillStyle = '#FFFFFF';
    drawRoundedRect(ctx, 58, 1084, W - 116, 276, 26);
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#111111';
    ctx.stroke();

    drawQrCode(ctx, shareUrl, 90, 1116, 210);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#111111';
    ctx.font = `900 32px ${fontBody}`;
    ctx.fillText('扫码加入 2026 椰诞树', 332, 1172);

    ctx.fillStyle = '#333333';
    ctx.font = `700 22px ${fontBody}`;
    ctx.fillText('• 16 张恶搞专辑，投出你的唯一一票', 332, 1222);
    ctx.fillText('• 发送群友祝福弹幕 · 拆黑魂神秘礼盒', 332, 1260);

    ctx.fillStyle = '#FF2E3B';
    ctx.font = `900 22px monospace`;
    ctx.fillText('ye.realme.top/xmas', 332, 1316);
    ctx.restore();
  } else {
    // =========================================================================
    // TEMPLATE 2: 个人黑胶祝福贺卡版
    // =========================================================================
    drawPixelSnowflake(ctx, 105, 115, 3.1);
    drawPixelSnowflake(ctx, 795, 120, 3.3);
    drawPixelSnowflake(ctx, 110, 815, 2.7);
    drawPixelSnowflake(ctx, 792, 790, 2.9);

    const featuredAlbum = input.myVotedAlbum || input.topTen[0];
    const coverImg = featuredAlbum
      ? await loadImageSafe(featuredAlbum.coverImage)
      : null;

    // Top festive header strip
    ctx.fillStyle = '#111111';
    ctx.font = `800 22px monospace`;
    ctx.textAlign = 'center';
    ctx.fillText('YEZHIGAO RECORDS® · 2026 XMAS CARD', W / 2, 92);

    ctx.fillStyle = '#111111';
    ctx.font = `900 54px ${fontDisplay}`;
    ctx.fillText('椰诞快乐 · 椰汁糕贺卡', W / 2, 162);

    // Big vinyl sleeve showcase (peeking vinyl disc on right)
    const sleeveSize = 440;
    const sleeveX = 166;
    const sleeveY = 216;

    // Peeking black vinyl disc
    ctx.save();
    ctx.beginPath();
    ctx.arc(sleeveX + sleeveSize - 10, sleeveY + sleeveSize / 2, 200, 0, Math.PI * 2);
    ctx.fillStyle = '#111111';
    ctx.fill();
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#111111';
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(sleeveX + sleeveSize - 10, sleeveY + sleeveSize / 2, 155, 0, Math.PI * 2);
    ctx.strokeStyle = '#333333';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(sleeveX + sleeveSize - 10, sleeveY + sleeveSize / 2, 68, 0, Math.PI * 2);
    ctx.fillStyle = '#CCFF00';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(sleeveX + sleeveSize - 10, sleeveY + sleeveSize / 2, 18, 0, Math.PI * 2);
    ctx.fillStyle = '#111111';
    ctx.fill();
    ctx.restore();

    // Sleeve shadow + pastel border
    ctx.save();
    ctx.fillStyle = '#111111';
    drawRoundedRect(ctx, sleeveX + 12, sleeveY + 12, sleeveSize, sleeveSize, 26);
    ctx.fill();

    ctx.fillStyle = '#FF85B3';
    drawRoundedRect(ctx, sleeveX, sleeveY, sleeveSize, sleeveSize, 26);
    ctx.fill();
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#111111';
    ctx.stroke();

    // Cover image inside sleeve
    const pad = 16;
    const inner = sleeveSize - pad * 2;
    ctx.save();
    drawRoundedRect(ctx, sleeveX + pad, sleeveY + pad, inner, inner, 16);
    ctx.clip();
    ctx.fillStyle = '#111111';
    ctx.fillRect(sleeveX + pad, sleeveY + pad, inner, inner);
    if (coverImg) {
      drawImageCoverTop(ctx, coverImg, sleeveX + pad, sleeveY + pad, inner, inner);
    }
    ctx.restore();
    drawRoundedRect(ctx, sleeveX + pad, sleeveY + pad, inner, inner, 16);
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#111111';
    ctx.stroke();

    // Top-left stamp
    ctx.fillStyle = '#CCFF00';
    drawRoundedRect(ctx, sleeveX - 16, sleeveY - 18, 224, 48, 14);
    ctx.fill();
    ctx.lineWidth = 4.5;
    ctx.strokeStyle = '#111111';
    ctx.stroke();
    ctx.fillStyle = '#111111';
    ctx.font = `900 22px ${fontBody}`;
    ctx.textAlign = 'center';
    ctx.fillText(
      input.myVotedAlbum
        ? `我投的 #${input.myVotedAlbum.rank}`
        : `当前树顶 #${featuredAlbum?.rank ?? 1}`,
      sleeveX + 96,
      sleeveY + 14
    );
    ctx.restore();

    // Album name below sleeve
    ctx.textAlign = 'center';
    ctx.fillStyle = '#111111';
    ctx.font = `900 34px ${fontBody}`;
    drawWrappedText(
      ctx,
      `《${featuredAlbum?.shortTitle || '三万孤单'}》`,
      W / 2,
      718,
      W - 140,
      40,
      1
    );

    ctx.fillStyle = '#555555';
    ctx.font = `700 21px ${fontBody}`;
    ctx.fillText(
      `${featuredAlbum?.artist || '椰汁糕唱片'} · 当前 ${featuredAlbum?.votes ?? 328} 票`,
      W / 2,
      760
    );

    // Doodle Speech Bubble for User's Blessing
    ctx.save();
    ctx.fillStyle = '#111111';
    drawRoundedRect(ctx, 74, 804, W - 136, 226, 28);
    ctx.fill();

    ctx.fillStyle = '#FFF099';
    drawRoundedRect(ctx, 66, 796, W - 136, 226, 28);
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#111111';
    ctx.stroke();

    ctx.fillStyle = '#FF2E3B';
    ctx.font = `900 22px ${fontBody}`;
    ctx.textAlign = 'left';
    ctx.fillText('MY XMAS BLESSING // 椰诞祝福', 102, 842);

    const blessingText =
      input.myBlessing?.text || '哦哦哦是椰汁糕大人！祝群友 2026 椰诞快乐，远离黑魂礼盒！';
    const sender = input.myBlessing?.nickname || '椰汁糕神秘群友';

    ctx.fillStyle = '#111111';
    ctx.font = `900 34px ${fontBody}`;
    drawWrappedText(ctx, `“${blessingText}”`, 102, 902, W - 210, 44, 2);

    ctx.fillStyle = '#444444';
    ctx.font = `700 22px ${fontBody}`;
    ctx.textAlign = 'right';
    ctx.fillText(`—— ${sender}`, W - 102, 998);
    ctx.restore();

    // Footer QR card
    ctx.save();
    ctx.fillStyle = '#FFFFFF';
    drawRoundedRect(ctx, 66, 1068, W - 132, 286, 26);
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#111111';
    ctx.stroke();

    drawQrCode(ctx, shareUrl, 98, 1104, 214);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#111111';
    ctx.font = `900 32px ${fontBody}`;
    ctx.fillText('微信扫码拆椰诞树', 344, 1164);

    ctx.fillStyle = '#333333';
    ctx.font = `700 22px ${fontBody}`;
    ctx.fillText('给你的年度恶搞专辑投票', 344, 1214);
    ctx.fillText('发弹幕 + 拆百万黑魂礼盒彩蛋', 344, 1252);

    ctx.fillStyle = '#1BA9B5';
    ctx.font = `900 22px monospace`;
    ctx.fillText('ye.realme.top/xmas', 344, 1308);
    ctx.restore();
  }

  return canvas.toDataURL('image/png');
}
