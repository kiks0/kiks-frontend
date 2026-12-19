import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

const parseRgb = (colorStr) => {
  if (!colorStr || colorStr === 'transparent') return { r: 0, g: 0, b: 0, a: 0 };
  const match = colorStr.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*([\d.]+))?\s*\)/i);
  if (match) {
    return {
      r: Number(match[1]),
      g: Number(match[2]),
      b: Number(match[3]),
      a: match[4] !== undefined ? Number(match[4]) : 1,
    };
  }
  const ok = colorStr.match(/okl(?:ch|ab)\(\s*([\d.]+)(%?)(?:[^/]*\/\s*([\d.]+%?))?/i);
  if (ok) {
    const lRaw = Number(ok[1]);
    const l = ok[2] === '%' ? lRaw / 100 : lRaw;
    const v = Math.max(0, Math.min(255, Math.round(l * 255)));
    let a = 1;
    if (ok[3]) {
      a = ok[3].endsWith('%') ? parseFloat(ok[3]) / 100 : parseFloat(ok[3]);
    }
    return { r: v, g: v, b: v, a };
  }
  const srgb = colorStr.match(/color\(\s*srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+%?))?/i);
  if (srgb) {
    let a = 1;
    if (srgb[4]) {
      a = srgb[4].endsWith('%') ? parseFloat(srgb[4]) / 100 : parseFloat(srgb[4]);
    }
    return {
      r: Math.round(Number(srgb[1]) * 255),
      g: Math.round(Number(srgb[2]) * 255),
      b: Math.round(Number(srgb[3]) * 255),
      a,
    };
  }
  return { r: 255, g: 255, b: 255, a: 1 };
};

const luminance = ({ r, g, b }) => 0.2126 * r + 0.7152 * g + 0.0722 * b;

/**
 * Generates high-DPI crystal snowflake, organic snow-clump, & bokeh sprites:
 * - `dark`: pure radiant snow-white + ice halo (over black buttons, dark hero banners, photos, footer)
 * - `light`: white crystalline core + delicate frosted glacier-blue rim (clearly visible & dimensional on #ffffff)
 */
function buildSnowSprites(dpr = 1) {
  const makeCrystal = (outlineColor, coreStroke, centerGlow, shadowBlurPx, variant = 0, isLightBg = false) => {
    const size = Math.round(40 * dpr);
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    const cx = size / 2;
    const cy = size / 2;
    const radius = size * 0.41;

    const drawGeometry = (lineWidthBase, strokeStyle) => {
      ctx.strokeStyle = strokeStyle;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      // Delicate central hexagonal ice plate
      const hexR = radius * (variant === 2 ? 0.24 : 0.18);
      ctx.lineWidth = Math.max(0.85, lineWidthBase * 0.72);
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        const hx = Math.sin(a) * hexR;
        const hy = -Math.cos(a) * hexR;
        if (i === 0) ctx.moveTo(hx, hy);
        else ctx.lineTo(hx, hy);
      }
      ctx.closePath();
      ctx.stroke();

      for (let arm = 0; arm < 6; arm++) {
        ctx.save();
        ctx.rotate((arm * Math.PI) / 3);

        ctx.lineWidth = Math.max(1.0, lineWidthBase);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -radius);
        ctx.stroke();

        // Inner chevron crystal branches
        ctx.lineWidth = Math.max(0.85, lineWidthBase * 0.78);
        const b1 = radius * (variant === 1 ? 0.36 : 0.42);
        const b1Len = radius * (variant === 2 ? 0.3 : 0.26);
        ctx.beginPath();
        ctx.moveTo(0, -b1);
        ctx.lineTo(-b1Len * 0.72, -(b1 + b1Len * 0.72));
        ctx.moveTo(0, -b1);
        ctx.lineTo(b1Len * 0.72, -(b1 + b1Len * 0.72));
        ctx.stroke();

        // Outer chevron crystal branches
        const b2 = radius * (variant === 1 ? 0.66 : 0.71);
        const b2Len = radius * 0.22;
        ctx.beginPath();
        ctx.moveTo(0, -b2);
        ctx.lineTo(-b2Len * 0.72, -(b2 + b2Len * 0.72));
        ctx.moveTo(0, -b2);
        ctx.lineTo(b2Len * 0.72, -(b2 + b2Len * 0.72));
        ctx.stroke();

        // Tiny needle tip serrations on variant 2
        if (variant === 2) {
          const b3 = radius * 0.87;
          const b3Len = radius * 0.12;
          ctx.beginPath();
          ctx.moveTo(0, -b3);
          ctx.lineTo(-b3Len * 0.7, -(b3 + b3Len * 0.7));
          ctx.moveTo(0, -b3);
          ctx.lineTo(b3Len * 0.7, -(b3 + b3Len * 0.7));
          ctx.stroke();
        }

        ctx.restore();
      }
    };

    ctx.save();
    ctx.translate(cx, cy);

    if (isLightBg) {
      // Two-pass crystal: soft glacial frost halo + crisp radiant snow-white inner arm
      ctx.shadowColor = centerGlow;
      ctx.shadowBlur = shadowBlurPx * dpr;
      drawGeometry(2.15 * dpr, outlineColor);
      ctx.shadowBlur = 0;
      drawGeometry(1.15 * dpr, coreStroke);
    } else {
      ctx.shadowColor = centerGlow;
      ctx.shadowBlur = shadowBlurPx * dpr;
      drawGeometry(1.45 * dpr, coreStroke);
    }

    const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, radius * 0.26);
    grad.addColorStop(0, 'rgba(255,255,255,0.98)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.26, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return c;
  };

  // Irregular multi-lobe fluffy snow clump so falling snow never looks like plain circular dots
  const makePowderClump = (seed, isLightBg = false) => {
    const size = Math.round(28 * dpr);
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    const half = size / 2;

    const puffs = [
      { ox: 0, oy: 0, r: half * 0.56 },
      { ox: half * 0.24 * Math.cos(seed), oy: half * 0.24 * Math.sin(seed), r: half * 0.42 },
      { ox: -half * 0.26 * Math.cos(seed + 1.4), oy: half * 0.22 * Math.sin(seed + 1.4), r: half * 0.38 },
      { ox: half * 0.12 * Math.cos(seed + 2.8), oy: -half * 0.26 * Math.sin(seed + 2.8), r: half * 0.36 },
      { ox: -half * 0.18 * Math.cos(seed + 4.1), oy: -half * 0.19 * Math.sin(seed + 4.1), r: half * 0.34 },
    ];

    for (let i = 0; i < puffs.length; i++) {
      const p = puffs[i];
      const px = half + p.ox;
      const py = half + p.oy;
      const g = ctx.createRadialGradient(px, py, 0, px, py, p.r);
      if (isLightBg) {
        g.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
        g.addColorStop(0.5, 'rgba(220, 234, 249, 0.85)');
        g.addColorStop(0.82, 'rgba(130, 160, 196, 0.48)');
        g.addColorStop(1, 'rgba(130, 160, 196, 0)');
      } else {
        g.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
        g.addColorStop(0.45, 'rgba(241, 247, 255, 0.78)');
        g.addColorStop(1, 'rgba(255, 255, 255, 0)');
      }
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(px, py, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    return c;
  };

  const makeBokeh = (innerColor, midColor, outerColor) => {
    const size = Math.round(22 * dpr);
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    const half = size / 2;
    const g = ctx.createRadialGradient(half, half, 0, half, half, half);
    g.addColorStop(0, innerColor);
    g.addColorStop(0.52, midColor);
    g.addColorStop(1, outerColor);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    return c;
  };

  return {
    dark: {
      crystals: [
        makeCrystal('rgba(255,255,255,0.98)', 'rgba(255,255,255,0.98)', 'rgba(219,234,254,0.95)', 3.6, 0, false),
        makeCrystal('rgba(240,247,255,0.98)', 'rgba(240,247,255,0.98)', 'rgba(191,219,254,0.92)', 3.4, 1, false),
        makeCrystal('rgba(255,255,255,0.98)', 'rgba(255,255,255,0.98)', 'rgba(219,234,254,0.95)', 3.6, 2, false),
      ],
      clumps: [makePowderClump(0.7, false), makePowderClump(2.9, false)],
      bokeh: makeBokeh('rgba(255,255,255,0.96)', 'rgba(228,241,255,0.68)', 'rgba(255,255,255,0)'),
    },
    light: {
      crystals: [
        makeCrystal('rgba(78,114,158,0.88)', 'rgba(255,255,255,0.98)', 'rgba(130,166,208,0.52)', 1.8, 0, true),
        makeCrystal('rgba(88,124,168,0.85)', 'rgba(255,255,255,0.98)', 'rgba(130,166,208,0.48)', 1.8, 1, true),
        makeCrystal('rgba(78,114,158,0.88)', 'rgba(255,255,255,0.98)', 'rgba(130,166,208,0.52)', 1.8, 2, true),
      ],
      clumps: [makePowderClump(0.7, true), makePowderClump(2.9, true)],
      bokeh: makeBokeh('rgba(242,248,255,0.96)', 'rgba(112,148,190,0.75)', 'rgba(112,148,190,0)'),
    },
  };
}

/**
 * Draws realistic, volumetric, non-stretched fresh powder snow settled on top of a button
 * plus subtle frost powder along its inner bottom edge.
 */
function drawButtonSnowAccumulation(ctx, r, theme, idx, now, clipTopLimit = 0) {
  const w = r.width;
  const h = r.height;
  if (w < 40 || h < 20 || r.bottom <= clipTopLimit) return;

  const isDark = theme === 'dark';
  const seed = idx * 1.73 + 0.9;
  const padX = Math.max(2, Math.min(6, w * 0.02));
  const startX = r.left + padX;
  const endX = r.right - padX;
  const span = Math.max(10, endX - startX);
  const step = Math.max(3, Math.min(5, span / 28));

  ctx.save();
  // Clip safely below fixed navbar while allowing realistic snow mound height (~8px above button top)
  const capClipTop = Math.max(r.top - 9, clipTopLimit);
  ctx.beginPath();
  ctx.rect(r.left - 3, capClipTop, w + 6, r.bottom - capClipTop + 2);
  ctx.clip();

  // Compute organic multi-harmonic snowbank crest (top) and soft draping underside along button top border
  const pts = [];
  for (let x = startX; x <= endX + 0.5; x += step) {
    const cx = Math.min(x, endX);
    const t = (cx - startX) / span; // 0..1 across button
    const taper = Math.pow(Math.sin(t * Math.PI), 0.52); // feathers gently at left/right corners
    const px = cx - startX;

    const driftWave =
      0.56 +
      0.24 * Math.sin(px * 0.036 + seed) +
      0.13 * Math.sin(px * 0.089 + seed * 2.1) +
      0.07 * Math.cos(px * 0.175 + seed * 3.3);
    const heightAbove = (2.6 + 4.4 * Math.max(0.15, driftWave)) * taper;

    const overhangWave =
      0.42 +
      0.34 * Math.sin(px * 0.052 + seed * 1.5 + 0.7) +
      0.24 * Math.cos(px * 0.14 + seed * 2.7);
    const dropInside = (0.9 + 2.4 * Math.max(0.1, overhangWave)) * taper;

    pts.push({
      x: cx,
      topY: r.top - heightAbove + 1.0,
      botY: r.top + dropInside,
      taper,
    });
  }

  if (pts.length >= 3) {
    // 1. Subtle soft contact shadow where piled snow meets the top edge of the button
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].botY);
    for (let i = 1; i < pts.length; i++) {
      const prev = pts[i - 1];
      const curr = pts[i];
      ctx.quadraticCurveTo(prev.x, prev.botY, (prev.x + curr.x) / 2, (prev.botY + curr.botY) / 2);
    }
    ctx.lineTo(pts[pts.length - 1].x, r.top + 3.2);
    ctx.lineTo(pts[0].x, r.top + 3.2);
    ctx.closePath();
    ctx.fillStyle = isDark ? 'rgba(0, 0, 0, 0.42)' : 'rgba(84, 118, 160, 0.24)';
    ctx.fill();
    ctx.restore();

    // 2. Sculpted 3D snowbank mound body
    ctx.beginPath();
    ctx.moveTo(pts[0].x, r.top + 0.6);
    for (let i = 0; i < pts.length; i++) {
      const curr = pts[i];
      if (i === 0) {
        ctx.lineTo(curr.x, curr.topY);
      } else {
        const prev = pts[i - 1];
        ctx.quadraticCurveTo(prev.x, prev.topY, (prev.x + curr.x) / 2, (prev.topY + curr.topY) / 2);
      }
    }
    ctx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].topY);
    ctx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].botY);

    for (let i = pts.length - 2; i >= 0; i--) {
      const next = pts[i + 1];
      const curr = pts[i];
      ctx.quadraticCurveTo(next.x, next.botY, (next.x + curr.x) / 2, (next.botY + curr.botY) / 2);
    }
    ctx.lineTo(pts[0].x, r.top + 0.6);
    ctx.closePath();

    const moundGrad = ctx.createLinearGradient(0, r.top - 7, 0, r.top + 4);
    moundGrad.addColorStop(0, '#ffffff');
    moundGrad.addColorStop(0.55, isDark ? '#f4f8ff' : '#e8f1fc');
    moundGrad.addColorStop(1, isDark ? '#c6d8ec' : '#bdd4ec');
    ctx.fillStyle = moundGrad;
    ctx.fill();

    // Crisp winter rim outline so snow mounds on white buttons stay clearly sculpted & distinct from background
    ctx.lineWidth = isDark ? 0.65 : 1.05;
    ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.85)' : 'rgba(92, 128, 172, 0.78)';
    ctx.stroke();

    // 3. Soft sunlit top crest highlight + micro powder texture speckles along ridge
    ctx.beginPath();
    ctx.moveTo(pts[0].x + 2, pts[0].topY + 0.8);
    for (let i = 1; i < pts.length - 1; i++) {
      const prev = pts[i - 1];
      const curr = pts[i];
      ctx.quadraticCurveTo(prev.x, prev.topY + 0.9, (prev.x + curr.x) / 2, (prev.topY + curr.topY) / 2 + 0.9);
    }
    ctx.lineWidth = 1.25;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.96)';
    ctx.stroke();

    // Scattered micro-powder & twinkling snow crystals embedded in the snowbank
    const grainCount = Math.max(8, Math.min(28, Math.floor(span / 12)));
    for (let g = 0; g < grainCount; g++) {
      const frac = (g + 0.5) / grainCount;
      const gx = startX + frac * span;
      const pt = pts[Math.min(pts.length - 1, Math.floor(frac * (pts.length - 1)))];
      const gy = pt.topY + 0.4 + ((g * 37) % 10) * 0.25;
      const sparkle = 0.55 + 0.45 * Math.sin(now * 0.0024 + g * 1.9 + idx);
      ctx.globalAlpha = sparkle * pt.taper;
      ctx.fillStyle = g % 3 === 0 ? '#ffffff' : isDark ? '#e6f0fc' : '#b8cee6';
      ctx.beginPath();
      ctx.arc(gx, gy, g % 4 === 0 ? 1.15 : 0.75, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 4. Feather-soft frost dust & settled snow grains resting along the button's inner bottom rim
  if (r.bottom - 5 > clipTopLimit) {
    const rimGrad = ctx.createLinearGradient(0, r.bottom - 6, 0, r.bottom);
    rimGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
    rimGrad.addColorStop(1, isDark ? 'rgba(225, 238, 252, 0.24)' : 'rgba(165, 198, 232, 0.34)');
    ctx.globalAlpha = 1;
    ctx.fillStyle = rimGrad;
    ctx.fillRect(r.left + 1, r.bottom - 6, Math.max(0, w - 2), 6);

    const rimSpecks = Math.max(6, Math.min(20, Math.floor(w / 18)));
    for (let s = 0; s < rimSpecks; s++) {
      const sx = r.left + 8 + ((s * 53 + idx * 19) % Math.max(12, Math.floor(w - 16)));
      const sy = r.bottom - 1.5 - ((s * 7) % 3) * 0.65;
      const twinkle = 0.45 + 0.55 * Math.abs(Math.sin(now * 0.0018 + s * 2.3 + idx));
      ctx.globalAlpha = twinkle * (isDark ? 0.88 : 0.82);
      ctx.fillStyle = isDark ? '#ffffff' : '#6c95c2';
      ctx.beginPath();
      ctx.arc(sx, sy, s % 3 === 0 ? 1.15 : 0.78, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}

function drawInteriorFlakes(ctx, r, palette, flakes, idx, now, clipTopLimit = 0) {
  const clipTop = Math.max(r.top, clipTopLimit);
  const clipH = r.bottom - clipTop;
  if (clipH <= 4) return;

  ctx.save();
  ctx.beginPath();
  ctx.rect(r.left + 1, clipTop, Math.max(0, r.width - 2), clipH);
  ctx.clip();

  for (let i = 0; i < flakes.length; i++) {
    const bf = flakes[i];
    const u = (bf.u + idx * 0.37) % 1;
    const v = (bf.v + idx * 0.23) % 1;
    const x = r.left + u * r.width;
    const y = r.top + v * r.height;
    const shimmer = 0.85 + 0.15 * Math.sin(now * 0.003 + bf.phase);
    ctx.globalAlpha = bf.alpha * shimmer;

    if (bf.kind === 'crystal') {
      const img = palette.crystals[bf.variant];
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(bf.rot);
      ctx.drawImage(img, -bf.size / 2, -bf.size / 2, bf.size, bf.size);
      ctx.restore();
    } else if (bf.kind === 'clump') {
      const img = palette.clumps[bf.variant % palette.clumps.length];
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(bf.rot * 0.5);
      ctx.drawImage(img, -bf.size / 2, -bf.size / 2, bf.size, bf.size);
      ctx.restore();
    } else {
      ctx.drawImage(palette.bokeh, x - bf.size / 2, y - bf.size / 2, bf.size, bf.size);
    }
  }

  ctx.restore();
}

function classifySnowButton(el) {
  if (!el || el.offsetWidth === 0 || el.offsetHeight === 0) return null;
  if (el.closest('nav, footer, [data-no-snow]')) return null;

  const text = (el.textContent || '').trim();
  if (!text || /^\d+\s*ML$/i.test(text)) return null;
  if (el.getAttribute('aria-label')?.toLowerCase().includes('wishlist')) return null;

  const rect = el.getBoundingClientRect();
  if (rect.width < 75 || rect.height < 32 || rect.height > 84) return null;

  const style = window.getComputedStyle(el);
  if (style.visibility === 'hidden' || style.display === 'none' || parseFloat(style.opacity) === 0) return null;
  if (typeof el.checkVisibility === 'function' && !el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) {
    return null;
  }

  const br = parseFloat(style.borderTopLeftRadius) || 0;
  if (br >= rect.height / 2 && rect.width < 130) return null;

  const bg = parseRgb(style.backgroundColor);
  const bgLum = luminance(bg);
  if (bg.a >= 0.7 && bgLum <= 68) return 'dark';

  // Use > 0.35 instead of >= 1 so Windows 125%/150% DPI scaling (0.8px/0.67px borders) is detected!
  const hasAllBorders =
    style.borderTopStyle !== 'none' &&
    style.borderRightStyle !== 'none' &&
    style.borderBottomStyle !== 'none' &&
    style.borderLeftStyle !== 'none' &&
    parseFloat(style.borderTopWidth) > 0.35 &&
    parseFloat(style.borderRightWidth) > 0.35 &&
    parseFloat(style.borderBottomWidth) > 0.35 &&
    parseFloat(style.borderLeftWidth) > 0.35;

  const borderCol = parseRgb(style.borderTopColor);
  const isExplicitForce = el.hasAttribute('data-kiks-snow-btn');

  if ((hasAllBorders && (borderCol.a >= 0.18 || isExplicitForce)) || isExplicitForce) {
    if (bg.a === 0 || bgLum >= 185) return 'light';
  }

  return null;
}

/**
 * Full-website realistic Christmas Eve snowfall + dedicated micro-snowfall clipped
 * inside black & white action buttons. Excluded automatically on /admin.
 */
export const FestiveWebsiteSnow = () => {
  const canvasRef = useRef(null);
  const { pathname } = useLocation();

  useEffect(() => {
    if (pathname.startsWith('/admin')) {
      document.querySelectorAll('[data-kiks-snow]').forEach((el) => el.removeAttribute('data-kiks-snow'));
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;

    const reducedMotion = window.matchMedia?.(REDUCED_MOTION_QUERY)?.matches;
    let trackedButtons = [];
    let cachedMediaZones = [];
    let cachedHeaderBottom = 0;
    let lastLayoutSync = 0;
    const buttonThemes = new WeakMap();

    const syncButtonTheme = (el) => {
      const liveBg = parseRgb(window.getComputedStyle(el).backgroundColor);
      const theme = liveBg.a >= 0.7 && luminance(liveBg) <= 68 ? 'dark' : 'light';
      buttonThemes.set(el, theme);
      if (el.getAttribute('data-kiks-snow') !== theme) {
        el.setAttribute('data-kiks-snow', theme);
      }
      return theme;
    };

    const syncLayoutCache = () => {
      const headerEl = document.querySelector('header, nav');
      cachedHeaderBottom = headerEl ? headerEl.getBoundingClientRect().bottom : 0;
      const nextZones = [];
      const mediaEls = document.querySelectorAll('main video, main img, footer');
      for (let i = 0; i < mediaEls.length; i++) {
        const r = mediaEls[i].getBoundingClientRect();
        if (r.width >= 120 && r.height >= 100 && r.bottom > 0 && r.top < window.innerHeight) {
          nextZones.push(r);
        }
      }
      cachedMediaZones = nextZones;
      for (let i = 0; i < trackedButtons.length; i++) {
        if (trackedButtons[i].isConnected) syncButtonTheme(trackedButtons[i]);
      }
      lastLayoutSync = performance.now();
    };

    const scanButtons = () => {
      const candidates = document.querySelectorAll('main button, main a, [data-kiks-snow-btn]');
      const seen = new Set();
      const nextButtons = [];

      candidates.forEach((el) => {
        if (el.closest('[data-kiks-cart="true"]')) return;
        const theme = classifySnowButton(el);
        if (theme) {
          seen.add(el);
          buttonThemes.set(el, theme);
          if (el.getAttribute('data-kiks-snow') !== theme) {
            el.setAttribute('data-kiks-snow', theme);
          }
          nextButtons.push(el);
        } else if (el.hasAttribute('data-kiks-snow')) {
          el.removeAttribute('data-kiks-snow');
        }
      });

      document.querySelectorAll('[data-kiks-snow]').forEach((el) => {
        if (!el.closest('[data-kiks-cart="true"]') && !seen.has(el)) {
          el.removeAttribute('data-kiks-snow');
        }
      });

      trackedButtons = nextButtons;
      syncLayoutCache();
    };

    scanButtons();
    const scanTimer = setInterval(scanButtons, 650);

    const observer = new MutationObserver(() => {
      scanButtons();
    });
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['class', 'disabled'],
    });

    const handleHoverRefresh = (e) => {
      const target = e.target?.closest?.('button, a');
      if (target && !target.closest('[data-kiks-cart="true"]')) {
        const theme = classifySnowButton(target);
        if (theme) {
          buttonThemes.set(target, theme);
          target.setAttribute('data-kiks-snow', theme);
        }
      }
    };
    document.addEventListener('mouseover', handleHoverRefresh, { passive: true });
    document.addEventListener('mouseout', handleHoverRefresh, { passive: true });
    document.addEventListener('transitionend', handleHoverRefresh, { passive: true });
    window.addEventListener('scroll', syncLayoutCache, { passive: true });
    window.addEventListener('resize', scanButtons, { passive: true });

    if (reducedMotion) {
      return () => {
        clearInterval(scanTimer);
        observer.disconnect();
        document.removeEventListener('mouseover', handleHoverRefresh);
        document.removeEventListener('mouseout', handleHoverRefresh);
        document.removeEventListener('transitionend', handleHoverRefresh);
        window.removeEventListener('scroll', syncLayoutCache);
        window.removeEventListener('resize', scanButtons);
      };
    }

    const ctx = canvas.getContext('2d');
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let sprites = buildSnowSprites(dpr);
    let vw = window.innerWidth;
    let vh = window.innerHeight;

    const createGlobalFlakes = () => {
      const maxCount = vw < 640 ? 60 : 104;
      const minCount = vw < 640 ? 38 : 56;
      const count = Math.min(maxCount, Math.max(minCount, Math.round((vw * vh) / 15000)));
      return Array.from({ length: count }, (_, i) => {
        const roll = i % 10;
        const kind = roll <= 2 ? 'crystal' : roll <= 6 ? 'clump' : 'bokeh';
        return {
          x: Math.random() * vw,
          y: Math.random() * vh,
          kind,
          variant: i % 3,
          size: kind === 'crystal' ? 11 + Math.random() * 7.5 : kind === 'clump' ? 6.5 + Math.random() * 5 : 2.8 + Math.random() * 2.5,
          vy: kind === 'crystal' ? 42 + Math.random() * 24 : kind === 'clump' ? 28 + Math.random() * 19 : 16 + Math.random() * 12,
          vx: (Math.random() - 0.5) * 9,
          swayAmp: kind === 'crystal' ? 12 + Math.random() * 14 : 7 + Math.random() * 10,
          swayFreq: 0.65 + Math.random() * 1.15,
          phase: Math.random() * Math.PI * 2,
          rot: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 0.78,
          alpha: kind === 'crystal' ? 0.74 + Math.random() * 0.24 : kind === 'clump' ? 0.62 + Math.random() * 0.28 : 0.42 + Math.random() * 0.28,
        };
      });
    };

    // Dedicated interior snow particles & crystals falling inside B&W buttons
    const BUTTON_FLAKES = Array.from({ length: 18 }, (_, i) => {
      const roll = i % 6;
      const kind = roll === 0 || roll === 3 ? 'crystal' : roll <= 4 ? 'clump' : 'bokeh';
      return {
        u: Math.random(),
        v: Math.random(),
        kind,
        variant: i % 3,
        size: kind === 'crystal' ? 8 + Math.random() * 4.5 : kind === 'clump' ? 4.5 + Math.random() * 3 : 2.4 + Math.random() * 1.8,
        speedV: 0.22 + Math.random() * 0.26,
        swayAmp: 0.02 + Math.random() * 0.028,
        swayFreq: 1.4 + Math.random() * 2,
        phase: Math.random() * Math.PI * 2,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.95,
        alpha: kind === 'crystal' ? 0.74 + Math.random() * 0.24 : 0.58 + Math.random() * 0.32,
      };
    });

    let flakes = [];
    const resizeCanvas = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      vw = window.innerWidth;
      vh = window.innerHeight;
      canvas.width = Math.floor(vw * dpr);
      canvas.height = Math.floor(vh * dpr);
      canvas.style.width = `${vw}px`;
      canvas.style.height = `${vh}px`;
      sprites = buildSnowSprites(dpr);
      flakes = createGlobalFlakes();
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas, { passive: true });

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const windGust = Math.sin(now * 0.00035) * 14 + Math.sin(now * 0.0011) * 5;
      const btnWind = Math.sin(now * 0.0008) * 0.04;

      for (let i = 0; i < BUTTON_FLAKES.length; i++) {
        const bf = BUTTON_FLAKES[i];
        bf.v += bf.speedV * dt;
        bf.u += (btnWind + Math.sin(now * 0.001 * bf.swayFreq + bf.phase) * bf.swayAmp) * dt;
        bf.rot += bf.rotSpeed * dt;
        if (bf.v > 1.08) { bf.v = -0.1; bf.u = Math.random(); }
        if (bf.u < -0.05) bf.u = 1.05;
        if (bf.u > 1.05) bf.u = -0.05;
      }

      if (now - lastLayoutSync > 250) {
        syncLayoutCache();
      }
      const headerBottom = cachedHeaderBottom;
      const darkZones = cachedMediaZones.slice();

      const activeButtons = [];
      for (let i = 0; i < trackedButtons.length; i++) {
        const el = trackedButtons[i];
        if (!el.isConnected) continue;
        const r = el.getBoundingClientRect();
        if (r.bottom <= headerBottom || r.top >= vh || r.right <= 0 || r.left >= vw) continue;
        if (typeof el.checkVisibility === 'function' && !el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) {
          continue;
        }
        const theme = buttonThemes.get(el) || syncButtonTheme(el);
        if (theme === 'dark') darkZones.push(r);
        activeButtons.push({ r, theme, idx: i });
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.save();
      ctx.scale(dpr, dpr);

      // 1. Whole-website snowfall (crystals + organic snow clumps + atmospheric mist)
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.y += f.vy * dt;
        f.x += (f.vx + windGust + Math.sin(now * 0.001 * f.swayFreq + f.phase) * f.swayAmp) * dt;
        f.rot += f.rotSpeed * dt;

        if (f.y > vh + 18) {
          f.y = -16;
          f.x = Math.random() * vw;
        }
        if (f.x < -18) f.x = vw + 16;
        if (f.x > vw + 18) f.x = -16;

        const overDark = darkZones.some(
          (r) => f.x >= r.left && f.x <= r.right && f.y >= r.top && f.y <= r.bottom
        );
        const palette = overDark ? sprites.dark : sprites.light;

        ctx.globalAlpha = overDark ? Math.min(1, f.alpha + 0.16) : f.alpha;
        if (f.kind === 'crystal') {
          const img = palette.crystals[f.variant];
          ctx.save();
          ctx.translate(f.x, f.y);
          ctx.rotate(f.rot);
          ctx.drawImage(img, -f.size / 2, -f.size / 2, f.size, f.size);
          ctx.restore();
        } else if (f.kind === 'clump') {
          const img = palette.clumps[f.variant % palette.clumps.length];
          ctx.save();
          ctx.translate(f.x, f.y);
          ctx.rotate(f.rot * 0.5);
          ctx.drawImage(img, -f.size / 2, -f.size / 2, f.size, f.size);
          ctx.restore();
        } else {
          ctx.drawImage(palette.bokeh, f.x - f.size / 2, f.y - f.size / 2, f.size, f.size);
        }
      }

      // 2. Real sculpted snow mounds on top + settled rim frost + interior snowflakes inside B&W buttons
      for (let b = 0; b < activeButtons.length; b++) {
        const { r, theme, idx } = activeButtons[b];
        drawButtonSnowAccumulation(ctx, r, theme, idx, now, headerBottom);
        drawInteriorFlakes(ctx, r, sprites[theme], BUTTON_FLAKES, idx, now, headerBottom);
      }

      ctx.restore();
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      clearInterval(scanTimer);
      observer.disconnect();
      document.removeEventListener('mouseover', handleHoverRefresh);
      document.removeEventListener('mouseout', handleHoverRefresh);
      document.removeEventListener('transitionend', handleHoverRefresh);
      window.removeEventListener('scroll', syncLayoutCache);
      window.removeEventListener('resize', scanButtons);
      window.removeEventListener('resize', resizeCanvas);
    };
  }, [pathname]);

  if (pathname.startsWith('/admin')) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-[35]"
    />
  );
};

/**
 * Full-drawer Christmas Eve realistic snowfall overlay for CartDrawer.jsx.
 * Renders multi-depth drifting dendritic snowflakes + bokeh snow + frost sparkles.
 */
export const CartChristmasSnow = ({ containerRef, isOpen }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    const container = containerRef?.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    if (window.matchMedia?.(REDUCED_MOTION_QUERY)?.matches) return;

    const ctx = canvas.getContext('2d');
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let sprites = buildSnowSprites(dpr);
    let width = container.clientWidth || 400;
    let height = container.clientHeight || 700;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = container.clientWidth || 400;
      height = container.clientHeight || 700;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      sprites = buildSnowSprites(dpr);
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(container);

    const FLAKES = Array.from({ length: 64 }, (_, i) => {
      const roll = i % 10;
      const kind = roll <= 2 ? 'crystal' : roll <= 6 ? 'clump' : 'bokeh';
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        kind,
        variant: i % 3,
        size: kind === 'crystal' ? 10.5 + Math.random() * 6 : kind === 'clump' ? 6 + Math.random() * 4.5 : 2.6 + Math.random() * 2.2,
        vy: kind === 'crystal' ? 28 + Math.random() * 18 : kind === 'clump' ? 19 + Math.random() * 14 : 12 + Math.random() * 8,
        vx: (Math.random() - 0.5) * 8,
        swayAmp: 6 + Math.random() * 12,
        swayFreq: 0.7 + Math.random() * 1.1,
        phase: Math.random() * Math.PI * 2,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.7,
        alpha: kind === 'crystal' ? 0.76 + Math.random() * 0.22 : kind === 'clump' ? 0.6 + Math.random() * 0.28 : 0.4 + Math.random() * 0.25,
      };
    });

    const CART_BUTTON_FLAKES = Array.from({ length: 16 }, (_, i) => {
      const roll = i % 6;
      const kind = roll === 0 || roll === 3 ? 'crystal' : roll <= 4 ? 'clump' : 'bokeh';
      return {
        u: Math.random(),
        v: Math.random(),
        kind,
        variant: i % 3,
        size: kind === 'crystal' ? 7.5 + Math.random() * 4 : kind === 'clump' ? 4.2 + Math.random() * 2.8 : 2.4 + Math.random() * 1.6,
        speedV: 0.22 + Math.random() * 0.24,
        swayAmp: 0.02 + Math.random() * 0.025,
        swayFreq: 1.4 + Math.random() * 1.8,
        phase: Math.random() * Math.PI * 2,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.9,
        alpha: 0.64 + Math.random() * 0.32,
      };
    });

    let rafId = 0;
    let last = performance.now();

    const render = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const gust = Math.sin(now * 0.00045) * 8;
      const btnWind = Math.sin(now * 0.00075) * 0.035;

      for (let i = 0; i < CART_BUTTON_FLAKES.length; i++) {
        const bf = CART_BUTTON_FLAKES[i];
        bf.v += bf.speedV * dt;
        bf.u += (btnWind + Math.sin(now * 0.001 * bf.swayFreq + bf.phase) * bf.swayAmp) * dt;
        bf.rot += bf.rotSpeed * dt;
        if (bf.v > 1.08) { bf.v = -0.1; bf.u = Math.random(); }
        if (bf.u < -0.05) bf.u = 1.05;
        if (bf.u > 1.05) bf.u = -0.05;
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.save();
      ctx.scale(dpr, dpr);

      const cRect = container.getBoundingClientRect();
      const cartButtons = [];
      const darkBtns = [];
      container.querySelectorAll('[data-kiks-snow]').forEach((btn, idx) => {
        const bRect = btn.getBoundingClientRect();
        if (bRect.width < 40 || bRect.height < 20) return;
        const liveStyle = window.getComputedStyle(btn);
        const liveBg = parseRgb(liveStyle.backgroundColor);
        const theme = liveBg.a >= 0.7 && luminance(liveBg) <= 68 ? 'dark' : 'light';
        const r = {
          left: bRect.left - cRect.left,
          top: bRect.top - cRect.top,
          right: bRect.right - cRect.left,
          bottom: bRect.bottom - cRect.top,
          width: bRect.width,
          height: bRect.height,
        };
        cartButtons.push({ r, theme, idx });
        if (theme === 'dark') darkBtns.push(r);
      });

      for (let i = 0; i < FLAKES.length; i++) {
        const f = FLAKES[i];
        f.y += f.vy * dt;
        f.x += (f.vx + gust + Math.sin(now * 0.001 * f.swayFreq + f.phase) * f.swayAmp) * dt;
        f.rot += f.rotSpeed * dt;

        if (f.y > height + 16) {
          f.y = -14;
          f.x = Math.random() * width;
        }
        if (f.x < -16) f.x = width + 14;
        if (f.x > width + 16) f.x = -14;

        const overDark = darkBtns.some(
          (r) => f.x >= r.left && f.x <= r.right && f.y >= r.top && f.y <= r.bottom
        );
        const palette = overDark ? sprites.dark : sprites.light;

        ctx.globalAlpha = overDark ? Math.min(1, f.alpha + 0.18) : f.alpha;
        if (f.kind === 'crystal') {
          const img = palette.crystals[f.variant];
          ctx.save();
          ctx.translate(f.x, f.y);
          ctx.rotate(f.rot);
          ctx.drawImage(img, -f.size / 2, -f.size / 2, f.size, f.size);
          ctx.restore();
        } else if (f.kind === 'clump') {
          const img = palette.clumps[f.variant % palette.clumps.length];
          ctx.save();
          ctx.translate(f.x, f.y);
          ctx.rotate(f.rot * 0.5);
          ctx.drawImage(img, -f.size / 2, -f.size / 2, f.size, f.size);
          ctx.restore();
        } else {
          ctx.drawImage(palette.bokeh, f.x - f.size / 2, f.y - f.size / 2, f.size, f.size);
        }
      }

      // Sculpted snow mounds & falling button crystals on Cart Drawer CTA buttons
      for (let b = 0; b < cartButtons.length; b++) {
        const { r, theme, idx } = cartButtons[b];
        drawButtonSnowAccumulation(ctx, r, theme, idx, now, 0);
        drawInteriorFlakes(ctx, r, sprites[theme], CART_BUTTON_FLAKES, idx, now, 0);
      }

      ctx.restore();
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [isOpen, containerRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 pointer-events-none z-30"
    />
  );
};
