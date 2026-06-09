/* ============================================================
   OWLCP — SEM Path Diagram Visualizer
   Interactive SVG structural model with 9 latent constructs
   ============================================================ */

const SEMVisualizer = (() => {
  let currentResults = null;

  // ============================================================
  // LAYOUT CONFIGURATION
  // ============================================================

  const SVG_WIDTH = 1100;
  const SVG_HEIGHT = 720;

  // Positions for 9 latent constructs in a structured layout
  // Left column: 8 exogenous constructs, Right: BI (endogenous)
  const LAYOUT = {
    PE:  { x: 140, y: 60,  col: 'left' },
    EE:  { x: 140, y: 150, col: 'left' },
    SI:  { x: 140, y: 240, col: 'left' },
    FC:  { x: 140, y: 330, col: 'left' },
    HM:  { x: 140, y: 420, col: 'left' },
    PV:  { x: 140, y: 510, col: 'left' },
    HT:  { x: 140, y: 600, col: 'left' },
    SRE: { x: 140, y: 690, col: 'left' },
    BI:  { x: 850, y: 360, col: 'right' },
  };

  // Colors for constructs
  const COLORS = {
    PE: '#10b981', EE: '#06d6a0', SI: '#3b82f6', FC: '#8b5cf6',
    HM: '#f59e0b', PV: '#ec4899', HT: '#f97316', SRE: '#14b8a6', BI: '#6366f1',
  };

  // ============================================================
  // SVG BUILDER
  // ============================================================

  function render(results) {
    currentResults = results;
    if (!results) return;

    const container = document.getElementById('path-diagram-container');
    const loading = document.getElementById('path-diagram-loading');
    if (loading) loading.remove();

    const svg = createSVG(results);
    container.innerHTML = '';
    container.appendChild(svg);
  }

  function createSVG(results) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', SVG_WIDTH);
    svg.setAttribute('height', SVG_HEIGHT);
    svg.setAttribute('viewBox', `0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`);
    svg.setAttribute('id', 'sem-path-svg');
    svg.style.fontFamily = "'Inter', sans-serif";

    // Defs: markers, gradients, filters
    const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');

    // Arrowhead marker
    const marker = createArrowMarker('arrow-green', '#10b981');
    const markerGrey = createArrowMarker('arrow-grey', '#64748b');
    defs.appendChild(marker);
    defs.appendChild(markerGrey);

    // Glow filter
    const filter = document.createElementNS('http://www.w3.org/2000/svg', 'filter');
    filter.setAttribute('id', 'glow');
    filter.innerHTML = `
      <feGaussianBlur stdDeviation="3" result="blur"/>
      <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
    `;
    defs.appendChild(filter);
    svg.appendChild(defs);

    // Background
    const bg = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    bg.setAttribute('width', SVG_WIDTH);
    bg.setAttribute('height', SVG_HEIGHT);
    bg.setAttribute('fill', 'transparent');
    svg.appendChild(bg);

    // Title
    const title = createText('Structural Path Model — 9 Latent Constructs → Behavioral Intention', SVG_WIDTH / 2, 25, 13, '#94a3b8', 'middle', '600');
    svg.appendChild(title);

    // Draw paths first (behind nodes)
    if (results.pathCoefficients) {
      results.pathCoefficients.forEach(path => {
        const fromPos = LAYOUT[path.from];
        const toPos = LAYOUT[path.to];
        if (fromPos && toPos) {
          const pathGroup = drawPath(fromPos, toPos, path);
          svg.appendChild(pathGroup);
        }
      });
    }

    // Draw observed variable indicators
    results.constructs.forEach(construct => {
      const pos = LAYOUT[construct.key];
      if (!pos) return;
      const ca = results.constructAnalyses.find(c => c.key === construct.key);
      drawIndicators(svg, construct, pos, ca);
    });

    // Draw latent construct nodes
    results.constructs.forEach(construct => {
      const pos = LAYOUT[construct.key];
      if (!pos) return;
      const ca = results.constructAnalyses.find(c => c.key === construct.key);
      const node = drawLatentNode(construct, pos, ca);
      svg.appendChild(node);
    });

    // Legend
    drawLegend(svg);

    return svg;
  }

  function createArrowMarker(id, color) {
    const marker = document.createElementNS('http://www.w3.org/2000/svg', 'marker');
    marker.setAttribute('id', id);
    marker.setAttribute('viewBox', '0 0 10 10');
    marker.setAttribute('refX', '10');
    marker.setAttribute('refY', '5');
    marker.setAttribute('markerWidth', '8');
    marker.setAttribute('markerHeight', '8');
    marker.setAttribute('orient', 'auto-start-reverse');
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', 'M 0 0 L 10 5 L 0 10 z');
    path.setAttribute('fill', color);
    marker.appendChild(path);
    return marker;
  }

  function drawLatentNode(construct, pos, ca) {
    const group = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    group.classList.add('latent-node');
    group.setAttribute('data-construct', construct.key);

    const color = COLORS[construct.key] || '#10b981';

    // Ellipse
    const ellipse = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
    ellipse.setAttribute('cx', pos.x);
    ellipse.setAttribute('cy', pos.y);
    ellipse.setAttribute('rx', 65);
    ellipse.setAttribute('ry', 30);
    ellipse.setAttribute('fill', hexToRGBA(color, 0.12));
    ellipse.setAttribute('stroke', color);
    ellipse.setAttribute('stroke-width', '2');
    group.appendChild(ellipse);

    // Construct label
    const label = createText(construct.key, pos.x, pos.y - 6, 14, '#f1f5f9', 'middle', '700');
    group.appendChild(label);

    // AVE & CR below label
    if (ca) {
      const stats = createText(`AVE=${ca.ave.toFixed(2)} CR=${ca.cr.toFixed(2)}`, pos.x, pos.y + 12, 8, '#94a3b8', 'middle', '400');
      group.appendChild(stats);
    }

    // Hover interaction
    group.addEventListener('mouseenter', () => {
      ellipse.setAttribute('filter', 'url(#glow)');
      ellipse.setAttribute('stroke-width', '3');
      showTooltip(construct, ca, pos);
    });
    group.addEventListener('mouseleave', () => {
      ellipse.removeAttribute('filter');
      ellipse.setAttribute('stroke-width', '2');
      hideTooltip();
    });

    return group;
  }

  function drawIndicators(svg, construct, pos, ca) {
    const items = construct.items;
    const isRight = pos.col === 'right';
    const indicatorX = isRight ? pos.x + 130 : pos.x - 130;
    const spacing = Math.min(20, 60 / items.length);
    const startY = pos.y - ((items.length - 1) * spacing) / 2;

    items.forEach((itemId, idx) => {
      const iy = startY + idx * spacing;
      const loading = ca ? ca.loadings[idx] : 0;

      // Rectangle indicator
      const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
      const rw = 40, rh = 16;
      rect.setAttribute('x', indicatorX - rw / 2);
      rect.setAttribute('y', iy - rh / 2);
      rect.setAttribute('width', rw);
      rect.setAttribute('height', rh);
      rect.setAttribute('rx', 3);
      rect.setAttribute('fill', 'rgba(255,255,255,0.04)');
      rect.setAttribute('stroke', 'rgba(255,255,255,0.12)');
      rect.setAttribute('stroke-width', '1');
      svg.appendChild(rect);

      // Item label
      const itemLabel = createText(itemId, indicatorX, iy + 4, 7, '#64748b', 'middle', '500');
      svg.appendChild(itemLabel);

      // Connecting line with loading
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line.setAttribute('x1', isRight ? indicatorX - rw / 2 : indicatorX + rw / 2);
      line.setAttribute('y1', iy);
      line.setAttribute('x2', isRight ? pos.x + 65 : pos.x - 65);
      line.setAttribute('y2', pos.y);
      line.setAttribute('stroke', loading >= 0.5 ? 'rgba(16,185,129,0.3)' : 'rgba(239,68,68,0.3)');
      line.setAttribute('stroke-width', '1');
      svg.appendChild(line);

      // Loading value
      const midX = ((isRight ? indicatorX - rw / 2 : indicatorX + rw / 2) + (isRight ? pos.x + 65 : pos.x - 65)) / 2;
      const midY = (iy + pos.y) / 2;
      if (loading > 0) {
        const loadLabel = createText(`λ=${loading.toFixed(2)}`, midX, midY - 3, 6.5, loading >= 0.5 ? '#34d399' : '#f87171', 'middle', '500');
        svg.appendChild(loadLabel);
      }
    });
  }

  function drawPath(fromPos, toPos, pathData) {
    const group = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    const color = pathData.significant ? '#10b981' : '#475569';
    const markerRef = pathData.significant ? 'url(#arrow-green)' : 'url(#arrow-grey)';

    // Curved path from right edge of source to left edge of target
    const x1 = fromPos.x + 65;
    const y1 = fromPos.y;
    const x2 = toPos.x - 65;
    const y2 = toPos.y;

    const cx1 = x1 + (x2 - x1) * 0.4;
    const cx2 = x1 + (x2 - x1) * 0.6;

    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', `M ${x1} ${y1} C ${cx1} ${y1}, ${cx2} ${y2}, ${x2} ${y2}`);
    path.setAttribute('fill', 'none');
    path.setAttribute('stroke', color);
    path.setAttribute('stroke-width', pathData.significant ? '2' : '1.5');
    path.setAttribute('stroke-dasharray', pathData.significant ? 'none' : '5,5');
    path.setAttribute('marker-end', markerRef);
    path.setAttribute('opacity', pathData.significant ? '0.8' : '0.4');
    path.classList.add('path-line');
    group.appendChild(path);

    // Beta coefficient label
    const midX = (x1 + x2) / 2;
    const midY = (y1 + y2) / 2 - 10;

    // Background pill
    const pillWidth = 70;
    const pillHeight = 18;
    const pill = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    pill.setAttribute('x', midX - pillWidth / 2);
    pill.setAttribute('y', midY - pillHeight / 2);
    pill.setAttribute('width', pillWidth);
    pill.setAttribute('height', pillHeight);
    pill.setAttribute('rx', 9);
    pill.setAttribute('fill', pathData.significant ? 'rgba(16,185,129,0.15)' : 'rgba(71,85,105,0.15)');
    pill.setAttribute('stroke', pathData.significant ? 'rgba(16,185,129,0.3)' : 'rgba(71,85,105,0.2)');
    pill.setAttribute('stroke-width', '1');
    group.appendChild(pill);

    const sigMark = pathData.pValue <= 0.001 ? '***' : pathData.pValue <= 0.01 ? '**' : pathData.pValue <= 0.05 ? '*' : '';
    const betaText = createText(`β=${pathData.beta.toFixed(2)}${sigMark}`, midX, midY + 4, 8, pathData.significant ? '#34d399' : '#64748b', 'middle', '600');
    group.appendChild(betaText);

    return group;
  }

  function drawLegend(svg) {
    const lx = SVG_WIDTH - 220;
    const ly = SVG_HEIGHT - 100;

    // Background
    const bg = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    bg.setAttribute('x', lx - 10);
    bg.setAttribute('y', ly - 10);
    bg.setAttribute('width', 220);
    bg.setAttribute('height', 90);
    bg.setAttribute('rx', 8);
    bg.setAttribute('fill', 'rgba(26,34,53,0.8)');
    bg.setAttribute('stroke', 'rgba(255,255,255,0.06)');
    svg.appendChild(bg);

    const title = createText('Legend', lx, ly + 6, 10, '#f1f5f9', 'start', '600');
    svg.appendChild(title);

    // Significant path
    const l1 = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    l1.setAttribute('x1', lx); l1.setAttribute('y1', ly + 25);
    l1.setAttribute('x2', lx + 40); l1.setAttribute('y2', ly + 25);
    l1.setAttribute('stroke', '#10b981'); l1.setAttribute('stroke-width', '2');
    svg.appendChild(l1);
    svg.appendChild(createText('Significant path (p < .05)', lx + 50, ly + 29, 9, '#94a3b8', 'start', '400'));

    // Non-significant path
    const l2 = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    l2.setAttribute('x1', lx); l2.setAttribute('y1', ly + 45);
    l2.setAttribute('x2', lx + 40); l2.setAttribute('y2', ly + 45);
    l2.setAttribute('stroke', '#475569'); l2.setAttribute('stroke-width', '1.5');
    l2.setAttribute('stroke-dasharray', '5,5');
    svg.appendChild(l2);
    svg.appendChild(createText('Non-significant path', lx + 50, ly + 49, 9, '#94a3b8', 'start', '400'));

    // Significance levels
    svg.appendChild(createText('*** p<.001  ** p<.01  * p<.05', lx, ly + 70, 8, '#64748b', 'start', '500'));
  }

  // ============================================================
  // TOOLTIP
  // ============================================================

  function showTooltip(construct, ca, pos) {
    const tooltip = document.getElementById('path-tooltip');
    if (!tooltip || !ca) return;

    tooltip.innerHTML = `
      <div style="font-weight:700;margin-bottom:4px">${construct.key}: ${construct.name}</div>
      <div>Items: ${ca.items.length}</div>
      <div>AVE: ${ca.ave.toFixed(3)} ${ca.aveOK ? '✓' : '✗'}</div>
      <div>CR: ${ca.cr.toFixed(3)} ${ca.crOK ? '✓' : '✗'}</div>
      <div>α: ${ca.alpha.toFixed(3)}</div>
      <div>Loadings: ${ca.loadings.map(l => l.toFixed(2)).join(', ')}</div>
    `;
    tooltip.classList.add('visible');

    // Position relative to container
    const container = document.getElementById('path-diagram-container');
    const rect = container.getBoundingClientRect();
    tooltip.style.left = (pos.x + 80) + 'px';
    tooltip.style.top = (pos.y - 20) + 'px';
  }

  function hideTooltip() {
    const tooltip = document.getElementById('path-tooltip');
    if (tooltip) tooltip.classList.remove('visible');
  }

  // ============================================================
  // HELPERS
  // ============================================================

  function createText(content, x, y, size, fill, anchor, weight) {
    const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    text.setAttribute('x', x);
    text.setAttribute('y', y);
    text.setAttribute('font-size', size);
    text.setAttribute('fill', fill);
    text.setAttribute('text-anchor', anchor || 'start');
    text.setAttribute('font-weight', weight || '400');
    text.textContent = content;
    return text;
  }

  function hexToRGBA(hex, alpha) {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  // ============================================================
  // EXPORT
  // ============================================================

  function exportSVG() {
    const svg = document.getElementById('sem-path-svg');
    if (!svg) { alert('No path diagram to export. Load demo data first.'); return; }

    const serializer = new XMLSerializer();
    const svgString = serializer.serializeToString(svg);
    const blob = new Blob([svgString], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = 'OWLCP_SEM_Path_Diagram.svg';
    a.click();
    URL.revokeObjectURL(url);
  }

  // ============================================================
  // PUBLIC API
  // ============================================================

  return {
    render,
    exportSVG,
  };
})();
