(() => {
  'use strict';
  const pages = window.ALBUM_PAGES;
  if (!Array.isArray(pages) || !pages.length) return;
  const $ = id => document.getElementById(id);
  const left = $('page-left'), right = $('page-right'), book = $('book');
  const previous = $('previous'), next = $('next');
  let index = 0, touchStart = null;
  const pad = n => String(n).padStart(2, '0');
  const el = (tag, className, text) => { const node = document.createElement(tag); node.className = className; if (text !== undefined) node.textContent = text; return node; };
  function titleContent(node, value) {
    // Titles allow only the two editorial tags; all other content is literal text.
    const parts = String(value || '').split(/(<\/?em>|<br\s*\/?>)/gi);
    let destination = node;
    parts.forEach(part => { if (/^<br\s*\/?>$/i.test(part)) destination.append(document.createElement('br')); else if (/^<em>$/i.test(part)) { const emphasis = document.createElement('em'); node.append(emphasis); destination = emphasis; } else if (/^<\/em>$/i.test(part)) destination = node; else destination.append(document.createTextNode(part)); });
  }
  function render() {
    const p = pages[index];
    left.replaceChildren(); right.replaceChildren();
    const top = el('div', 'page-kicker', `CAPÍTULO ${pad(index + 1)}  /  ${p.chapter || ''}`);
    const heading = el('h3', 'page-title'); titleContent(heading, p.title);
    left.append(top, el('div', 'page-date', p.date || ''), heading, el('p', 'page-copy', p.text || ''), el('div', 'hand-note', p.note || ''), el('div', 'page-folio', `V & E     /     ${pad(index + 1)}`));
    const photos = Array.isArray(p.photos) && p.photos.length ? p.photos : [p];
    const gallery = el('div', photos.length > 1 ? 'photo-gallery photo-gallery-group' : 'photo-gallery');
    photos.forEach(item => {
      const photo = el('div', 'photo-frame');
      if (item.photo) { const image = document.createElement('img'); image.src = item.photo; image.alt = item.photoAlt || 'Fotografia do álbum'; if (item.photoPosition) image.setAttribute('style', `object-position: ${item.photoPosition}`); image.addEventListener('error', () => { photo.replaceChildren(el('div', 'photo-placeholder', 'Não foi possível carregar esta foto.')); }); photo.append(image); }
      else { const placeholder = el('div', 'photo-placeholder'); placeholder.append(el('span', 'placeholder-mark', '✳'), el('strong', '', 'um lugar para a sua foto'), el('span', '', 'ADICIONE UMA LEMBRANÇA AQUI')); photo.append(placeholder); }
      const polaroid = el('div', 'polaroid'); polaroid.append(photo, el('div', 'photo-caption', item.caption || 'Uma lembrança para guardar'));
      gallery.append(polaroid);
    });
    right.append(el('div', 'tape', ''), gallery, el('div', 'right-foot', `ARQUIVO DE MEMÓRIAS  /  ${pad(index + 1)}`));
    $('chapter-label').textContent = `CAPÍTULO ${pad(index + 1)} / ${p.chapter || ''}`;
    $('page-number').textContent = pad(index + 1); $('page-total').textContent = pad(pages.length);
    previous.disabled = index === 0; next.disabled = index === pages.length - 1;
    book.setAttribute('aria-label', `Página ${index + 1} de ${pages.length}: ${p.chapter || ''}`);
  }
  function go(delta) { const target = Math.max(0, Math.min(pages.length - 1, index + delta)); if (target === index) return; index = target; render(); book.classList.remove('turn'); void book.offsetWidth; book.classList.add('turn'); }
  previous.addEventListener('click', () => go(-1)); next.addEventListener('click', () => go(1));
  document.addEventListener('keydown', event => { if (event.altKey || event.ctrlKey || event.metaKey || /^(INPUT|TEXTAREA|SELECT)$/.test(event.target.tagName) || event.target.isContentEditable) return; if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') { event.preventDefault(); go(event.key === 'ArrowRight' ? 1 : -1); } });
  book.addEventListener('touchstart', event => { if (event.touches.length === 1) touchStart = { x: event.touches[0].clientX, y: event.touches[0].clientY }; }, { passive: true });
  book.addEventListener('touchend', event => { if (!touchStart || !event.changedTouches.length) return; const dx = event.changedTouches[0].clientX - touchStart.x, dy = event.changedTouches[0].clientY - touchStart.y; touchStart = null; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.3) go(dx < 0 ? 1 : -1); }, { passive: true });
  book.addEventListener('touchcancel', () => { touchStart = null; });
  render();
})();
