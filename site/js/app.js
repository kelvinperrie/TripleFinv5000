/* NZ Triplefin Guide – app. Vanilla JS, no build step. Data comes from js/data.js (generated). */
(function () {
  'use strict';

  var D = window.TRIPLEFIN_DATA;
  var main = document.getElementById('main');
  if (!D) { main.innerHTML = '<p>Sorry, the species data could not be loaded.</p>'; return; }

  var SITE = 'NZ Triplefin Guide';
  var byId = {};
  D.species.forEach(function (s) { byId[s.id] = s; });
  var cats = D.features.categories;
  var catById = {};
  cats.forEach(function (c) { catById[c.id] = c; });
  var RATING_ORDER = { Common: 0, Occasional: 1, Rare: 2 };
  var RATING_TEXT = {
    Common: 'Common – 300 or more iNaturalist records',
    Occasional: 'Occasional – 50 to 299 iNaturalist records',
    Rare: 'Rare – fewer than 50 iNaturalist records'
  };

  // Filter state lives in memory for the visit (a read-only guide; nothing is saved or sent anywhere).
  var state = { sel: {}, sort: 'seen', rating: 'all', q: '', identifyScroll: 0 };

  // ---------- helpers ----------
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  var UNV = '<span class="unverified" title="This needs to be confirmed">unverified</span>';
  function optLabel(catId, optId) {
    var c = catById[catId];
    var o = c && c.options.filter(function (x) { return x.id === optId; })[0];
    return o ? o.label : optId;
  }
  function badge(s) {
    var r = s.how_often_seen || 'Rare';
    return '<span class="badge badge-' + r.toLowerCase() + '" title="' + esc(RATING_TEXT[r]) + '">' + esc(r) + '</span>';
  }
  function placeholder() {
    return '<div class="placeholder" role="img" aria-label="No photo yet">' +
      '<svg viewBox="0 0 400 260" aria-hidden="true"><use href="#fish-outline"/>' +
      '<text x="200" y="228" text-anchor="middle">No photo yet</text></svg></div>';
  }
  function imgTag(s, img, cls) {
    return '<img' + (cls ? ' class="' + cls + '"' : '') + ' src="' + esc(img.file) + '" loading="lazy" alt="Photo of a ' +
      esc(s.common_name) + ' by ' + esc(img.author) + '">';
  }
  function cardImage(s) {
    return '<div class="card-img">' + (s.images[0] ? imgTag(s, s.images[0]) : placeholder()) + '</div>';
  }
  function sizeText(s) {
    return s.max_body_length_cm != null
      ? 'Up to about ' + s.max_body_length_cm + ' cm long, not counting the tail'
      : 'Not confirmed yet ' + UNV;
  }
  var HOME_TITLE = document.title; // full title from index.html, kept for the home page
  function setTitle(t) { document.title = t ? t + ' – ' + SITE : HOME_TITLE; }
  function activeCats() {
    return Object.keys(state.sel).filter(function (k) { return state.sel[k] && state.sel[k].length; });
  }

  // ---------- matching (REQUIREMENTS R4.6, R4.7, R4.10, R4.11) ----------
  function misses(s, sel) {
    var out = [];
    Object.keys(sel).forEach(function (cat) {
      var chosen = sel[cat];
      if (!chosen || !chosen.length) return;
      if (cat === 'size') {
        var mins = chosen.map(function (id) {
          return catById.size.options.filter(function (o) { return o.id === id; })[0].min_cm;
        });
        var need = Math.min.apply(null, mins);
        if (s.max_body_length_cm != null && s.max_body_length_cm < need) out.push(cat);
        return;
      }
      var vals = (s.features[cat] || []).map(function (v) { return v.id; });
      // Unknown never rules a species out - except for "stand-out mark" categories (eyes, head, fins),
      // where a species without the mark listed doesn't have it (R4.10).
      if (!vals.length && !catById[cat].missing_means_no) return;
      if (!vals.some(function (v) { return chosen.indexOf(v) !== -1; })) out.push(cat);
    });
    return out;
  }
  function baseList() {
    var q = state.q.trim().toLowerCase();
    return D.species.filter(function (s) {
      if (state.rating !== 'all' && s.how_often_seen !== state.rating) return false;
      if (!q) return true;
      var hay = [s.common_name, s.scientific_name, s.maori_name].concat(s.other_names, s.old_names).join(' ').toLowerCase();
      return hay.indexOf(q) !== -1;
    });
  }
  function sortList(list) {
    return list.slice().sort(function (a, b) {
      if (state.sort === 'name') return a.common_name.localeCompare(b.common_name);
      return (RATING_ORDER[a.how_often_seen] - RATING_ORDER[b.how_often_seen]) ||
        ((b.inat_observations || 0) - (a.inat_observations || 0));
    });
  }

  // ---------- Identify page ----------
  function renderIdentify() {
    setTitle('');
    var groups = cats.map(function (c) {
      var chips = c.options.map(function (o) {
        return '<button type="button" class="chip" data-cat="' + c.id + '" data-opt="' + o.id + '" aria-pressed="false">' +
          esc(o.label) + '</button>';
      }).join('');
      return '<fieldset class="fgroup"><legend>' + esc(c.label) + '</legend>' +
        (c.help ? '<p class="fhelp">' + esc(c.help) + '</p>' : '') +
        '<div class="chips">' + chips + '</div></fieldset>';
    }).join('');

    main.innerHTML =
      '<h1 class="visually-hidden">Identify a triplefin</h1>' +
      '<details class="tip"><summary>Is it even a triplefin?</summary>' +
      '<p>Triplefins have <strong>three separate fins along the back</strong> – a small spiny one at the front, a long middle one and a ' +
      'short one near the tail. Fish often mistaken for them have a different number: the <strong>Crested Blenny</strong> has one long ' +
      'back fin, <strong>bullies</strong> have two, and <strong>weedfishes</strong> have a tall crest on the head followed by one long fin. ' +
      '<a href="#/how-to">See the fin diagram</a>.</p></details>' +
      '<details class="tip"><summary>Why doesn\'t the colour match?</summary>' +
      '<p>Triplefins can change colour, and males, females and young fish of the same species often look different. ' +
      'In the <strong>breeding season</strong> males can look like a different fish altogether: ' +
      '<a href="#/species/common-triplefin">Common Triplefin</a> males turn <strong>almost black</strong>, ' +
      '<a href="#/species/yellow-and-black-triplefin">Yellow-and-black Triplefin</a> males go <strong>bright yellow with a black head</strong>, and ' +
      '<a href="#/species/yaldwyns-triplefin">Yaldwyn\'s Triplefin</a> males turn <strong>orange-red with a grey head</strong>. ' +
      'If the colour doesn\'t fit, go by the markings, fin shapes and where you saw it. The filter already includes every look a species can have.</p></details>' +
      '<div class="identify">' +
      '<button type="button" class="btn btn-primary filter-toggle" aria-controls="filters" aria-expanded="false">Filter by what you saw</button>' +
      '<aside id="filters" class="filters" aria-label="Filter by features">' +
      '<div class="filters-head"><h2>What did you notice?</h2>' +
      '<button type="button" class="btn-link" data-action="clear">Clear all</button></div>' +
      '<p class="fhelp">Pick anything you noticed. Not sure? Leave it blank – blank sections are ignored.</p>' +
      groups +
      '<button type="button" class="btn btn-primary filters-done">Show results</button>' +
      '</aside>' +
      '<section aria-live="polite" id="results"></section>' +
      '</div>';

    var filters = document.getElementById('filters');
    var toggle = main.querySelector('.filter-toggle');
    function setOpen(open) {
      filters.classList.toggle('open', open);
      toggle.setAttribute('aria-expanded', String(open));
      document.body.style.overflow = open ? 'hidden' : '';
    }
    toggle.addEventListener('click', function () { setOpen(true); filters.querySelector('.chip').focus(); });
    filters.querySelector('.filters-done').addEventListener('click', function () { setOpen(false); toggle.focus(); });
    filters.addEventListener('keydown', function (e) { if (e.key === 'Escape' && filters.classList.contains('open')) { setOpen(false); toggle.focus(); } });
    filters.addEventListener('click', function (e) {
      var chip = e.target.closest('.chip');
      if (chip) { toggleOpt(chip.dataset.cat, chip.dataset.opt); return; }
      if (e.target.closest('[data-action="clear"]')) { state.sel = {}; update(); }
    });
    document.getElementById('results').addEventListener('click', onResultsClick);
    document.getElementById('results').addEventListener('scroll', onResultsScroll, true); // scroll doesn't bubble
    update();
    window.scrollTo(0, state.identifyScroll || 0);
  }

  function toggleOpt(cat, opt) {
    var arr = state.sel[cat] || (state.sel[cat] = []);
    var i = arr.indexOf(opt);
    if (i === -1) arr.push(opt); else arr.splice(i, 1);
    update();
  }

  function update() {
    // sync chips
    main.querySelectorAll('#filters .chip').forEach(function (b) {
      var on = (state.sel[b.dataset.cat] || []).indexOf(b.dataset.opt) !== -1;
      b.setAttribute('aria-pressed', String(on));
    });
    var n = activeCats().reduce(function (t, k) { return t + state.sel[k].length; }, 0);
    var toggle = main.querySelector('.filter-toggle');
    if (toggle) toggle.textContent = n ? 'Filter by what you saw (' + n + ' chosen)' : 'Filter by what you saw';
    renderResults();
  }

  function renderResults() {
    var box = document.getElementById('results');
    if (!box) return;
    var act = activeCats();
    var list = baseList();
    var scored = list.map(function (s) { return { s: s, m: misses(s, state.sel) }; });
    var exact = sortList(scored.filter(function (x) { return !x.m.length; }).map(function (x) { return x.s; }));
    var close = act.length >= 2
      ? sortList(scored.filter(function (x) { return x.m.length === 1; }).map(function (x) { return x.s; }))
      : [];
    var missOf = {};
    scored.forEach(function (x) { missOf[x.s.id] = x.m; });

    var done = document.querySelector('.filters-done');
    if (done) done.textContent = 'Show ' + exact.length + ' result' + (exact.length === 1 ? '' : 's');

    var activeChips = act.map(function (cat) {
      return state.sel[cat].map(function (opt) {
        return '<button type="button" class="chip" data-cat="' + cat + '" data-opt="' + opt + '" aria-label="Remove ' +
          esc(optLabel(cat, opt)) + '">' + esc(optLabel(cat, opt)) + '</button>';
      }).join('');
    }).join('');

    var html =
      '<div class="results-bar">' +
      '<div class="count">' + (act.length ? exact.length + ' of ' + list.length + ' triplefins match' : list.length + ' triplefins') + '</div>' +
      '<div class="results-tools">' +
      '<label for="q" class="visually-hidden">Search by name</label>' +
      '<input id="q" type="search" placeholder="Search by name" value="' + esc(state.q) + '">' +
      '<label for="rating">Show</label><select id="rating">' +
      ['all', 'Common', 'Occasional', 'Rare'].map(function (r) {
        return '<option value="' + r + '"' + (state.rating === r ? ' selected' : '') + '>' + (r === 'all' ? 'All' : r + ' only') + '</option>';
      }).join('') + '</select>' +
      '<label for="sort">Sort</label><select id="sort">' +
      '<option value="seen"' + (state.sort === 'seen' ? ' selected' : '') + '>Most often seen first</option>' +
      '<option value="name"' + (state.sort === 'name' ? ' selected' : '') + '>Name A–Z</option></select>' +
      '</div></div>' +
      (activeChips ? '<div class="active-filters" aria-label="Chosen features">' + activeChips +
        '<button type="button" class="btn-link" data-action="clear">Clear all</button></div>' : '');

    if (exact.length) {
      html += '<div class="grid">' + exact.map(function (s) { return card(s); }).join('') + '</div>';
    } else {
      html += '<div class="empty"><p><strong>No triplefin matches everything you picked.</strong></p>' + suggestion(list, act) + '</div>';
    }
    if (close.length) {
      html += '<h2 class="section-title">Close matches</h2>' +
        '<p class="section-sub">These match everything except one thing you picked – worth a look in case that detail was hard to see.</p>' +
        '<div class="grid">' + close.map(function (s) { return card(s, missOf[s.id][0]); }).join('') + '</div>';
    }
    box.innerHTML = html;

    var q = box.querySelector('#q');
    q.addEventListener('input', function () {
      state.q = q.value; var pos = q.selectionStart; renderResults();
      var nq = document.getElementById('q'); nq.focus(); nq.setSelectionRange(pos, pos);
    });
    box.querySelector('#rating').addEventListener('change', function (e) { state.rating = e.target.value; renderResults(); });
    box.querySelector('#sort').addEventListener('change', function (e) { state.sort = e.target.value; renderResults(); });
  }

  // ---------- card photo carousels ----------
  function stripIndex(strip) {
    return Math.round(strip.scrollLeft / Math.max(1, strip.clientWidth));
  }
  function syncCarousel(strip, index) {
    var media = strip.closest('.card-media');
    var imgs = strip.querySelectorAll('img');
    var i = Math.min(imgs.length - 1, Math.max(0, index == null ? stripIndex(strip) : index));
    media.querySelectorAll('.car-dots span').forEach(function (d, k) { d.classList.toggle('on', k === i); });
    var credit = media.querySelector('.card-credit');
    credit.href = '#/credits/' + imgs[i].dataset.credit;
    credit.textContent = 'Photo: ' + imgs[i].dataset.author;
  }
  function stepCarousel(btn) {
    var strip = btn.closest('.card-media').querySelector('.strip');
    var n = strip.querySelectorAll('img').length;
    var cur = strip.dataset.target != null ? Number(strip.dataset.target) : stripIndex(strip);
    var next = (cur + Number(btn.dataset.dir) + n) % n; // wrap around at the ends
    strip.dataset.target = next; // remembered so quick repeated clicks don't use a mid-animation position
    syncCarousel(strip, next);
    strip.scrollTo({ left: next * strip.clientWidth, behavior: 'smooth' });
  }
  // Swiping: update the dots and credit once the scroll settles.
  var scrollTimer = null;
  function onResultsScroll(e) {
    if (!e.target.classList || !e.target.classList.contains('strip')) return;
    var strip = e.target;
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(function () {
      var i = stripIndex(strip);
      if (strip.dataset.target != null && Number(strip.dataset.target) !== i) return; // button animation still running
      delete strip.dataset.target;
      syncCarousel(strip, i);
    }, 150);
  }

  function onResultsClick(e) {
    var car = e.target.closest('.car-btn');
    if (car) { stepCarousel(car); return; }
    var chip = e.target.closest('.active-filters .chip');
    if (chip) { toggleOpt(chip.dataset.cat, chip.dataset.opt); return; }
    if (e.target.closest('[data-action="clear"]')) { state.sel = {}; update(); return; }
    var sug = e.target.closest('[data-drop]');
    if (sug) { delete state.sel[sug.dataset.drop]; update(); }
  }

  function suggestion(list, act) {
    if (!act.length) return '<p>Try clearing the name search or the "Show" setting.</p>';
    var best = null;
    act.forEach(function (cat) {
      var sel = {}; act.forEach(function (k) { if (k !== cat) sel[k] = state.sel[k]; });
      var n = list.filter(function (s) { return !misses(s, sel).length; }).length;
      if (!best || n > best.n) best = { cat: cat, n: n };
    });
    return '<p>Try removing your choice under <strong>' + esc(catById[best.cat].label) + '</strong> – that would show ' +
      best.n + ' triplefin' + (best.n === 1 ? '' : 's') + '.</p>' +
      '<button type="button" class="btn" data-drop="' + best.cat + '">Remove "' + esc(catById[best.cat].label) + '" choices</button>';
  }

  function card(s, missCat) {
    // The card is an <article> so the photo credit and carousel buttons can sit beside the links (links can't be nested).
    var href = '#/species/' + s.id;
    var img = s.images[0];
    var media;
    if (!img) {
      media = '<a class="card-img" href="' + href + '" tabindex="-1" aria-hidden="true">' + placeholder() + '</a>';
    } else {
      var n = s.images.length;
      var strip = s.images.map(function (im, i) {
        return '<img src="' + esc(im.file) + '" loading="lazy" data-credit="' + esc(im.id) + '" data-author="' + esc(im.author) +
          '" alt="Photo ' + (i + 1) + ' of ' + n + ': ' + esc(s.common_name) + ' by ' + esc(im.author) + '">';
      }).join('');
      media = '<div class="card-media">' +
        '<a class="card-img" href="' + href + '" tabindex="-1" aria-hidden="true"><div class="strip">' + strip + '</div></a>' +
        (n > 1
          ? '<button type="button" class="car-btn car-prev" data-dir="-1" aria-label="Previous photo of ' + esc(s.common_name) + '">‹</button>' +
            '<button type="button" class="car-btn car-next" data-dir="1" aria-label="Next photo of ' + esc(s.common_name) + '">›</button>' +
            '<div class="car-dots" aria-hidden="true">' + s.images.map(function (_, i) {
              return '<span' + (i === 0 ? ' class="on"' : '') + '></span>';
            }).join('') + '</div>'
          : '') +
        '<a class="card-credit" href="#/credits/' + esc(img.id) + '" title="Photo credit and licence">Photo: ' + esc(img.author) + '</a>' +
        '</div>';
    }
    return '<article class="card">' + media + '<a class="card-link" href="' + href + '">' +
      '<div class="card-body"><div class="card-title">' + esc(s.common_name) + '</div>' +
      '<div class="card-sci">' + esc(s.scientific_name) + '</div>' +
      '<div class="card-key">' + s.key_feature + '</div>' +
      (missCat ? '<div class="card-miss">Doesn\'t usually match: ' + esc(catById[missCat].label) + '</div>' : '') +
      '<div class="card-meta">' + badge(s) + '</div></div></a></article>';
  }

  // ---------- Species page ----------
  function renderSpecies(id) {
    var s = byId[id];
    if (!s) return renderNotFound();
    setTitle(s.common_name);

    var gallery = s.images.length
      ? '<div class="gallery-main">' + imgTag(s, s.images[0], 'main-img') + '</div>' +
        '<p class="caption" id="caption">' + caption(s.images[0]) + '</p>' +
        (s.images.length > 1 ? '<div class="thumbs">' + s.images.map(function (im, i) {
          return '<button type="button" data-i="' + i + '" aria-label="Show photo ' + (i + 1) + ' of ' + s.images.length + '"' +
            (i === 0 ? ' aria-current="true"' : '') + '>' + imgTag(s, im) + '</button>';
        }).join('') + '</div>' : '')
      : '<div class="gallery-main">' + placeholder() + '</div>' +
        '<p class="caption">No photo with a confirmed licence yet.</p>';

    var names = [];
    if (s.maori_name) names.push('Māori name: <strong>' + esc(s.maori_name) + '</strong> ' + UNV);
    names.push('<span class="sci">' + esc(s.scientific_name) + '</span> ' + esc(s.authority || ''));
    if (s.other_names.length) names.push('Also known as: ' + s.other_names.map(esc).join('; '));
    if (s.old_names.length) names.push('Older scientific names: <em>' + s.old_names.map(esc).join('</em>, <em>') + '</em>');

    var facts =
      '<dl class="facts">' +
      '<dt>How often seen</dt><dd>' + badge(s) + ' ' + esc((s.inat_observations || 0).toLocaleString()) +
      ' records on iNaturalist NZ <a href="#/how-to" title="What does this mean?">(?)</a></dd>' +
      '<dt>Size</dt><dd>' + sizeText(s) + '</dd>' +
      '<dt>Depth</dt><dd>' + esc(s.depth_m) + ' m</dd>' +
      '<dt>Where in NZ</dt><dd>' + esc(s.region_text) + '</dd>' +
      '<dt>More photos</dt><dd><a href="https://www.inaturalist.nz/taxa/' + s.inat_taxon_id + '" rel="noopener" target="_blank">' +
      esc(s.common_name) + ' on iNaturalist NZ</a></dd>' +
      '</dl>';

    var feats = cats.map(function (c) {
      var vals = s.features[c.id];
      if (!vals || !vals.length) return '';
      return '<div class="feature-cat">' + esc(c.label) + '</div><ul class="feature-list">' + vals.map(function (v) {
        return '<li>' + esc(optLabel(c.id, v.id)) + (v.unverified ? ' ' + UNV : '') + '</li>';
      }).join('') + '</ul>';
    }).join('');

    var sections = s.sections.map(function (sec) {
      return '<section class="sp-section' + (sec.title === 'Look for' ? ' highlight' : '') + '"><h2>' + esc(sec.title) + '</h2>' + sec.html + '</section>';
    }).join('');

    main.innerHTML =
      '<a class="back" href="#/">← All triplefins</a>' +
      '<div class="sp-head"><h1>' + esc(s.common_name) + '</h1>' + badge(s) + '</div>' +
      '<div class="sp-names">' + names.join('<br>') + '</div>' +
      '<div class="sp-layout"><div>' + gallery +
      '<h2 class="section-title">Quick facts</h2>' + facts +
      '<section class="sp-section"><h2>Features used by the filter</h2>' + feats + '</section></div>' +
      '<div><section class="sp-section"><h2>In a nutshell</h2><p>' + s.nutshell + '</p></section>' + sections + '</div></div>';

    var thumbs = main.querySelector('.thumbs');
    if (thumbs) thumbs.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var im = s.images[+b.dataset.i];
      var main_img = main.querySelector('.main-img');
      main_img.src = im.file;
      main_img.alt = 'Photo of a ' + s.common_name + ' by ' + im.author;
      document.getElementById('caption').innerHTML = caption(im);
      thumbs.querySelectorAll('button').forEach(function (x) { x.removeAttribute('aria-current'); });
      b.setAttribute('aria-current', 'true');
    });
  }

  function caption(im) {
    var lic = im.license_url ? '<a href="' + esc(im.license_url) + '" rel="noopener license" target="_blank">' + esc(im.license) + '</a>' : esc(im.license);
    return (im.note ? '<strong>' + esc(im.note) + '.</strong> ' : '') + 'Photo: ' + esc(im.author) + ' · ' + lic + ' · <a href="' + esc(im.observation) + '" rel="noopener" target="_blank">iNaturalist observation</a>' +
      (im.place ? ' · ' + esc(im.place) : '') + (im.observed_on ? ', ' + esc(im.observed_on) : '') +
      (im.id_unverified ? '<br>The species shown in this photo still needs to be checked ' + UNV : '');
  }

  // ---------- Compare ----------
  function renderCompare(arg) {
    var ids = (arg || '').split(',').filter(function (x) { return byId[x]; }).slice(0, 3);
    if (!ids.length) ids = ['common-triplefin', 'variable-triplefin'];
    setTitle('Compare ' + ids.map(function (i) { return byId[i].common_name; }).join(' and '));
    var sorted = D.species.slice().sort(function (a, b) { return a.common_name.localeCompare(b.common_name); });
    function picker(i) {
      var cur = ids[i] || '';
      return '<label class="visually-hidden" for="pick' + i + '">Fish ' + (i + 1) + '</label><select id="pick' + i + '" data-i="' + i + '">' +
        (i === 2 ? '<option value="">+ Add a third fish</option>' : '') +
        sorted.map(function (s) { return '<option value="' + s.id + '"' + (s.id === cur ? ' selected' : '') + '>' + esc(s.common_name) + '</option>'; }).join('') +
        '</select>';
    }
    var cols = ids.map(function (id) {
      var s = byId[id];
      return '<article class="compare-col">' + cardImage(s) + '<div class="inner">' +
        '<h2><a href="#/species/' + s.id + '">' + esc(s.common_name) + '</a></h2>' +
        '<p class="card-sci">' + esc(s.scientific_name) + '</p><p>' + badge(s) + '</p>' +
        '<p><strong>Size:</strong> ' + sizeText(s) + '<br><strong>Depth:</strong> ' + esc(s.depth_m) + ' m</p>' +
        '<h3>Look for</h3><ul>' + s.look_for.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></div></article>';
    }).join('');
    main.innerHTML = '<a class="back" href="#/">← All triplefins</a><h1>Compare side by side</h1>' +
      '<div class="compare-pick">' + picker(0) + '<span>vs</span>' + picker(1) + picker(2) + '</div>' +
      '<div class="compare-grid">' + cols + '</div>';
    main.querySelectorAll('.compare-pick select').forEach(function (sel) {
      sel.addEventListener('change', function () {
        var next = ids.slice(); next[+sel.dataset.i] = sel.value;
        location.hash = '#/compare/' + next.filter(Boolean).join(',');
      });
    });
  }

  // ---------- How to use ----------
  function anatomySvg() {
    function label(x, y, tx, ty, text, anchor) {
      return '<line class="lead" x1="' + x + '" y1="' + y + '" x2="' + tx + '" y2="' + ty + '"/>' +
        '<text x="' + x + '" y="' + (y < 100 ? y - 3 : y + 11) + '" text-anchor="' + (anchor || 'middle') + '">' + text + '</text>';
    }
    return '<svg viewBox="0 0 400 225" role="img" aria-labelledby="anat-t"><title id="anat-t">Diagram of a triplefin with its fins and other features labelled</title>' +
      '<g class="hl"><use href="#fish-outline"/></g>' +
      label(36, 26, 63, 80, 'Eye tentacle') +
      label(118, 26, 124, 46, '1st dorsal fin') +
      label(200, 26, 200, 47, '2nd dorsal fin') +
      label(290, 26, 286, 61, '3rd dorsal fin') +
      label(368, 50, 368, 80, 'Tail fin') +
      label(16, 150, 38, 114, 'Snout') +
      label(40, 192, 95, 125, 'Gill cover') +
      label(100, 210, 88, 168, 'Pelvic fin') +
      label(160, 192, 126, 113, 'Pectoral (side) fin') +
      label(245, 192, 236, 156, 'Anal fin') +
      label(330, 192, 280, 110, 'Lateral line') +
      '<path d="M100 92 Q170 86 232 96 M220 114 L316 108" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="4 3" class="hl"/>' +
      '</svg>';
  }

  function renderHowTo() {
    setTitle('How to use');
    main.innerHTML = '<div class="prose">' +
      '<h1>How to use this guide</h1>' +
      '<section><h2>Identifying a triplefin</h2><ol>' +
      '<li>On the <a href="#/">Identify</a> page, pick the things you noticed – markings, colours, fins, where you were. Skip anything you\'re not sure about.</li>' +
      '<li>The list narrows to the triplefins that match. Under them, <strong>Close matches</strong> shows fish that match everything except one choice, in case that detail was hard to see.</li>' +
      '<li>Open a fish to check its <strong>Look for</strong> list and its <strong>Easily confused with</strong> list, or compare two fish side by side.</li>' +
      '</ol><div class="note"><p>Many triplefins change colour. <strong>Breeding males</strong> are often much darker or brighter than females and young fish, ' +
      'so the filter counts every look a species can have.</p></div></section>' +
      '<section><h2>Triplefin anatomy</h2><p>Triplefins are named for the <strong>three separate fins along the back</strong> (the dorsal fins). ' +
      'These are the parts this guide talks about:</p><div class="anatomy">' + anatomySvg() + '</div>' +
      '<p>"Close-up" features, such as the tentacle above the eye, are usually only visible in a sharp photo.</p></section>' +
      '<section><h2>Is it even a triplefin?</h2><p>Count the fins along the back. A triplefin has three. Fish that often get mixed up with triplefins on iNaturalist include:</p><ul>' +
      '<li><strong>Crested Blenny</strong> – one long fin along the back.</li>' +
      '<li><strong>Bullies</strong> (e.g. Common Bully, in estuaries and streams) – two fins along the back.</li>' +
      '<li><strong>Weedfishes</strong> – a tall crest-like fin on the head, then one long fin ' + UNV + '.</li>' +
      '<li><strong>Scorpionfishes and sea perch</strong> – one spiny fin along the back ' + UNV + '.</li></ul></section>' +
      '<section><h2>Why doesn\'t the colour match?</h2><p>Triplefins can change colour, and males, females and young fish of the same species often look different. ' +
      'In the <strong>breeding season</strong> males can look like a different fish altogether:</p><ul>' +
      '<li><a href="#/species/common-triplefin">Common Triplefin</a> – breeding males turn <strong>dark grey to almost black</strong>, with blackish fins.</li>' +
      '<li><a href="#/species/yellow-and-black-triplefin">Yellow-and-black Triplefin</a> – breeding males go <strong>bright yellow with a black head</strong> (about June to November).</li>' +
      '<li><a href="#/species/yaldwyns-triplefin">Yaldwyn\'s Triplefin</a> – spawning males turn <strong>bright orange-red with a grey head</strong>.</li></ul>' +
      '<p>If the colour doesn\'t fit, go by the markings, fin shapes and where you saw it. Each species page shows how its males, females and young fish look.</p></section>' +
      '<section><h2>Taking a photo you can identify from</h2><ul>' +
      '<li>Shoot from the <strong>side</strong>, so all three back fins, the tail and the head are in view.</li>' +
      '<li>Get a <strong>close-up of the head</strong> too – eye colour, head markings and the tentacle above the eye help a lot.</li>' +
      '<li>Note <strong>where</strong> you saw it (rock pool, reef wall, estuary) and roughly how deep.</li>' +
      '<li>Share it on <a href="https://www.inaturalist.nz" rel="noopener" target="_blank">iNaturalist NZ</a> so experts can confirm the ID.</li></ul></section>' +
      '<section><h2>What "Common", "Occasional" and "Rare" mean</h2><p>These ratings count how many times each fish has been photographed and recorded on ' +
      'iNaturalist NZ (snapshot ' + esc(D.inat_snapshot) + '):</p><ul>' +
      '<li>' + badge({ how_often_seen: 'Common' }) + ' 300 or more records</li>' +
      '<li>' + badge({ how_often_seen: 'Occasional' }) + ' 50 to 299 records</li>' +
      '<li>' + badge({ how_often_seen: 'Rare' }) + ' fewer than 50 records</li></ul>' +
      '<p>This shows how often people <em>record</em> a fish, not exactly how many there are. Rock-pool fish near towns get photographed far more than ' +
      'fish living in deep water or on wild, exposed coasts.</p></section>' +
      '<section><h2>Sizes</h2><p>Sizes are the largest fish measured in the main reference book, from the tip of the snout to the base of the tail – ' +
      '<strong>the tail fin is not included</strong>. Most fish you see will be smaller.</p></section>' +
      '<section><h2>What "unverified" means</h2><p>Anything marked ' + UNV + ' still needs to be confirmed – for example colours that were only described from ' +
      'preserved museum specimens, details taken from photos, or Māori names not yet checked against a trusted source.</p></section>' +
      '</div>';
  }

  // ---------- Credits ----------
  function renderCredits(focusId) {
    setTitle('Sources & credits');
    var srcs = D.sources.map(function (s) {
      var link = s.url ? ' <a href="' + esc(s.url) + '" rel="noopener" target="_blank">' + esc(s.url) + '</a>' : '';
      return '<li><strong>' + esc(s.id) + '</strong> – ' + esc(s.authors) + (s.year ? ' (' + esc(s.year) + ')' : '') + '. <em>' + esc(s.title) + '</em>' +
        (s.publisher ? '. ' + esc(s.publisher) : '') + '.' + link + ' Accessed ' + esc(s.accessed) + '.<br><span class="fhelp">Used for: ' + esc(s.used_for) + '</span></li>';
    }).join('');
    var rows = D.credits.slice().sort(function (a, b) {
      return byId[a.species_id].common_name.localeCompare(byId[b.species_id].common_name) || a.order - b.order;
    }).map(function (c) {
      return '<tr id="credit-' + esc(c.image_id) + '"' + (c.image_id === focusId ? ' class="focus" tabindex="-1"' : '') +
        '><td><img src="' + esc(c.local_file) + '" alt="" loading="lazy"></td>' +
        '<td><a href="#/species/' + c.species_id + '">' + esc(byId[c.species_id].common_name) + '</a></td>' +
        '<td>' + esc(c.author) + '</td>' +
        '<td><a href="' + esc(c.license_url) + '" rel="noopener license" target="_blank">' + esc(c.license_name) + '</a></td>' +
        '<td><a href="' + esc(c.source_page) + '" rel="noopener" target="_blank">Photo page</a><br>' +
        '<a href="' + esc(c.observation_url) + '" rel="noopener" target="_blank">Observation</a></td>' +
        '<td>' + esc(c.modifications) + '</td></tr>';
    }).join('');
    main.innerHTML = '<div class="prose"><h1>Sources &amp; credits</h1>' +
      '<section><h2>References</h2><ul>' + srcs + '</ul>' +
      '<div class="note"><p>Descriptions are written in plain language from these sources. Illustrations from Fricke (1994) are not reproduced.</p></div></section>' +
      '<section><h2>Photos</h2><p>All ' + D.credits.length + ' photos come from <a href="https://www.inaturalist.nz" rel="noopener" target="_blank">iNaturalist NZ</a> ' +
      'and are used under the Creative Commons licence chosen by each photographer. Photos marked NC may only be used non-commercially; ' +
      'photos marked SA must be shared under the same licence. Only photos with a confirmed licence are shown – fish without one show a ' +
      '"No photo yet" drawing instead.</p>' +
      '<p class="fhelp">iNaturalist does not record which version of a licence applies; the links go to the current (4.0) version.</p></section></div>' +
      '<div class="table-wrap"><table><thead><tr><th>Photo</th><th>Fish</th><th>Photographer</th><th>Licence</th><th>Source</th><th>Changes made</th></tr></thead>' +
      '<tbody>' + rows + '</tbody></table></div>';
    var row = focusId && document.getElementById('credit-' + focusId);
    if (row) {
      // Wait a frame so the row is laid out before scrolling to it.
      requestAnimationFrame(function () {
        row.scrollIntoView({ block: 'center' });
        row.focus({ preventScroll: true });
      });
    }
  }

  function renderNotFound() {
    setTitle('Not found');
    main.innerHTML = '<h1>Page not found</h1><p><a href="#/">Back to all triplefins</a></p>';
  }

  // ---------- router ----------
  var lastPage = null;
  function route() {
    var h = location.hash.replace(/^#\/?/, '');
    var parts = h.split('/');
    var page = parts[0] || 'identify';
    if (lastPage === 'identify') state.identifyScroll = window.scrollY;
    document.body.style.overflow = '';
    if (page === 'identify') renderIdentify();
    else if (page === 'species') renderSpecies(parts[1]);
    else if (page === 'compare') renderCompare(parts[1]);
    else if (page === 'how-to') renderHowTo();
    else if (page === 'credits') renderCredits(parts[1]);
    else renderNotFound();
    if (page !== 'identify' && !(page === 'credits' && parts[1])) { window.scrollTo(0, 0); main.focus({ preventScroll: true }); }
    document.querySelectorAll('.site-nav a').forEach(function (a) {
      if (a.dataset.nav === page) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    lastPage = page;
  }
  window.addEventListener('hashchange', route);
  route();
})();
