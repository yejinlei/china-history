/* 数据装载：只读站点根的 data/json/，与老站共用同一份数据 */

const BASE = './data/json/';

async function pick(name) {
  const r = await fetch(BASE + name);
  if (!r.ok) throw new Error('数据缺失：' + name);
  return r.json();
}

export async function loadCore() {
  const [schema, catalog, figures, events, series] = await Promise.all([
    pick('schema.json'), pick('catalog.json'), pick('figures.json'),
    pick('events.json'), pick('series.json'),
  ]);
  return { schema, catalog, figures: figures.items || [], events, series };
}

export async function loadAtlas() {
  const [atlas, places, names] = await Promise.all([
    pick('atlas.json'), pick('places.json'), pick('names.json'),
  ]);
  return { atlas, places: places.places || [], names, placesMeta: places.meta || null };
}

/* 索引：id → 实体，供档案卡与卡片互跳 */
export function buildIdx({ figures, events, catalog }) {
  return {
    fig: new Map(figures.map((x) => [x.id, x])),
    ev: new Map((events.events || []).map((x) => [x.id, x])),
    bt: new Map((events.battles || []).map((x) => [x.id, x])),
    pl: new Map((events.places || []).map((x) => [x.id, x])),
    ln: new Map((events.lineages || []).map((x) => [x.id, x])),
    ch: new Map((catalog.chapters || []).map((x) => [x.id, x])),
  };
}

/* 主题研究数据（独立于五件套） */
export async function loadThemes() { return pick('themes.json'); }
