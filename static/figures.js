/* Charts for the Results section.
   Every number comes from the paper's tables; nothing here is fitted or simulated. */
(function () {
  'use strict';

  const SVG = 'http://www.w3.org/2000/svg';
  const $ = id => document.getElementById(id);

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function svg(tag, attrs) {
    const node = document.createElementNS(SVG, tag);
    for (const key in attrs) node.setAttribute(key, attrs[key]);
    return node;
  }

  /* One shared tooltip. Values are also printed on the marks, so it only adds context. */
  const tip = el('div', 'chart-tip');
  tip.hidden = true;
  tip.setAttribute('role', 'tooltip');
  document.body.append(tip);

  function showTip(target, lines) {
    tip.replaceChildren(...lines.map((line, index) => el(index ? 'span' : 'strong', '', line)));
    tip.hidden = false;
    const box = target.getBoundingClientRect();
    const width = tip.offsetWidth;
    const left = Math.max(8, Math.min(window.innerWidth - width - 8, box.left + box.width / 2 - width / 2));
    const above = box.top - tip.offsetHeight - 8;
    tip.style.left = `${left + window.scrollX}px`;
    tip.style.top = `${(above < 8 ? box.bottom + 8 : above) + window.scrollY}px`;
  }

  function attachTip(node, lines) {
    node.tabIndex = 0;
    node.addEventListener('pointerenter', () => showTip(node, lines()));
    node.addEventListener('pointerleave', () => { tip.hidden = true; });
    node.addEventListener('focus', () => showTip(node, lines()));
    node.addEventListener('blur', () => { tip.hidden = true; });
  }

  const RANKS = [['first', '1st', 'Best in this chart'], ['second', '2nd', 'Second best in this chart']];

  /* Horizontal bars from a zero baseline: one metric, one row per model. Higher is better in every panel; the best and
     second-best values are coloured and tagged, whichever model they belong to. */
  function barPanel(spec) {
    const figure = el('figure', 'bars');
    const caption = el('figcaption');
    caption.append(el('strong', '', spec.title));
    if (spec.context) caption.append(el('span', 'bars-context', spec.context));
    caption.append(el('span', 'bars-direction', 'higher is better'));
    figure.append(caption);
    const values = spec.rows.map(row => row.value);
    const max = Math.max(...values);
    const list = el('div', 'bars-rows');
    list.setAttribute('role', 'list');
    for (const row of spec.rows) {
      const shown = row.text || row.value.toFixed(spec.digits);
      const rank = RANKS[values.filter(value => value > row.value).length];   // best, second best; tied values share a rank
      const line = el('div', `bar-row is-${row.kind || 'base'}${rank ? ' is-' + rank[0] : ''}`);
      line.setAttribute('role', 'listitem');
      line.setAttribute('aria-label', `${row.label}${row.sub ? ', ' + row.sub : ''}: ${shown}${spec.unit || ''}${rank ? ', ' + rank[2].toLowerCase() : ''}`);
      const label = el('span', 'bar-label', row.label);
      if (row.sub) label.append(el('small', '', row.sub));
      const track = el('span', 'bar-track');
      const fill = el('span', 'bar-fill');
      fill.style.setProperty('--v', String(Math.max(0, row.value / max)));
      track.append(fill, el('span', 'bar-value', shown));
      if (rank) track.append(el('span', 'bar-rank', rank[1]));
      line.append(label, track);
      attachTip(line, () => [
        row.label + (row.sub ? ` · ${row.sub}` : ''),
        `${spec.title}${spec.context ? ' (' + spec.context + ')' : ''}: ${shown}${spec.unit || ''}`,
        row.note || '',
        rank ? rank[2] : ''
      ].filter(Boolean));
      list.append(line);
    }
    figure.append(list);
    return figure;
  }

  function legend(items) {
    const list = el('ul', 'chart-legend');
    for (const [kind, text] of items) {
      const item = el('li', '', text);
      item.prepend(el('i', `swatch is-${kind}`));
      list.append(item);
    }
    return list;
  }

  function mount(id, ...nodes) {
    const host = $(id);
    if (host) host.replaceChildren(...nodes);
    return host;
  }

  /* ---------- Results: Table 6 and the average-rank table ---------- */

  /* The bar charts show one higher-is-better metric per task, the same three as the Stage 2 video; dynamic-scene cameras
     are left to the spider chart and the table, which use all eight columns. */
  const HEADLINE = [1, 6, 8];          // static-camera AUC@3, depth δ₁.₂₅, geometry F@5%
  const METRICS = [
    { column: 1, group: 'Static camera', title: 'AUC@3', digits: 2, unit: '%' },
    { column: 2, group: 'Static camera', title: 'AUC@30', digits: 2, unit: '%' },
    { column: 3, group: 'Dynamic camera', title: 'AUC@3', digits: 2, unit: '%' },
    { column: 4, group: 'Dynamic camera', title: 'AUC@30', digits: 2, unit: '%' },
    { column: 5, group: 'Depth', title: 'AbsRel', digits: 4, lowerBetter: true },
    { column: 6, group: 'Depth', title: 'δ₁.₂₅', digits: 2, unit: '%' },
    { column: 7, group: 'Geometry', title: 'MSE', digits: 4, lowerBetter: true },
    { column: 8, group: 'Geometry', title: 'F@5%', digits: 2, unit: '%' }
  ];

  function modelRows(table) {
    const rows = table.rows.map(row => ({ name: row.name.replace(' (Ours)', ''), data: row.values[0], ours: !!row.ours, concurrent: !!row.concurrent, values: row.values }));
    return rows.filter(row => row.ours).concat(rows.filter(row => !row.ours));   // OpenVGL first, then the table's order
  }

  /* Every method in the paper's table now has a sequence count; "Unknown" is still handled in case one is missing. */
  const counted = row => row.data !== 'Unknown';
  const labelNote = row => (counted(row) ? `${row.data} 3D-labeled training sequences` : 'Number of 3D-labeled training sequences not reported')
    + (row.concurrent ? ' · concurrent work' : '');

  function resultBars(table) {
    const rows = modelRows(table);
    rows.push(rows.shift());                                  // the nine baselines by 3D-label count, OpenVGL last
    const wrap = el('div', 'bars-ranked');
    const grid = el('div', 'bars-grid bars-grid-3 bars-results');
    for (const metric of METRICS.filter(metric => HEADLINE.includes(metric.column))) {
      grid.append(barPanel({
        title: `${metric.group} · ${metric.title}`, digits: metric.digits, unit: metric.unit,
        rows: rows.map(row => ({ label: row.name, sub: row.data, kind: row.ours ? 'ours' : 'base', value: Number(row.values[metric.column]), text: row.values[metric.column],
          note: labelNote(row) }))
      }));
    }
    wrap.append(legend([['first', 'Best'], ['second', 'Second best'], ['rest', 'Others']]), grid);
    return wrap;
  }

  /* Spider chart of average rank (1 = best, drawn at the rim). OpenVGL against one baseline at a time. */
  function rankRadar(table) {
    const rows = modelRows(table);
    const ours = rows[0];
    const others = rows.slice(1);
    const worst = Math.ceil(Math.max(...rows.flatMap(row => row.values.slice(1).map(Number))));
    const size = 440, centre = size / 2, radius = 150;
    const point = (axis, rank) => {
      const angle = -Math.PI / 2 + axis * 2 * Math.PI / METRICS.length;
      const r = radius * (worst - rank) / (worst - 1);
      return [centre + r * Math.cos(angle), centre + r * Math.sin(angle)];
    };
    const path = row => METRICS.map((metric, axis) => point(axis, Number(row.values[metric.column])).map(v => v.toFixed(1)).join(',')).join(' ');
    const wrap = el('div', 'radar');
    const chart = svg('svg', { viewBox: `-64 -4 ${size + 128} ${size + 8}`, class: 'radar-svg', role: 'img' });
    for (let rank = 1; rank <= worst; rank++) {
      chart.append(svg('polygon', { class: 'radar-ring', points: METRICS.map((_, axis) => point(axis, rank).map(v => v.toFixed(1)).join(',')).join(' ') }));
      if (rank < worst) {
        const [x, y] = point(0, rank);
        const tick = svg('text', { class: 'radar-tick', x: x + 5, y: y + 4 });
        tick.textContent = rank === 1 ? '1st' : String(rank);
        chart.append(tick);
      }
    }
    METRICS.forEach((metric, axis) => {
      const [x, y] = point(axis, 1);
      chart.append(svg('line', { class: 'radar-spoke', x1: centre, y1: centre, x2: x, y2: y }));
      const angle = -Math.PI / 2 + axis * 2 * Math.PI / METRICS.length;
      const lx = centre + (radius + 16) * Math.cos(angle), ly = centre + (radius + 16) * Math.sin(angle);
      const anchor = Math.abs(Math.cos(angle)) < 0.2 ? 'middle' : Math.cos(angle) > 0 ? 'start' : 'end';
      const label = svg('text', { class: 'radar-axis', x: lx, y: ly + (Math.sin(angle) > 0.5 ? 12 : Math.sin(angle) < -0.5 ? -14 : -4), 'text-anchor': anchor });
      const first = svg('tspan', { x: lx });
      first.textContent = metric.group;
      const second = svg('tspan', { x: lx, dy: 15, class: 'radar-axis-metric' });
      second.textContent = metric.title;
      label.append(first, second);
      chart.append(label);
    });
    const context = svg('g', { class: 'radar-context' });
    const shapes = new Map();
    for (const row of others) {
      const shape = svg('polygon', { class: 'radar-shape', points: path(row) });
      shapes.set(row.name, shape);
      context.append(shape);
    }
    const oursShape = svg('polygon', { class: 'radar-shape is-ours', points: path(ours) });
    const dots = svg('g', {});
    chart.append(context, oursShape, dots);

    const side = el('div', 'radar-side');
    side.append(el('p', 'radar-prompt', 'Compare OpenVGL with'));
    const chips = el('div', 'radar-chips');
    chips.setAttribute('role', 'group');
    chips.setAttribute('aria-label', 'Baseline to compare');
    const key = el('ul', 'chart-legend radar-key');
    const readout = el('p', 'radar-readout');

    function select(name) {
      const picked = others.find(row => row.name === name);
      for (const [other, shape] of shapes) shape.classList.toggle('is-picked', other === name);
      context.append(shapes.get(name));                       // draw the picked baseline above the other outlines
      [...chips.children].forEach(chip => chip.setAttribute('aria-pressed', String(chip.dataset.name === name)));
      dots.replaceChildren();
      for (const [row, cls] of [[picked, 'is-picked'], [ours, 'is-ours']]) {
        METRICS.forEach((metric, axis) => {
          const rank = Number(row.values[metric.column]);
          const [x, y] = point(axis, rank);
          const dot = svg('circle', { class: `radar-dot ${cls}`, cx: x.toFixed(1), cy: y.toFixed(1), r: 4.5 });
          attachTip(dot, () => [row.name, `${metric.group} ${metric.title}: average rank ${rank.toFixed(2)}`]);
          dots.append(dot);
        });
      }
      const wins = METRICS.filter(metric => Number(ours.values[metric.column]) < Number(picked.values[metric.column])).length;
      const ties = METRICS.filter(metric => Number(ours.values[metric.column]) === Number(picked.values[metric.column])).length;
      key.replaceChildren();
      for (const [kind, text] of [['ours', `OpenVGL · ${ours.data} 3D-labeled sequences`], ['picked', `${picked.name} · ${counted(picked) ? picked.data : 'count not reported'}`], ['context', 'Other baselines']]) {
        const item = el('li', '', text);
        item.prepend(el('i', `swatch is-${kind}`));
        key.append(item);
      }
      readout.textContent = `OpenVGL ranks better on ${wins} of ${METRICS.length} metrics${ties ? ` and ties on ${ties}` : ''}, with ${ours.data} 3D-labeled sequences`
        + (counted(picked) ? ` against ${picked.data}.` : `. ${picked.name} does not report its count.`);
      chart.setAttribute('aria-label', `Average rank across datasets on eight metrics. ${readout.textContent}`);
    }

    for (const row of others) {
      const chip = el('button', 'radar-chip', row.name);
      chip.type = 'button';
      chip.dataset.name = row.name;
      chip.append(el('small', '', row.data));
      chip.addEventListener('click', () => select(row.name));
      chips.append(chip);
    }
    side.append(chips, key, readout);
    wrap.append(chart, side);
    select((others.filter(row => !row.concurrent).pop() || others[others.length - 1]).name);   // start against the baseline with the most 3D labels
    return wrap;
  }

  /* ---------- Mount ---------- */


  const tables = window.OPENVGL_CONTENT && window.OPENVGL_CONTENT.tables;
  if (tables) {
    mount('fig-results', resultBars(tables.geometry));
    mount('fig-rankings', rankRadar(tables.rankings));
  }
}());
