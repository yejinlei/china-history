/*!
 * 时空舆图 · 本体图层混入（本站自建）
 *
 * 作用：把登记在 ontology/layers/index.json 的图层包（总站 ch_ 与各断代子站前缀）
 *       接进地图控制器，供按年份取「该年可见」的政权、地点与事件。
 *
 * 设计：
 *   - 惰性加载：首屏不 fetch，首次查询才读登记表与图层包，不拖慢地图；
 *   - 合并规则与 tools/load_layers.js 完全一致（按 id 去重、confidence 高者优先、relations 相加）；
 *   - 只挂方法、不改渲染：数据是否上图由调用方决定，符合「数据与渲染分离」。
 *
 * 挂接点（见 js/app.js 启动段）：window.__ATLAS_MIXINS / HistoricalAtlasController._extendPrototype
 * 用法：加载后 window.atlasOntology.counts() / window.atlasOntology.visibleAt(year)
 * 授权：本文件为原创，随项目以 CC-BY-4.0 提供（引擎部分另按 GPL-3.0）。
 */
(function () {
  var REGISTRY = 'ontology/layers/index.json';
  var GROUPS = ['periods', 'phases', 'polities', 'persons', 'places',
    'events', 'reigns', 'journeys', 'corridors', 'works',
    'audios', 'pinyins', 'regional_eras'];

  var db = null;        // 合并后的库
  var loading = null;   // 进行中的加载 Promise

  function emptyDb() {
    var o = {};
    for (var i = 0; i < GROUPS.length; i++) o[GROUPS[i]] = new Map();
    o.relations = [];
    return o;
  }

  function mergeInto(target, pkg) {
    if (!pkg || !pkg.layers) return;
    for (var g in pkg.layers) {
      if (!Object.prototype.hasOwnProperty.call(pkg.layers, g)) continue;
      if (g === 'relations') { target.relations = target.relations.concat(pkg.layers[g] || []); continue; }
      if (!target[g]) target[g] = new Map();
      var arr = pkg.layers[g] || [];
      for (var i = 0; i < arr.length; i++) {
        var e = arr[i];
        var key = e.id || JSON.stringify(e);
        var prev = target[g].get(key);
        if (!prev || (e.confidence || 1) >= (prev.confidence || 1)) target[g].set(key, e);
      }
    }
  }

  function ensure() {
    if (db) return Promise.resolve(db);
    if (loading) return loading;
    loading = fetch(REGISTRY, { cache: 'no-cache' })
      .then(function (r) { return r.json(); })
      .then(function (reg) {
        var entries = (reg.layers || []).filter(function (e) { return e.enabled !== false; });
        return Promise.all(entries.map(function (e) {
          return fetch('ontology/layers/' + e.file, { cache: 'no-cache' })
            .then(function (r) { return r.json(); })
            .catch(function () { return null; });
        }));
      })
      .then(function (packs) {
        var merged = emptyDb();
        packs.forEach(function (p) { mergeInto(merged, p); });
        // 关系按 subject+predicate+object+year 去重
        var seen = {};
        merged.relations = merged.relations.filter(function (r) {
          var sig = r.subject + '|' + r.predicate + '|' + r.object + '|' + (r.year == null ? '' : r.year);
          if (seen[sig]) return false;
          seen[sig] = 1;
          return true;
        });
        db = merged;
        return db;
      })
      .catch(function () { db = emptyDb(); return db; });
    return loading;
  }

  function values(g) {
    var m = db && db[g];
    if (!m) return [];
    if (typeof Map !== 'undefined' && m instanceof Map) return Array.from(m.values());
    return m.slice();
  }

  function visibleAt(year) {
    return ensure().then(function () {
      var polities = values('polities').filter(function (o) {
        var t = o.time || {};
        var from = (t.from != null) ? t.from : -Infinity;
        var to = (t.to != null) ? t.to : Infinity;
        return year >= from && year <= to;
      });
      var places = values('places').filter(function (o) {
        var from = (o.appearYear != null) ? o.appearYear : -Infinity;
        var to = (o.vanishYear != null) ? o.vanishYear : Infinity;
        return year >= from && year <= to;
      });
      var events = values('events').filter(function (o) { return o.time && o.time.year === year; });
      return { polities: polities, places: places, events: events };
    });
  }

  function counts() {
    return ensure().then(function () {
      var out = {};
      for (var i = 0; i < GROUPS.length; i++) out[GROUPS[i]] = values(GROUPS[i]).length;
      out.relations = db ? db.relations.length : 0;
      return out;
    });
  }

  /* 对外只读接口 */
  window.atlasOntology = {
    registry: REGISTRY,
    load: ensure,
    counts: counts,
    visibleAt: visibleAt,
    groups: function () { return ensure().then(function () { return db; }); },
  };

  function install(Ctrl) {
    if (!Ctrl || typeof Ctrl._extendPrototype !== 'function') return;
    Ctrl._extendPrototype({
      /** 本体接口：某年可见的政权/地点/事件（异步） */
      ontologyVisibleAt: function (year) { return visibleAt(year); },
      ontologyCounts: function () { return counts(); },
    });
    if (window.console && console.info) {
      console.info('[atlas] 本体图层混入已装载，window.atlasOntology 可用');
    }
  }

  if (window.HistoricalAtlasController) install(window.HistoricalAtlasController);
  else (window.__ATLAS_MIXINS = window.__ATLAS_MIXINS || []).push(install);
})();
