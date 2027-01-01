(() => {
  'use strict';
  const pages = window.ALBUM_PAGES;
  if (!Array.isArray(pages) || !pages.length) return;
  const $ = id => document.getElementById(id);
  const left = $('page-left'), right = $('page-right'), book = $('book');
  const audio = $('audio'), toggle = $('audio-toggle'), status = $('audio-status');
  const previous = $('previous'), next = $('next');
  let index = 0, request = 0, touchStart = null, optedIn = false, pending = false;
  const pad = n => String(n).padStart(2, '0');
  const el = (tag, className, text) => { const node = document.createElement(tag); node.className = className; if (text !== undefined) node.textContent = text; return node; };
  function titleContent(node, value) {
    // Titles allow only the two editorial tags; all other content is literal text.
    const parts = String(value || '').split(/(<\/?em>|<br\s*\/?>)/gi);
    let destination = node;
    parts.forEach(part => { if (/^<br\s*\/?>$/i.test(part)) destination.append(document.createElement('br')); else if (/^<em>$/i.test(part)) { const emphasis = document.createElement('em'); node.append(emphasis); destination = emphasis; } else if (/^<\/em>$/i.test(part)) destination = node; else destination.append(document.createTextNode(part)); });
  }
  function setButton(playing) { toggle.innerHTML = playing ? 'Ⅱ <span>PAUSAR</span>' : '▶ <span>OUVIR</span>'; toggle.setAttribute('aria-label', playing ? 'Pausar áudio' : 'Reproduzir áudio'); }
  async function startAudio() {
    const current = ++request;
    pending = true; setButton(true); status.textContent = 'Preparando áudio…';
    try {
      await audio.play();
      if (current !== request) return;
      pending = false; setButton(true); status.textContent = 'Áudio em reprodução.';
    } catch (error) {
      if (current !== request) return;
      pending = false; setButton(false);
      status.textContent = error.name === 'NotAllowedError' ? 'A reprodução foi bloqueada pelo navegador. Toque em ouvir para tentar novamente.' : 'Não foi possível reproduzir o áudio. Confira o arquivo e tente novamente.';
    }
  }
  function render() {
    const p = pages[index]; ++request; pending = false; audio.pause(); audio.removeAttribute('src'); audio.load(); setButton(false);
    left.replaceChildren(); right.replaceChildren();
    const top = el('div', 'page-kicker', `CAPÍTULO ${pad(index + 1)}  /  ${p.chapter || ''}`);
    const heading = el('h3', 'page-title'); titleContent(heading, p.title);
    left.append(top, el('div', 'page-date', p.date || ''), heading, el('p', 'page-copy', p.text || ''), el('div', 'hand-note', p.note || ''), el('div', 'page-folio', `V & E     /     ${pad(index + 1)}`));
    const photos = Array.isArray(p.photos) && p.photos.length ? p.photos : [p];
    const gallery = el('div', photos.length > 1 ? 'photo-gallery photo-gallery-group' : 'photo-gallery');
    photos.forEach(item => {
      const photo = el('div', 'photo-frame');
      if (item.photo) { const image = document.createElement('img'); image.src = item.photo; image.alt = item.photoAlt || 'Fotografia do álbum'; image.addEventListener('error', () => { photo.replaceChildren(el('div', 'photo-placeholder', 'Não foi possível carregar esta foto.')); }); photo.append(image); }
      else { const placeholder = el('div', 'photo-placeholder'); placeholder.append(el('span', 'placeholder-mark', '✳'), el('strong', '', 'um lugar para a sua foto'), el('span', '', 'ADICIONE UMA LEMBRANÇA AQUI')); photo.append(placeholder); }
      const polaroid = el('div', 'polaroid'); polaroid.append(photo, el('div', 'photo-caption', item.caption || 'Uma lembrança para guardar'));
      gallery.append(polaroid);
    });
    right.append(el('div', 'tape', ''), gallery, el('div', 'right-foot', `ARQUIVO DE MEMÓRIAS  /  ${pad(index + 1)}`));
    $('chapter-label').textContent = `CAPÍTULO ${pad(index + 1)} / ${p.chapter || ''}`;
    $('page-number').textContent = pad(index + 1); $('page-total').textContent = pad(pages.length);
    previous.disabled = index === 0; next.disabled = index === pages.length - 1;
    $('audio-title').textContent = p.audio ? (p.audioTitle || 'Áudio deste capítulo') : 'Sem áudio adicionado';
    toggle.disabled = !p.audio && !optedIn;
    if (p.audio) {
      audio.src = p.audio;
      if (optedIn) startAudio();
      else status.textContent = 'Toque em ouvir para começar a reprodução.';
    } else if (optedIn) {
      setButton(true); status.textContent = 'Esta página não tem áudio. A reprodução continua ativa para a próxima faixa.';
    } else status.textContent = 'Adicione uma faixa autorizada para acompanhar esta página.';
    book.setAttribute('aria-label', `Página ${index + 1} de ${pages.length}: ${p.chapter || ''}`);
  }
  function go(delta) { const target = Math.max(0, Math.min(pages.length - 1, index + delta)); if (target === index) return; index = target; render(); book.classList.remove('turn'); void book.offsetWidth; book.classList.add('turn'); }
  previous.addEventListener('click', () => go(-1)); next.addEventListener('click', () => go(1));
  document.addEventListener('keydown', event => { if (event.altKey || event.ctrlKey || event.metaKey || /^(INPUT|TEXTAREA|SELECT)$/.test(event.target.tagName) || event.target.isContentEditable) return; if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') { event.preventDefault(); go(event.key === 'ArrowRight' ? 1 : -1); } });
  book.addEventListener('touchstart', event => { if (event.touches.length === 1) touchStart = { x: event.touches[0].clientX, y: event.touches[0].clientY }; }, { passive: true });
  book.addEventListener('touchend', event => { if (!touchStart || !event.changedTouches.length) return; const dx = event.changedTouches[0].clientX - touchStart.x, dy = event.changedTouches[0].clientY - touchStart.y; touchStart = null; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.3) go(dx < 0 ? 1 : -1); }, { passive: true });
  book.addEventListener('touchcancel', () => { touchStart = null; });
  audio.volume = Number($('volume').value); $('volume').addEventListener('input', event => { audio.volume = Number(event.target.value); });
  toggle.addEventListener('click', () => {
    if (optedIn && (pending || !audio.paused || !pages[index].audio)) {
      optedIn = false; ++request; pending = false; audio.pause(); setButton(false);
      toggle.disabled = !pages[index].audio; status.textContent = 'Áudio pausado; reprodução automática desativada.';
      return;
    }
    if (!pages[index].audio) return;
    optedIn = true; return startAudio();
  });
  audio.addEventListener('ended', () => { setButton(false); status.textContent = 'A faixa terminou.'; });
  audio.addEventListener('error', () => { if (!pages[index].audio || !audio.error) return; ++request; pending = false; setButton(false); status.textContent = 'Não foi possível carregar o áudio. Confira o arquivo e o formato.'; });
  render();
})();
