function renderTree(treeData) {
  const { memberMap, marriageMap, positions, canvasWidth, canvasHeight } = treeData;
  const W = CONFIG.NODE.width;
  const H = CONFIG.NODE.height;
  const MG = CONFIG.NODE.marriageGap;

  const svg = document.getElementById('family-svg');
  svg.setAttribute('width', canvasWidth);
  svg.setAttribute('height', canvasHeight);
  svg.innerHTML = '';

  const linesGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  linesGroup.setAttribute('id', 'lines');
  const nodesGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  nodesGroup.setAttribute('id', 'nodes');
  svg.appendChild(linesGroup);
  svg.appendChild(nodesGroup);

  // Draw marriage lines + child branches
  Object.values(marriageMap).forEach(marriage => {
    const h = memberMap[marriage.husbandId];
    const w = memberMap[marriage.wifeId];
    if (!h || !w || !positions[h.id] || !positions[w.id]) return;

    const hx = positions[h.id].x;
    const wx = positions[w.id].x;
    const y  = positions[h.id].y + H / 2;

    // Horizontal dashed marriage line between two spouses
    const marriageLine = makeLine(hx + W / 2, y, wx - W / 2, y, 'marriage-line');
    linesGroup.appendChild(marriageLine);

    // Child branches
    if (marriage.childIds.length === 0) return;

    const midX = (hx + W / 2 + wx - W / 2) / 2;
    const parentBottomY = positions[h.id].y + H;
    const dropY = parentBottomY + 20;

    // Vertical drop from midpoint
    const dropLine = makeLine(midX, y + H / 2, midX, dropY, 'child-line');
    linesGroup.appendChild(dropLine);

    const childXs = marriage.childIds.map(cid => positions[cid] ? positions[cid].x : null).filter(x => x !== null);
    if (childXs.length === 0) return;

    const leftX  = Math.min(...childXs);
    const rightX = Math.max(...childXs);

    // Horizontal bar across children
    if (childXs.length > 1) {
      const hBar = makeLine(leftX, dropY, rightX, dropY, 'child-line');
      linesGroup.appendChild(hBar);
    }

    // Vertical line down to each child
    marriage.childIds.forEach(cid => {
      if (!positions[cid]) return;
      const cx = positions[cid].x;
      const cy = positions[cid].y;
      const vLine = makeLine(cx, dropY, cx, cy, 'child-line');
      linesGroup.appendChild(vLine);
    });
  });

  // Draw member nodes
  Object.values(memberMap).forEach(member => {
    if (!positions[member.id]) return;
    const { x, y } = positions[member.id];
    const isMale = member.gender === 'male';

    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.setAttribute('class', 'node-group');
    g.setAttribute('transform', `translate(${x - W / 2}, ${y})`);
    g.style.cursor = 'pointer';

    // Card rect
    const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    rect.setAttribute('width', W);
    rect.setAttribute('height', H);
    rect.setAttribute('rx', 7);
    rect.setAttribute('class', isMale ? 'node-male' : 'node-female');
    g.appendChild(rect);

    // Name text — split if long
    const words = member.name.split(' ');
    const lines = [];
    let cur = '';
    words.forEach(w => {
      const test = cur ? cur + ' ' + w : w;
      if (test.length > 14 && cur) { lines.push(cur); cur = w; }
      else { cur = test; }
    });
    lines.push(cur);

    if (lines.length === 1) {
      const text = makeText(member.name, W / 2, H / 2 + 1, isMale ? 'text-male' : 'text-female');
      text.setAttribute('dominant-baseline', 'central');
      g.appendChild(text);
    } else {
      lines.forEach((line, i) => {
        const text = makeText(line, W / 2, H / 2 - 7 + i * 14, isMale ? 'text-male' : 'text-female');
        text.setAttribute('dominant-baseline', 'central');
        g.appendChild(text);
      });
    }

    // Click handler
    g.addEventListener('click', () => showModal(member, marriageMap, memberMap));

    // Hover
    g.addEventListener('mouseenter', () => rect.classList.add('node-hover'));
    g.addEventListener('mouseleave', () => rect.classList.remove('node-hover'));

    nodesGroup.appendChild(g);
  });
}

function makeLine(x1, y1, x2, y2, cls) {
  const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
  line.setAttribute('x1', x1); line.setAttribute('y1', y1);
  line.setAttribute('x2', x2); line.setAttribute('y2', y2);
  line.setAttribute('class', cls);
  return line;
}

function makeText(content, x, y, cls) {
  const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
  text.setAttribute('x', x); text.setAttribute('y', y);
  text.setAttribute('text-anchor', 'middle');
  text.setAttribute('class', cls);
  text.textContent = content;
  return text;
}
