(function () {
  var D = window.SITE_DATA;
  var ALLERGENS = ['Egg', 'Milk', 'Fish', 'Shellfish', 'Wheat', 'Soy', 'Peanut', 'Coconut', 'Chicken', 'Pork', 'Beef'];
  var state = { cat: 0, avoid: [], q: '', open: null };

  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };

  function renderCats() {
    var q = state.q.trim();
    $('cats').innerHTML = D.cats.map(function (c, i) {
      var n = D.foods.filter(function (f) { return f.cat === i; }).length;
      var on = !q && state.cat === i;
      return '<button type="button" class="chip" data-cat="' + i + '" aria-pressed="' + on + '">' +
        esc(c.name) + ' <span style="opacity:.85;font-weight:600">(' + n + ')</span></button>';
    }).join('');
    $('catIntro').textContent = q ? 'Search results from all categories.' : D.cats[state.cat].intro;
  }

  function renderAvoid() {
    var html = ALLERGENS.map(function (a) {
      var on = state.avoid.indexOf(a) !== -1;
      return '<button type="button" class="chip avoid" data-avoid="' + a + '" aria-pressed="' + on + '">' +
        a + (on ? ' (avoiding)' : '') + '</button>';
    }).join('');
    if (state.avoid.length) html += '<button type="button" class="clear" data-clear="1">Clear all</button>';
    $('avoid').innerHTML = html;
  }

  function visibleFoods() {
    var q = state.q.trim().toLowerCase();
    return D.foods.map(function (f, i) { return Object.assign({ id: i }, f); }).filter(function (f) {
      if (q) {
        if ((f.name + ' ' + f.desc + ' ' + f.ing).toLowerCase().indexOf(q) === -1) return false;
      } else if (f.cat !== state.cat) return false;
      return !f.con.some(function (c) { return state.avoid.indexOf(c) !== -1; });
    });
  }

  function chips(list, cls) {
    return list.map(function (c) { return '<span class="al ' + cls + '">' + esc(c) + '</span>'; }).join('');
  }

  function card(f) {
    var open = state.open === f.id;
    var warn = f.ask.filter(function (a) { return state.avoid.indexOf(a) !== -1; });
    var h = '<article class="card' + (open ? ' open' : '') + '">';
    h += '<div class="card-img"><img src="' + esc(f.img) + '" alt="Photo of ' + esc(f.name) + '" loading="lazy"></div>';
    h += '<div class="card-body">';
    h += '<div class="row"><span class="tag">' + esc(D.cats[f.cat].full) + '</span><span class="price">' + esc(f.price) + '</span></div>';
    h += '<h3>' + esc(f.name) + '</h3><p class="desc">' + esc(f.desc) + '</p>';
    h += '<div class="al-row"><span class="al-label">Contains:</span>' +
      (f.con.length ? chips(f.con, '') : '<span class="al none">None of the listed allergens</span>') + '</div>';
    if (f.ask.length) {
      h += '<div class="al-row"><span class="al-label">May contain (varies by vendor):</span>' + chips(f.ask, 'may') + '</div>';
    }
    if (warn.length) {
      h += '<p class="warn"><strong>Ask the vendor:</strong> Recipes vary and ' + esc(warn.join(', ').toLowerCase()) + ' may be used. Check before ordering.</p>';
    }
    h += '<p class="where"><strong>Find it:</strong> ' + esc(f.where) + '</p>';
    h += '<button type="button" class="btn-details" data-open="' + f.id + '" aria-expanded="' + open + '">' + (open ? 'Hide details' : 'View details') + '</button>';
    if (open) {
      h += '<div class="details">';
      h += '<section aria-label="How it is cooked"><h4>How it\'s cooked</h4><ol>' +
        f.steps.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol></section>';
      h += '<section aria-label="Ingredients and price"><h4>What\'s in it</h4><p>' + esc(f.ing) + '</p>' +
        '<h4 class="spaced">Estimated price</h4><p>' + esc(f.price) + '. Prices vary by vendor, place and portion.</p></section>';
      h += '<section aria-label="Allergen information"><h4>Allergen information</h4>' +
        '<p><strong>Contains:</strong> ' + (f.con.length ? esc(f.con.join(', ')) : 'none of the listed allergens') + '.</p>' +
        '<p><strong>May contain:</strong> ' + (f.ask.length ? esc(f.ask.join(', ')) + ' (depends on the vendor and recipe)' : 'nothing else expected') + '.</p>' +
        '<p class="small">Street stalls often share oil, grills and utensils, so traces of other foods are possible. If you have a serious allergy, tell the vendor before ordering.</p></section>';
      h += '</div>';
    }
    h += '</div></article>';
    return h;
  }

  function renderFoods() {
    var list = visibleFoods();
    $('grid').innerHTML = list.map(card).join('');
    $('count').textContent = 'Showing ' + list.length + ' ' + (list.length === 1 ? 'item' : 'items');
    $('empty').hidden = list.length !== 0;
  }

  function renderPlaces() {
    $('placeGrid').innerHTML = D.places.map(function (p) {
      return '<article class="place"><p class="area">' + esc(p.area) + '</p><h3>' + esc(p.name) + '</h3>' +
        '<p><strong>Best for:</strong> ' + esc(p.best) + '</p><p><strong>Best time:</strong> ' + esc(p.time) + '</p>' +
        '<a href="' + esc(p.href) + '" target="_blank" rel="noopener">Open in Google Maps (new tab)</a></article>';
    }).join('');
  }

  function renderAll() { renderCats(); renderAvoid(); renderFoods(); }

  document.addEventListener('click', function (e) {
    var t = e.target.closest('button');
    if (!t) return;
    if (t.hasAttribute('data-cat')) {
      state.cat = +t.getAttribute('data-cat'); state.q = ''; state.open = null; $('q').value = '';
      renderAll();
    } else if (t.hasAttribute('data-avoid')) {
      var a = t.getAttribute('data-avoid'), i = state.avoid.indexOf(a);
      if (i === -1) state.avoid.push(a); else state.avoid.splice(i, 1);
      renderAvoid(); renderFoods();
    } else if (t.hasAttribute('data-clear')) {
      state.avoid = []; renderAvoid(); renderFoods();
    } else if (t.hasAttribute('data-open')) {
      var id = +t.getAttribute('data-open');
      state.open = state.open === id ? null : id;
      renderFoods();
      var b = document.querySelector('[data-open="' + id + '"]');
      if (b) b.focus();
    }
  });

  $('q').addEventListener('input', function (e) {
    state.q = e.target.value; state.open = null; renderCats(); renderFoods();
  });

  renderAll();
  renderPlaces();
})();
