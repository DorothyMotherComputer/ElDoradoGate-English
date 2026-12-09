const fieldLinks = [...document.querySelectorAll('[data-field]')];
const fields = fieldLinks.map(link => document.getElementById(link.hash.slice(1)));

function selectField(selected) {
  fields.forEach((panel, index) => {
    panel.hidden = index !== selected;
    if (index === selected) fieldLinks[index].setAttribute('aria-current', 'true');
    else fieldLinks[index].removeAttribute('aria-current');
  });
}

function followFragment() {
  const { hash } = window.location;
  const selected = fieldLinks.findIndex(link => link.hash === hash);
  if (selected >= 0) selectField(selected);
  if (/^#v[1-7]$/.test(hash)) document.querySelector(hash).open = true;
}
document.documentElement.classList.add('js');
selectField(0);
followFragment();
window.addEventListener('hashchange', followFragment);

function plainClick(event) {
  return event.button === 0 && !(event.ctrlKey || event.metaKey || event.shiftKey || event.altKey);
}

fieldLinks.forEach((link, index) => {
  link.addEventListener('click', event => {
    if (!plainClick(event)) return;
    event.preventDefault();
    selectField(index);
    history.replaceState(null, '', link.hash);
  });
});

const lightbox = document.querySelector('#lightbox');
const lightboxImage = lightbox.querySelector('img');
const lightboxTitle = lightbox.querySelector('h2');
const download = lightbox.querySelector('.lightbox-download');
const counter = lightbox.querySelector('.preview-counter');
let previews = [];
let current = 0;

function displayPreview(index) {
  current = (index + previews.length) % previews.length;
  const link = previews[current];
  const cover = link.classList.contains('cover-preview');
  lightbox.classList.toggle('cover-lightbox', cover);
  lightbox.classList.toggle('installer-lightbox', link.classList.contains('installer-preview'));
  lightboxTitle.textContent = link.getAttribute('aria-label').replace(/^(Enlarge|View and download) /, '');
  lightboxImage.alt = link.dataset.pageDescription || link.querySelector('img').alt;
  lightboxImage.src = link.href;
  download.hidden = !cover;
  if (cover) download.href = link.href;
  else download.removeAttribute('href');
  counter.textContent = (current + 1) + ' / ' + previews.length;
}

function dismissOnBackdrop(dialog) {
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const { left, top, right, bottom } = dialog.getBoundingClientRect();
    if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) dialog.close();
  });
}

if (lightbox.showModal) {
  document.querySelectorAll('.image-preview').forEach(link => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (!plainClick(event)) return;
      event.preventDefault();
      const group = link.closest('.scene-strip, .field-pair, .volume-gallery, .cover-spread, .installer-gallery');
      previews = group ? [...group.querySelectorAll('.image-preview')] : [link];
      displayPreview(previews.indexOf(link));
      lightbox.showModal();
    });
  });
  lightbox.querySelector('.lightbox-close').addEventListener('click', () => lightbox.close());
  lightbox.querySelector('[data-previous]').addEventListener('click', () => displayPreview(current - 1));
  lightbox.querySelector('[data-next]').addEventListener('click', () => displayPreview(current + 1));
  lightbox.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    displayPreview(current + (event.key === 'ArrowRight' ? 1 : -1));
  });
  dismissOnBackdrop(lightbox);
}

document.querySelectorAll('[data-character-bio]').forEach(trigger => {
  const bio = document.getElementById(trigger.getAttribute('aria-controls'));
  if (!bio?.showModal) return;
  trigger.addEventListener('click', () => bio.showModal());
  dismissOnBackdrop(bio);
});
