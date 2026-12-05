import { catalog } from './catalog.js';
import { contact } from './config.js';

const collection = catalog.collections[catalog.featured];
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const ordered = (entries) => [...entries].sort((a, b) => a.order - b.order);
const icon = (name) => {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  const use = document.createElementNS(svg.namespaceURI, 'use');
  svg.setAttribute('aria-hidden', 'true');
  use.setAttribute('href', `#${name}`);
  svg.append(use);
  return svg;
};

const menu = document.querySelector('.menu-toggle');
const nav = document.querySelector('#nav-principal');
menu.hidden = false;
const closeMenu = () => menu.setAttribute('aria-expanded', 'false');
menu.addEventListener('click', () => menu.setAttribute('aria-expanded', menu.getAttribute('aria-expanded') === 'false'));
nav.addEventListener('click', (event) => {
  if (event.target.closest('a')) closeMenu();
});
document.querySelector('.site-header').addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    closeMenu();
    menu.focus();
  }
});
matchMedia('(max-width: 720px)').addEventListener('change', closeMenu);

function makeImage(asset, sizes) {
  const img = document.createElement('img');
  img.alt = asset.alt;
  img.width = asset.width;
  img.height = asset.height;
  img.loading = 'lazy';
  img.decoding = 'async';
  img.sizes = sizes;
  if (asset.srcset) img.srcset = asset.srcset;
  img.src = asset.src;
  return img;
}

function initHero() {
  const frame = document.querySelector('#hero-images');
  const toggle = document.querySelector('#hero-toggle');
  const first = frame.querySelector('[data-hero-image]');
  const [cover, ...slides] = collection.hero;
  first.style.objectPosition = cover.position;
  if (!slides.length) return;

  const images = [first];
  let current = 0;
  let timer;
  let playing = true;
  let revision = 0;
  let inView = true;

  function update() {
    clearTimeout(timer);
    const active = playing && !reducedMotion.matches;
    toggle.hidden = reducedMotion.matches;
    toggle.replaceChildren(icon(active ? 'pause' : 'play'));
    toggle.setAttribute('aria-label', active ? 'Pausar transición de imágenes' : 'Reanudar transición de imágenes');
    if (active && inView && !document.hidden) timer = setTimeout(advance, 11500);
  }

  async function advance() {
    const request = revision;
    const next = (current + 1) % collection.hero.length;
    if (!images[next]) {
      const slide = collection.hero[next];
      const img = makeImage(slide.image, first.sizes);
      img.loading = 'eager';
      img.style.objectPosition = slide.position;
      img.setAttribute('aria-hidden', 'true');
      images[next] = img;
      frame.append(img);
    }
    try {
      await images[next].decode();
    } catch {
      toggle.hidden = true;
      return;
    }
    if (request !== revision || !playing || !inView || reducedMotion.matches || document.hidden) return;
    images[current].setAttribute('aria-hidden', 'true');
    images[next].removeAttribute('aria-hidden');
    current = next;
    images.forEach((img, index) => img.classList.toggle('is-visible', index === current));
    update();
  }

  toggle.addEventListener('click', () => {
    playing = !playing;
    revision++;
    update();
  });
  reducedMotion.addEventListener('change', () => {
    revision++;
    if (reducedMotion.matches) {
      current = 0;
      images.forEach((img, index) => {
        img.classList.remove('is-visible');
        if (index === 0) img.removeAttribute('aria-hidden');
        else img.setAttribute('aria-hidden', 'true');
      });
    }
    update();
  });
  document.addEventListener('visibilitychange', () => {
    revision++;
    update();
  });
  new IntersectionObserver(([entry]) => {
    revision++;
    inView = entry.isIntersecting;
    update();
  }).observe(frame);
  update();
}

initHero();

function makeFigure(item, sizes) {
  const fragment = document.querySelector('#media-figure').content.cloneNode(true);
  const figure = fragment.querySelector('figure');
  const panel = figure.querySelector('.image-panel');
  panel.style.setProperty('--image-position', item.position || 'center');
  figure.querySelector('.media-title').textContent = item.title;
  const label = figure.querySelector('.media-label');
  label.textContent = item.label || '';
  label.hidden = !item.label;
  panel.append(makeImage(item.image, sizes));

  if (item.video || item.gif) {
    const control = document.createElement('button');
    const status = document.createElement('p');
    status.className = 'form-status';
    status.setAttribute('role', 'status');
    control.type = 'button';
    control.className = 'text-link media-control';
    let animation;
    let opened = false;

    function stop() {
      animation?.remove();
      animation = undefined;
      opened = false;
      control.replaceChildren(icon('play'), 'Ver en movimiento');
      control.setAttribute('aria-label', `Ver en movimiento: ${item.title}`);
    }

    function open() {
      status.textContent = '';
      opened = true;
      if (item.video) {
        animation = document.createElement('video');
        animation.controls = true;
        animation.playsInline = true;
        animation.muted = true;
        animation.loop = !reducedMotion.matches;
        animation.poster = item.image.src;
        animation.preload = 'metadata';
        animation.setAttribute('aria-label', item.title);
        animation.src = item.video.src;
      } else {
        animation = makeImage(item.gif, sizes);
        animation.loading = 'eager';
      }
      animation.dataset.animation = '';
      animation.addEventListener('error', () => {
        stop();
        status.textContent = 'No se pudo cargar la animación. Intenta de nuevo.';
      }, { once: true });
      panel.append(animation);
      if (item.video && !reducedMotion.matches) animation.play().catch(() => {});
      control.replaceChildren(icon('pause'), 'Cerrar animación');
      control.setAttribute('aria-label', `Cerrar animación: ${item.title}`);
    }

    control.addEventListener('click', () => {
      if (opened) stop();
      else open();
    });
    reducedMotion.addEventListener('change', () => {
      if (reducedMotion.matches) stop();
    });
    stop();
    figure.append(control, status);
  }
  return figure;
}

const collectionSizes = '(max-width: 720px) 92vw, 52vw';
const interiorSizes = '(max-width: 720px) 92vw, 49vw';
document.querySelector('#collection-gallery').append(
  ...ordered(collection.gallery).map((item) => makeFigure(item, collectionSizes))
);
document.querySelector('#interiors-gallery').append(
  ...ordered(collection.interiors).map((item) => makeFigure(item, interiorSizes))
);
if (collection.movement) {
  const movement = makeFigure(collection.movement, collectionSizes);
  movement.classList.add('movement-figure');
  document.querySelector('#movement-media').replaceWith(movement);
}

const whatsapp = /^[1-9]\d{7,14}$/.test(contact.whatsapp) ? `https://wa.me/${contact.whatsapp}` : '';
const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email) ? `mailto:${contact.email}` : '';
const instagram = /^https:\/\/(www\.)?instagram\.com\/[\w.]+\/?$/.test(contact.instagram) ? contact.instagram : '';
const generalMessage = 'Hola, KOTAN. Quisiera consultar por las mandalas cinéticas.';
const whatsappUrl = (message) => `${whatsapp}?text=${encodeURIComponent(message)}`;
const emailUrl = (message) => `${email}?subject=Consulta%20KOTAN&body=${encodeURIComponent(message)}`;

for (const [selector, url] of [
  ['[data-whatsapp]', whatsapp && whatsappUrl(generalMessage)],
  ['[data-email]', email && !whatsapp && emailUrl(generalMessage)],
  ['[data-instagram]', instagram],
]) {
  if (!url) continue;
  document.querySelectorAll(selector).forEach((link) => {
    link.href = url;
    link.hidden = false;
  });
}

document.querySelectorAll('[data-no-contact]').forEach((notice) => {
  notice.hidden = Boolean(whatsapp || email);
});

const dialog = document.querySelector('#quote-dialog');
const quoteForm = document.querySelector('#quote-form');
const quoteSubmit = document.querySelector('#quote-submit');
const quoteCopy = quoteForm.querySelector('.quote-copy');
const quoteText = quoteCopy.querySelector('textarea');
const quoteStatus = quoteForm.querySelector('.form-status');
const quoteFields = [
  ['design', 'Diseño o referencia'],
  ['size', 'Diámetro'],
  ['colors', 'Colores'],
  ['finish', 'Acabado'],
  ['city', 'Ciudad de entrega'],
];
let quoteTrigger;

function openQuote(trigger, product) {
  quoteTrigger = trigger;
  quoteForm.reset();
  quoteCopy.hidden = true;
  quoteStatus.textContent = '';
  if (product) {
    quoteForm.elements.design.value = product.reference || product.name;
    quoteForm.elements.size.value = product.diameter;
    quoteForm.elements.finish.value = product.finish;
  }
  dialog.showModal();
}

document.querySelectorAll('[data-quote]').forEach((button) => {
  button.hidden = false;
  button.addEventListener('click', () => openQuote(button));
});
dialog.querySelector('.close').addEventListener('click', () => dialog.close());
dialog.addEventListener('close', () => quoteTrigger?.focus({ preventScroll: true }));
quoteSubmit.textContent = whatsapp ? 'Abrir WhatsApp' : email ? 'Abrir correo' : 'Copiar consulta';
quoteForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const values = new FormData(quoteForm);
  const lines = quoteFields.flatMap(([key, label]) => {
    const value = values.get(key).trim();
    return value ? [`${label}: ${value}${key === 'size' ? ' cm' : ''}`] : [];
  });
  const message = [generalMessage, ...lines].join('\n');

  if (whatsapp || email) {
    location.href = whatsapp ? whatsappUrl(message) : emailUrl(message);
    return;
  }

  quoteText.value = message;
  quoteCopy.hidden = false;
  try {
    await navigator.clipboard.writeText(message);
    if (dialog.open) quoteStatus.textContent = 'Consulta copiada.';
  } catch {
    quoteText.focus();
    quoteText.select();
    quoteStatus.textContent = 'Seleccionamos el texto para que puedas copiarlo.';
  }
});

const amount = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 0, useGrouping: 'always' });
const pricing = document.querySelector('#pricing');
for (const product of ordered(collection.products)) {
  if (!product.available) continue;
  const row = document.createElement('li');
  row.className = 'price-row';
  const size = document.createElement('p');
  size.className = 'price-size';
  size.textContent = `${product.diameter} cm`;
  const info = document.createElement('div');
  info.className = 'price-info';
  const finish = document.createElement('p');
  finish.className = 'price-finish';
  finish.textContent = product.finish;
  const price = document.createElement('p');
  price.className = 'price-amount';
  const from = `$${amount.format(product.price.from)}`;
  price.textContent = product.price.to
    ? `${from} a $${amount.format(product.price.to)} COP`
    : `Desde ${from} COP`;
  if (product.reference) {
    const reference = document.createElement('p');
    reference.textContent = `${product.name} · ${product.reference}`;
    reference.className = 'price-note';
    info.append(reference);
  }
  info.append(finish, price);
  if (product.note) {
    const note = document.createElement('p');
    note.className = 'price-note';
    note.textContent = product.note;
    info.append(note);
  }
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'text-link';
  button.setAttribute('aria-label', `Consultar ${product.name} de ${product.diameter} cm, ${product.finish}`);
  button.append('Consultar', icon('arrow'));
  button.addEventListener('click', () => openQuote(button, product));
  info.append(button);
  row.append(size, info);
  if (product.image) {
    const figure = makeFigure({ ...product, title: product.name }, collectionSizes);
    figure.classList.add('product-figure');
    row.append(figure);
  }
  pricing.append(row);
}

if (!reducedMotion.matches) {
  const enter = new IntersectionObserver((entries) => {
    entries.forEach(({ isIntersecting, target }) => {
      if (!isIntersecting) return;
      target.classList.add('enter');
      enter.unobserve(target);
    });
  }, { threshold: 0.16 });
  document.querySelectorAll('.section-intro, .movement-copy, .custom > div, .about > div').forEach((node) => enter.observe(node));
}
