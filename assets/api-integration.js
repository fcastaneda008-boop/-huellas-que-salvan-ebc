/* Huellas que Salvan | Fase 3 | REST real con Dog CEO API.
   Ejemplos académicos: las fotografías de la API NO son adopciones verificadas.
   Endpoint oficial: https://dog.ceo/dog-api/documentation/
*/
(() => {
  'use strict';
  const grid = document.getElementById('apiPhotoGrid');
  if (!grid) return;

  const API_BASE = 'https://dog.ceo/api';
  const status = document.getElementById('apiStatus');
  const select = document.getElementById('breedSelect');
  const reload = document.getElementById('apiReload');
  let lastRequest = 0;
  const fallbackImages = ['luna', 'max', 'nala', 'toby', 'coco', 'miel'];

  const statusMessage = (message, variant='neutral') => {
    status.textContent = message;
    status.dataset.state = variant;
  };
  const safeImageURL = (url) => {
    try {
      const candidate = new URL(url);
      return candidate.protocol === 'https:' && candidate.hostname === 'images.dog.ceo';
    } catch { return false; }
  };
  const readableBreed = (imageURL) => {
    try {
      const path = new URL(imageURL).pathname.split('/').filter(Boolean);
      const code = path[1] || 'perrito';
      const parts = code.split('-');
      return parts.reverse().map(v => v.charAt(0).toUpperCase() + v.slice(1)).join(' ');
    } catch { return 'Perrito'; }
  };
  const loadJSON = async (path) => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 12000);
    try {
      const response = await fetch(`${API_BASE}${path}`, {
        method: 'GET', headers: {'Accept':'application/json'},
        cache: 'no-store', signal: controller.signal
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const body = await response.json();
      if (!body || body.status !== 'success') throw new Error('Respuesta no válida de la API');
      return body.message;
    } finally { window.clearTimeout(timer); }
  };

  const makePhoto = (src, label, sample = false, fallbackIndex = 0) => {
    const col = document.createElement('div'); col.className = 'col-sm-6 col-lg-4';
    const card = document.createElement('article'); card.className = 'api-photo-card';
    const image = document.createElement('img');
    image.src = src; image.alt = `Fotografía de referencia de ${label.toLowerCase()}`;
    image.loading = 'lazy'; image.decoding = 'async';
    image.referrerPolicy = 'no-referrer';
    image.onerror = () => {
      image.onerror = null;
      image.src = `assets/img/${fallbackImages[fallbackIndex % fallbackImages.length]}.jpg`;
      const badge = card.querySelector('.api-photo-source');
      if (badge) badge.textContent = 'Imagen alternativa local';
    };
    const info = document.createElement('div');info.className = 'api-photo-info';
    const h3 = document.createElement('h3');h3.textContent = label;
    const badge = document.createElement('p');badge.className = 'api-photo-source';
    badge.textContent = sample ? 'Imagen local de respaldo · Datos no recibidos' : 'Fotografía obtenida de Dog CEO API';
    info.append(h3,badge);card.append(image,info);col.append(card);return col;
  };
  const renderFallback = () => {
    grid.replaceChildren(...fallbackImages.map((id, i) => makePhoto(`assets/img/${id}.jpg`, `Ejemplo local ${i+1}`, true, i)));
    grid.setAttribute('aria-busy','false');
  };
  const renderLivePhotos = (images) => {
    const valid = images.filter(safeImageURL).slice(0,6);
    if (!valid.length) throw new Error('La API no devolvió imágenes válidas');
    grid.replaceChildren(...valid.map((src, i) => makePhoto(src, readableBreed(src), false, i)));
    grid.setAttribute('aria-busy','false');
    return valid.length;
  };

  const loadPhotos = async () => {
    const req = ++lastRequest;
    reload.disabled = true;select.disabled = true;
    grid.setAttribute('aria-busy','true');
    statusMessage('Consultando fotografías en la API REST…', 'loading');
    try {
      const code = select.value;
      if (code !== 'all' && !/^[a-z]+(?:-[a-z]+)?$/.test(code)) throw new Error('Raza no válida');
      const path = code === 'all' ? '/breeds/image/random/6' : `/breed/${code.replace('-', '/')}/images/random/6`;
      const raw = await loadJSON(path);
      if (req !== lastRequest) return;
      if (!Array.isArray(raw)) throw new Error('Formato de fotos inesperado');
      const n = renderLivePhotos(raw);
      statusMessage(`${n} registros fotográficos recibidos de Dog CEO API. Si una imagen externa falla, se muestra una alternativa local.`, 'success');
    } catch(err) {
      if (req !== lastRequest) return;
      renderFallback();
      statusMessage(`No se pudo consultar Dog CEO API (${err.name === 'AbortError' ? 'tiempo de espera agotado' : 'conexión o datos no disponibles'}). Mostramos fotos locales de ejemplo; puedes reintentar.`, 'error');
    } finally {
      if (req === lastRequest) {reload.disabled=false;select.disabled=false;}
    }
  };

  const loadBreeds = async () => {
    try {
      const obj = await loadJSON('/breeds/list/all');
      if (!obj || Array.isArray(obj) || typeof obj !== 'object') throw Error('Razas no válidas');
      const frag = document.createDocumentFragment();
      Object.entries(obj).forEach(([key, subbreeds]) => {
        if (!/^[a-z]+$/.test(key)) return;
        if (!Array.isArray(subbreeds)) return;
        const option = document.createElement('option');option.value=key;
        option.textContent=key[0].toUpperCase() + key.slice(1);frag.append(option);
        subbreeds.forEach(sub=>{
          if(!/^[a-z]+$/.test(sub)) return;
          const opt = document.createElement('option');opt.value=key+'-'+sub;
          opt.textContent=`${sub[0].toUpperCase()+sub.slice(1)} (${key})`;frag.append(opt);
        });
      });
      select.append(frag);
    } catch {
      const opt=document.createElement('option');opt.disabled=true;opt.textContent='Razas no disponibles sin conexión';select.append(opt);
    }
  };

  reload.addEventListener('click', loadPhotos);
  select.addEventListener('change', loadPhotos);
  loadBreeds();
  loadPhotos();

  // Facilita pruebas automatizadas sin exponer datos ni cambiar contenido visual.
  window.HuellasAPI = Object.freeze({service:'Dog CEO API', endpoint:API_BASE, refresh:loadPhotos});
})();
