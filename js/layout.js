function buildTree(data) {
  const { members, marriages, children } = data;
  const memberMap = {};
  members.forEach(m => { memberMap[m.id] = { ...m, x: 0, y: 0 }; });

  // Build marriage map: marriage_id -> { husbandId, wifeId, childIds }
  const marriageMap = {};
  marriages.forEach(m => {
    marriageMap[m.id] = {
      id: m.id,
      husbandId: m.husband_id,
      wifeId: m.wife_id,
      marriage_date: m.marriage_date,
      marriage_place: m.marriage_place,
      childIds: []
    };
  });
  children.forEach(c => {
    if (marriageMap[c.parent_marriage_id]) {
      marriageMap[c.parent_marriage_id].childIds.push(c.child_id);
    }
  });

  // Find root marriage (whose parents are not children of anyone)
  const allChildIds = new Set(children.map(c => c.child_id));
  const rootMarriages = Object.values(marriageMap).filter(m =>
    !allChildIds.has(m.husbandId) && !allChildIds.has(m.wifeId)
  );

  // Assign generations
  const genOf = {};
  function assignGen(marriageId, gen) {
    const m = marriageMap[marriageId];
    if (!m) return;
    genOf[m.husbandId] = gen;
    genOf[m.wifeId] = gen;
    m.childIds.forEach(cid => {
      genOf[cid] = gen + 1;
      // find marriage where this child is spouse
      const childMarriages = Object.values(marriageMap).filter(
        mm => mm.husbandId === cid || mm.wifeId === cid
      );
      childMarriages.forEach(cm => assignGen(cm.id, gen + 1));
    });
  }
  rootMarriages.forEach(m => assignGen(m.id, 0));

  // Group by generation
  const generations = {};
  Object.entries(genOf).forEach(([id, gen]) => {
    if (!generations[gen]) generations[gen] = [];
    if (!generations[gen].includes(id)) generations[gen].push(id);
  });

  // Layout: compute X positions per generation using DFS on marriage tree
  const W = CONFIG.NODE.width;
  const H = CONFIG.NODE.height;
  const HG = CONFIG.NODE.hGap;
  const VG = CONFIG.NODE.vGap;
  const MG = CONFIG.NODE.marriageGap;

  // Recursive subtree width calculation
  function subtreeWidth(marriageId) {
    const m = marriageMap[marriageId];
    if (!m) return W * 2 + MG;
    if (m.childIds.length === 0) return W * 2 + MG;
    const childMarriageWidths = m.childIds.map(cid => {
      const cm = Object.values(marriageMap).find(mm => mm.husbandId === cid || mm.wifeId === cid);
      return cm ? subtreeWidth(cm.id) : W + HG;
    });
    const total = childMarriageWidths.reduce((a, b) => a + b, 0) + HG * (m.childIds.length - 1);
    return Math.max(W * 2 + MG, total);
  }

  // Place nodes recursively
  const positions = {};
  function placeMarriage(marriageId, cx, gen) {
    const m = marriageMap[marriageId];
    if (!m) return;
    const y = 80 + gen * (H + VG);
    const hx = cx - MG / 2 - W / 2;
    const wx = cx + MG / 2 + W / 2;
    positions[m.husbandId] = { x: hx, y };
    positions[m.wifeId]    = { x: wx, y };

    if (m.childIds.length === 0) return;
    const widths = m.childIds.map(cid => {
      const cm = Object.values(marriageMap).find(mm => mm.husbandId === cid || mm.wifeId === cid);
      return cm ? subtreeWidth(cm.id) : W + HG;
    });
    const totalW = widths.reduce((a, b) => a + b, 0) + HG * (m.childIds.length - 1);
    let startX = cx - totalW / 2;
    m.childIds.forEach((cid, i) => {
      const bw = widths[i];
      const childCx = startX + bw / 2;
      const cm = Object.values(marriageMap).find(mm => mm.husbandId === cid || mm.wifeId === cid);
      if (cm) {
        placeMarriage(cm.id, childCx, gen + 1);
      } else {
        positions[cid] = { x: childCx, y: 80 + (gen + 1) * (H + VG) };
      }
      startX += bw + HG;
    });
  }

  // Start placing from root
  const totalRootWidth = rootMarriages.reduce((a, m) => a + subtreeWidth(m.id), 0)
    + HG * (rootMarriages.length - 1);
  let rx = totalRootWidth / 2;
  rootMarriages.forEach(m => {
    const sw = subtreeWidth(m.id);
    placeMarriage(m.id, rx - totalRootWidth / 2 + sw / 2, 0);
    rx += sw + HG;
  });

  // Shift all positions so min x = 60
  const allX = Object.values(positions).map(p => p.x - W / 2);
  const minX = Math.min(...allX);
  const shiftX = 60 - minX;
  Object.keys(positions).forEach(id => { positions[id].x += shiftX; });

  // Attach positions to memberMap
  Object.keys(positions).forEach(id => {
    if (memberMap[id]) {
      memberMap[id].x = positions[id].x;
      memberMap[id].y = positions[id].y;
    }
  });

  // Calculate SVG canvas size
  const allNodes = Object.values(memberMap).filter(m => positions[m.id]);
  const maxX = Math.max(...allNodes.map(m => m.x + W / 2)) + 60;
  const maxY = Math.max(...allNodes.map(m => m.y + H)) + 60;

  return { memberMap, marriageMap, positions, canvasWidth: maxX, canvasHeight: maxY };
}
