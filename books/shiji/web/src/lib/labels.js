/* 词表标签、配色、常量：与老站 assets/app.js 保持一致 */

export const BOOK_LABEL = { sj: '史记', hs: '汉书', hhs: '后汉书', sgz: '三国志' };

export const BODY_LABEL = { benji: '本纪', biao: '表', shu: '书', shijia: '世家', liezhuan: '列传' };
export const BODY_ORDER = ['benji', 'biao', 'shu', 'shijia', 'liezhuan'];
export const BODY_COLOR = {
  benji: '#a33333', biao: '#7a6a4f', shu: '#0f6b52',
  shijia: '#1d4ed8', liezhuan: '#7c2d12',
};

export const GROUP_COLOR = {
  emperor: '#a33333', feudalLord: '#b45309', general: '#1d4ed8', literati: '#0f6b52',
  diplomat: '#7c3aed', assassin: '#4b5563', knightErrant: '#0891b2', merchant: '#a16207',
  xunli: '#15803d', kuli: '#7c2d12', confucian: '#1e40af', physician: '#0ea5e9',
  diviner: '#6d28d9', flatterer: '#b91c1c', hegemon: '#c2410c', recluse: '#059669',
  xiongnu: '#92400e', woman: '#be185d',
};
export function groupColor(role) { return GROUP_COLOR[role] || '#6b5a3a'; }

export const ENT_TABS = [
  ['figure', '人物'], ['graph', '关系图谱'], ['event', '事件'], ['battle', '战役'],
  ['place', '地理'], ['lineage', '世系'], ['crossbook', '跨史对照'],
];

/* 地名互校质量分级 */
export const PLACE_QUALITY = {
  unique: '双源一致', multi: '多候选同址', diverge: '多候选取近',
  conflict: '史籍为准', stated: '史籍独证',
};
export function qualityLabel(q) { return PLACE_QUALITY[q] || q || '—'; }

/* 从 schema.vocabularies 提取 id→label 词表 */
export function termLabels(schema, name) {
  const out = {};
  try {
    (schema.vocabularies[name].terms || []).forEach((t) => { out[t.id] = t.label; });
  } catch (e) { /* 词表缺失时退化为 id */ }
  return out;
}

/* 纪年：负数写「前N」 */
export function atYear(v) {
  if (v == null) return '—';
  return v < 0 ? '前' + (-v) : String(v);
}
