function showModal(member, marriageMap, memberMap) {
  const modal     = document.getElementById('modal');
  const overlay   = document.getElementById('modal-overlay');
  const isMale    = member.gender === 'male';

  // Find marriage(s) for this member
  const myMarriages = Object.values(marriageMap).filter(
    m => m.husbandId === member.id || m.wifeId === member.id
  );

  // Spouse names
  const spouseNames = myMarriages.map(m => {
    const spouseId = m.husbandId === member.id ? m.wifeId : m.husbandId;
    return memberMap[spouseId] ? memberMap[spouseId].name : '—';
  });

  // Children
  const allChildIds = [];
  myMarriages.forEach(m => m.childIds.forEach(cid => allChildIds.push(cid)));
  const childNames = allChildIds.map(cid => memberMap[cid] ? memberMap[cid].name : '—');

  // Format date
  const fmtDate = d => {
    if (!d) return '—';
    const parts = d.split('-');
    if (parts.length !== 3) return d;
    const months = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
    return `${parseInt(parts[2])} ${months[parseInt(parts[1]) - 1]} ${parts[0]}`;
  };

  // Calculate age
  const calcAge = (birth, death) => {
    if (!birth) return '—';
    const b = new Date(birth);
    const end = death ? new Date(death) : new Date();
    if (isNaN(b)) return '—';
    let age = end.getFullYear() - b.getFullYear();
    const m = end.getMonth() - b.getMonth();
    if (m < 0 || (m === 0 && end.getDate() < b.getDate())) age--;
    if (age < 0) return '—';
    return death ? `${age} tahun (saat wafat)` : `${age} tahun`;
  };

  const accentColor = isMale ? '#3B82F6' : '#EC4899';
  const bgLight     = isMale ? '#EFF6FF' : '#FDF2F8';
  const textColor   = isMale ? '#1D4ED8' : '#9D174D';

  modal.style.setProperty('--accent', accentColor);
  modal.style.setProperty('--bg-light', bgLight);
  modal.style.setProperty('--text-color', textColor);

  document.getElementById('modal-name').textContent   = member.name;
  document.getElementById('modal-gender').textContent = isMale ? '👨 Laki-laki' : '👩 Perempuan';
  document.getElementById('modal-born').textContent   = fmtDate(member.birth_date);
  document.getElementById('modal-age').textContent    = calcAge(member.birth_date, member.death_date);

  // Show/hide death row
  const diedRow = document.getElementById('modal-died-row');
  if (member.death_date) {
    diedRow.style.display = 'flex';
    document.getElementById('modal-died').textContent = fmtDate(member.death_date);
  } else {
    diedRow.style.display = 'none';
  }
  document.getElementById('modal-phone').textContent  = member.phone || '—';
  document.getElementById('modal-address').textContent = member.address || '—';
  document.getElementById('modal-notes').textContent  = member.notes || '—';

  const spouseEl = document.getElementById('modal-spouse');
  spouseEl.textContent = spouseNames.length ? spouseNames.join(', ') : '—';

  const childrenEl = document.getElementById('modal-children');
  if (childNames.length) {
    childrenEl.innerHTML = childNames.map(n => `<span class="child-tag">${n}</span>`).join('');
  } else {
    childrenEl.textContent = '—';
  }

  // Photo
  const photoEl = document.getElementById('modal-photo');
  if (member.photo_url) {
    photoEl.src = member.photo_url;
    photoEl.style.display = 'block';
    document.getElementById('modal-avatar').style.display = 'none';
  } else {
    photoEl.style.display = 'none';
    const avatarEl = document.getElementById('modal-avatar');
    avatarEl.style.display = 'flex';
    avatarEl.textContent = member.name.charAt(0).toUpperCase();
    avatarEl.style.background = bgLight;
    avatarEl.style.color = accentColor;
    avatarEl.style.borderColor = accentColor;
  }

  modal.classList.add('active');
  overlay.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  document.getElementById('modal').classList.remove('active');
  document.getElementById('modal-overlay').classList.remove('active');
  document.body.style.overflow = '';
}
