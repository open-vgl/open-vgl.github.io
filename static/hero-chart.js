/* Hero chart: camera pose accuracy vs. number of 3D-labeled training sequences.
   Reads the numbers from the main results table in content.js so the two never drift apart. */
(function () {
  'use strict';

  const root = document.getElementById('hero-chart');
  const table = window.OPENVGL_CONTENT && window.OPENVGL_CONTENT.tables && window.OPENVGL_CONTENT.tables.geometry;
  if (!root || !table) return;

  const SVG = 'http://www.w3.org/2000/svg';
  const CLASSES = {
    full: 'Open data & training',
    data: 'Open data',
    none: 'Not fully open'
  };
  /* Where each label sits relative to its marker. "narrow" applies below 520px. */
  const PLACEMENT = {
    'OpenVGL (Ours)': { wide: 'right', narrow: 'right' },
    'MapAnything': { wide: 'above', narrow: 'above' },
    'CUT3R': { wide: 'right', narrow: 'right' },
    'VGGT': { wide: 'left', narrow: 'left' },
    'π³': { wide: 'left', narrow: 'left' },
    'Flow3r': { wide: 'left', narrow: 'left' },
    'DA3-Giant': { wide: 'above', narrow: 'above' },
    'VGGT-Ω': { wide: 'above', narrow: 'above' }
  };
  const X_DOMAIN = [Math.log10(30000), Math.log10(6500000)];
  const Y_DOMAIN = [0, 70];
  const Y_TICKS = [0, 20, 40, 60];

  function parseCount(label) {
    const match = /([\d.]+)\s*([KM])/.exec(label);
    if (!match) return NaN;
    return Number(match[1]) * (match[2] === 'M' ? 1e6 : 1e3);
  }

  const points = table.rows.map(row => ({
    name: row.name,
    short: row.name.replace(' (Ours)', ''),
    ours: Boolean(row.ours),
    open: CLASSES[row.open] ? row.open : 'none',
    seqLabel: row.values[0],
    seq: parseCount(row.values[0]),
    auc: Number(row.values[1])
  })).filter(point => Number.isFinite(point.seq) && Number.isFinite(point.auc));

  const ours = points.find(point => point.ours);
  if (!ours) return;
  const largest = points.reduce((a, b) => (b.seq > a.seq ? b : a));

  function node(name, attrs, text) {
    const el = document.createElementNS(SVG, name);
    for (const key in attrs) el.setAttribute(key, attrs[key]);
    if (text !== undefined) el.textContent = text;
    return el;
  }

  function marker(point, x, y) {
    const size = point.ours ? 9 : 6.5;
    if (point.open === 'full') {
      return node('path', { class: 'hc-marker', d: `M${x} ${y - size}L${x + size} ${y}L${x} ${y + size}L${x - size} ${y}Z` });
    }
    if (point.open === 'data') {
      return node('rect', { class: 'hc-marker', x: x - 5.5, y: y - 5.5, width: 11, height: 11 });
    }
    return node('circle', { class: 'hc-marker', cx: x, cy: y, r: 4 });
  }

  function ratioText(point) {
    const ratio = point.seq / ours.seq;
    const rounded = ratio >= 10 ? Math.round(ratio) : Math.round(ratio * 10) / 10;
    return `${point.seqLabel.startsWith('≥') ? '≥' : ''}${rounded}× the 3D labels of OpenVGL`;
  }

  const tip = document.createElement('div');
  tip.className = 'hc-tip';
  tip.hidden = true;
  tip.setAttribute('role', 'status');

  function showTip(point, x, y, group) {
    tip.textContent = '';
    const title = document.createElement('strong');
    title.textContent = point.name;
    const list = document.createElement('dl');
    const rows = [
      ['Mean AUC@3', point.auc.toFixed(2)],
      ['3D-labeled sequences', point.seqLabel],
      ['Openness', CLASSES[point.open]]
    ];
    for (const [term, value] of rows) {
      const dt = document.createElement('dt');
      dt.textContent = term;
      const dd = document.createElement('dd');
      dd.textContent = value;
      list.append(dt, dd);
    }
    tip.append(title, list);
    if (!point.ours) {
      const note = document.createElement('p');
      note.textContent = ratioText(point);
      tip.append(note);
    }
    tip.hidden = false;
    const width = root.clientWidth;
    const half = tip.offsetWidth / 2;
    const left = Math.min(Math.max(x, half + 6), width - half - 6);
    const above = y - tip.offsetHeight - 16 >= 0;
    tip.style.left = `${left}px`;
    tip.style.top = `${above ? y - tip.offsetHeight - 16 : y + 18}px`;
    root.querySelectorAll('.hc-point.is-active').forEach(el => el.classList.remove('is-active'));
    group.classList.add('is-active');
  }

  function hideTip() {
    tip.hidden = true;
    root.querySelectorAll('.hc-point.is-active').forEach(el => el.classList.remove('is-active'));
  }

  let lastWidth = 0;

  function render() {
    const width = Math.round(root.clientWidth);
    if (!width || width === lastWidth) return;
    lastWidth = width;
    const narrow = width < 520;
    const height = narrow ? 380 : Math.round(Math.min(440, Math.max(380, width * 0.5)));
    const margin = { top: 44, right: narrow ? 14 : 22, bottom: 56, left: narrow ? 44 : 58 };
    const plotW = width - margin.left - margin.right;
    const plotH = height - margin.top - margin.bottom;
    const x = seq => margin.left + (Math.log10(seq) - X_DOMAIN[0]) / (X_DOMAIN[1] - X_DOMAIN[0]) * plotW;
    const y = value => margin.top + (1 - (value - Y_DOMAIN[0]) / (Y_DOMAIN[1] - Y_DOMAIN[0])) * plotH;
    const base = y(0);

    const svg = node('svg', {
      class: 'hc-svg', width, height, viewBox: `0 0 ${width} ${height}`, role: 'group',
      'aria-label': `Camera pose accuracy against the number of 3D-labeled training sequences for ${points.length} models. ` +
        `OpenVGL reaches ${ours.auc.toFixed(2)} mean AUC@3 with ${ours.seqLabel} sequences; ` +
        `${largest.short} reaches ${largest.auc.toFixed(2)} with ${largest.seqLabel}.`
    });

    /* Grid and axes */
    for (const tick of Y_TICKS) {
      svg.append(node('line', { class: tick ? 'hc-grid' : 'hc-axis', x1: margin.left, x2: width - margin.right, y1: y(tick), y2: y(tick) }));
      svg.append(node('text', { class: 'hc-tick', x: margin.left - 10, y: y(tick) + 4, 'text-anchor': 'end' }, String(tick)));
    }
    const xTicks = narrow ? [['50K', 5e4], ['100K', 1e5], ['1M', 1e6], ['4M', 4e6]] : [['50K', 5e4], ['100K', 1e5], ['500K', 5e5], ['1M', 1e6], ['4M', 4e6]];
    for (const [label, value] of xTicks) {
      const isOurs = value === ours.seq;
      svg.append(node('line', { class: 'hc-axis', x1: x(value), x2: x(value), y1: base, y2: base + 6 }));
      svg.append(node('text', { class: `hc-tick${isOurs ? ' hc-tick-ours' : ''}`, x: x(value), y: base + 22, 'text-anchor': 'middle' }, label));
    }
    svg.append(node('text', { class: 'hc-axis-title', x: margin.left + plotW / 2, y: height - 8, 'text-anchor': 'middle' },
      narrow ? '3D-labeled training sequences (log)' : '3D-labeled training sequences (log scale)'));
    const yTitleX = narrow ? 12 : 16;
    svg.append(node('text', {
      class: 'hc-axis-title', x: yTitleX, y: margin.top + plotH / 2, 'text-anchor': 'middle',
      transform: `rotate(-90 ${yTitleX} ${margin.top + plotH / 2})`
    }, narrow ? 'Camera pose, mean AUC@3 (%) ↑' : 'Camera pose estimation, mean AUC@3 (%) ↑'));

    /* "N× fewer 3D labels" bracket from OpenVGL to the most label-hungry model */
    const bracketY = margin.top - 22;
    const x0 = x(ours.seq);
    const x1 = x(largest.seq);
    svg.append(node('line', { class: 'hc-bracket-drop', x1: x0, x2: x0, y1: bracketY, y2: y(ours.auc) - 14 }));
    svg.append(node('line', { class: 'hc-bracket-drop', x1: x1, x2: x1, y1: bracketY, y2: y(largest.auc) - 26 }));
    svg.append(node('path', {
      class: 'hc-bracket',
      d: `M${x0 + 7} ${bracketY - 4}L${x0 + 1} ${bracketY}L${x0 + 7} ${bracketY + 4}M${x0 + 1} ${bracketY}H${x1 - 1}M${x1 - 7} ${bracketY - 4}L${x1 - 1} ${bracketY}L${x1 - 7} ${bracketY + 4}`
    }));
    svg.append(node('text', { class: 'hc-bracket-label', x: (x0 + x1) / 2, y: bracketY - 8, 'text-anchor': 'middle' },
      `${Math.round(largest.seq / ours.seq)}× fewer 3D labels`));

    /* Stems first, so every marker and label sits on top of every stem */
    const stems = node('g', { 'aria-hidden': 'true' });
    for (const point of points) {
      stems.append(node('line', { class: `hc-stem${point.ours ? ' hc-stem-ours' : ''}`, x1: x(point.seq), x2: x(point.seq), y1: y(point.auc), y2: base }));
    }
    svg.append(stems);

    const order = points.filter(point => !point.ours).concat(ours);
    for (const point of order) {
      const px = x(point.seq);
      const py = y(point.auc);
      const group = node('g', {
        class: `hc-point hc-${point.open}${point.ours ? ' hc-ours' : ''}`, tabindex: '0', role: 'img',
        'aria-label': `${point.name}: mean AUC@3 ${point.auc.toFixed(2)}, ${point.seqLabel} 3D-labeled sequences, ${CLASSES[point.open].toLowerCase()}.`
      });
      group.append(marker(point, px, py));

      const place = (PLACEMENT[point.name] || { wide: 'right', narrow: 'right' })[narrow ? 'narrow' : 'wide'];
      const gap = point.ours ? 15 : 10;
      const attrs = place === 'left' ? { x: px - gap, y: py + 4, 'text-anchor': 'end' }
        : place === 'above' ? { x: px, y: py - gap - 2, 'text-anchor': 'middle' }
        : { x: px + gap, y: py + (point.ours ? 5 : 4), 'text-anchor': 'start' };
      attrs.class = 'hc-label';
      const label = node('text', attrs);
      label.append(node('tspan', { class: 'hc-label-name' }, point.short));
      if (!narrow || point.ours) label.append(node('tspan', { class: 'hc-label-value', dx: 6 }, point.auc.toFixed(2)));
      group.append(label);
      group.append(node('circle', { class: 'hc-hit', cx: px, cy: py, r: 16 }));

      const show = () => showTip(point, px, py, group);
      group.addEventListener('pointerenter', show);
      group.addEventListener('pointerleave', hideTip);
      group.addEventListener('focus', show);
      group.addEventListener('blur', hideTip);
      group.addEventListener('click', show);
      svg.append(group);
    }

    hideTip();
    root.textContent = '';
    root.append(svg, tip);
  }

  document.addEventListener('keydown', event => { if (event.key === 'Escape') hideTip(); });
  render();
  if ('ResizeObserver' in window) {
    let frame = 0;
    new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(render);
    }).observe(root);
  } else {
    window.addEventListener('resize', render);
  }
}());
