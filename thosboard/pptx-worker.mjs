import { groupSteps, parse, PasswordRequiredError, renderSlideToSvg } from '@web-ppt/core';

// Batch zero is the initial frame. With/after-previous effects settle on
// the same click. Ignore effects without a supported, visible end state.
function planSlide(slide) {
  const targets = new Map();
  let clicks = 0;
  for (const batch of groupSteps(slide.animations)) {
    const effects = batch.filter(e => e.kind === 'entrance' || e.kind === 'exit' ||
      e.motionPath?.length || e.rotation || e.scale);
    if (!effects.length) continue;
    if (batch[0].trigger === 'click') clicks++;
    for (const effect of effects) {
      if (!targets.has(effect.target)) targets.set(effect.target, []);
      targets.get(effect.target).push({ effect, click: clicks });
    }
  }
  return { slide, targets, clicks };
}

// Recompute from the original slide so rewinding also undoes exits, moves
// and earlier appearances of the same object.
function visible(actions, step, paragraph) {
  let shown;
  for (const { effect, click } of actions) {
    const range = effect.paragraphRange;
    if (paragraph === undefined && range) continue;
    if (paragraph !== undefined && (!range || paragraph < range.start || paragraph > range.end)) continue;
    if (effect.kind !== 'entrance' && effect.kind !== 'exit') continue;
    shown ??= effect.kind === 'exit';
    if (click > step) break;
    shown = effect.kind === 'entrance';
  }
  return shown ?? true;
}

function frameElements(elements, targets, step) {
  const result = [];
  for (const original of elements) {
    const actions = targets.get(original.id) ?? [];
    if (!visible(actions, step)) continue;
    const item = { ...original };
    if (item.kind === 'group') item.children = frameElements(item.children, targets, step);
    if (item.text && actions.some(a => a.effect.paragraphRange)) {
      const paragraphs = item.text.paragraphs.map((p, index) => {
        if (visible(actions, step, index)) return p;
        // Keep a line box so revealing a bullet doesn't shift the list.
        const run = p.runs[0];
        const runs = run ? [{ text: '\u00a0', size: run.size, fonts: run.fonts, color: run.color }] : [];
        return { ...p, bullet: null, bulletImage: null, runs };
      });
      item.text = { ...item.text, paragraphs };
    }
    for (const { effect, click } of actions) {
      if (click > step || effect.paragraphRange || effect.kind === 'entrance' || effect.kind === 'exit') continue;
      if (effect.motionPath?.length) {
        const [dx, dy] = effect.motionPath.at(-1);
        item.x += dx;
        item.y += dy;
      }
      if (effect.rotation) item.rot += effect.rotation.to - effect.rotation.from;
      if (effect.scale) {
        const { toX, toY } = effect.scale;
        item.x += item.w * (1 - toX) / 2;
        item.y += item.h * (1 - toY) / 2;
        item.w *= toX;
        item.h *= toY;
      }
    }
    result.push(item);
  }
  return result;
}

const context = typeof OffscreenCanvas === 'function' && new OffscreenCanvas(1, 1).getContext('2d');
function measureText(text, run, scale) {
  const size = run.size * scale;
  const families = run.fonts.map(name => JSON.stringify(name)).concat('sans-serif');
  context.font = `${run.i ? 'italic ' : ''}${run.b ? 'bold ' : ''}${size}px ${families.join(', ')}`;
  return context.measureText(text).width + (run.spacing ?? 0) * scale * text.length;
}

// An SVG decoded as an image needs self-contained assets. Only read local
// blob URLs, never download linked images or fonts from the presentation.
async function inlineAssets(svg) {
  const references = svg.matchAll(/(?:\bhref=["']|\burl\(["']?)(blob:[^"'()\s<>]+)/g);
  const urls = new Set(Array.from(references, match => match[1]));
  for (const url of urls) {
    const response = await fetch(url);
    if (!response.ok) throw new Error('asset');
    const data = new FileReaderSync().readAsDataURL(await response.blob());
    svg = svg.replaceAll(url, data);
  }
  return svg;
}

let deck;
let plans;
self.onmessage = async ({ data }) => {
  try {
    if (data.file) {
      const bytes = new Uint8Array(await data.file.arrayBuffer());
      // Web-PPT distinguishes binary PPT, zipped PPTX and protected files.
      deck = await parse(bytes, { lazy: false });
      plans = deck.slides.filter(slide => !slide.hidden).map(planSlide);
      if (!plans.length) return self.postMessage({ error: 'empty' });
      self.postMessage({ clicks: plans.map(plan => plan.clicks), width: deck.width, height: deck.height });
      return;
    }
    const { page, step } = data;
    const { slide, targets } = plans[page - 1];
    const elements = frameElements(slide.elements, targets, step);
    const svg = renderSlideToSvg(deck, { ...slide, elements }, {
      textMode: 'svg', includeNotes: false, showComments: false,
      measureText: context ? measureText : undefined,
    });
    self.postMessage({ svg: await inlineAssets(svg) });
  } catch (error) {
    if (error instanceof PasswordRequiredError) return self.postMessage({ error: 'protected' });
    self.postMessage({ error: data.file ? 'invalid' : 'render' });
  }
};
