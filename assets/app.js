/* Huellas que Salvan · Fase 3. Catálogo de perfiles ficticios; formularios de registro local en assets/registro.js y API de razas en assets/api-integration.js. */
(() => {
  'use strict';
  const dogs = [
    {id:'luna',name:'Luna',age:'2 años',size:'Mediano',sex:'Hembra',tag:'Tranquila',description:'Cariñosa y curiosa; disfruta los paseos tranquilos.',story:'Luna es una perrita ilustrativa que representa a quienes buscan un hogar paciente y lleno de atención. Su historia se creó exclusivamente para este ejercicio académico.'},
    {id:'max',name:'Max',age:'1 año',size:'Grande',sex:'Macho',tag:'Juguetón',description:'Activo y muy sociable; disfruta correr y jugar.',story:'Max es un personaje ficticio del catálogo. Su ficha demuestra cómo se presentaría la descripción del temperamento y cuidados.'},
    {id:'nala',name:'Nala',age:'3 años',size:'Pequeño',sex:'Hembra',tag:'Dulce',description:'Le gustan las rutinas y los lugares acogedores.',story:'Nala no representa a un animal real en adopción. Es un ejemplo del formato de perfil para animales pequeños.'},
    {id:'toby',name:'Toby',age:'8 meses',size:'Pequeño',sex:'Macho',tag:'Curioso',description:'Explorador, expresivo y lleno de energía.',story:'Toby es una muestra gráfica del catálogo de Huellas que Salvan, con datos simulados y sin refugio asociado.'},
    {id:'coco',name:'Coco',age:'4 años',size:'Mediano',sex:'Macho',tag:'Leal',description:'Amigable, calmado y compañero de descanso.',story:'Coco es otro perfil de prueba para ejemplificar búsquedas por edad, tamaño y características.'},
    {id:'miel',name:'Miel',age:'2 años',size:'Grande',sex:'Hembra',tag:'Cariñosa',description:'Disfruta la compañía y los paseos al aire libre.',story:'Miel es una mascota ficticia diseñada para mostrar cómo aparecerían los registros de adopción.'}
  ];
  // Fotos documentales de perros reales. Los nombres y fichas son ficticios.
  // Las fotografías están incluidas en assets/img/; los SVG son respaldo local.
  const photoUrls = {
  "luna": "assets/img/luna.jpg",
  "max": "assets/img/max.jpg",
  "nala": "assets/img/nala.jpg",
  "toby": "assets/img/toby.jpg",
  "coco": "assets/img/coco.jpg",
  "miel": "assets/img/miel.jpg"
};
  const photoSrc = (id) => photoUrls[id] || `assets/img/${id}.svg`;
  document.addEventListener('error', (event) => {
    const image = event.target;
    if (!(image instanceof HTMLImageElement) || image.dataset.photoFailed === 'true') return;
    if (image.dataset.fallback) {
      image.dataset.photoFailed = 'true';
      image.src = image.dataset.fallback;
    }
  }, true);
  const qs = (selector,scope=document) => scope.querySelector(selector);
  const qsa = (selector,scope=document) => Array.from(scope.querySelectorAll(selector));
  function notify(msg) {
    const body=qs('#notificationBody'),el=qs('#notificationToast');
    if(!body||!el)return;
    body.textContent=msg;
    if(window.bootstrap) bootstrap.Toast.getOrCreateInstance(el,{delay:6000}).show();
    else alert(msg);
  }
  const getFaves=()=>{try{return JSON.parse(localStorage.getItem('huellas-favorites-v1')||'[]')}catch{return[]}};
  function setFavorite(id){const list=new Set(getFaves());if(list.has(id))list.delete(id);else list.add(id);try{localStorage.setItem('huellas-favorites-v1',JSON.stringify([...list]))}catch{};qsa(`[data-favorite="${id}"]`).forEach(x=>{const active=list.has(id);x.classList.toggle('is-favorite',active);x.setAttribute('aria-pressed',String(active));x.setAttribute('aria-label',active?`Quitar a ${id} de favoritos`:`Marcar a ${id} como favorito`);x.textContent=active?'♥':'♡'});notify(list.has(id)?'Favorito guardado en este navegador.':'Favorito quitado.');}
  function card(d){const isFave=getFaves().includes(d.id);return `<div class="col-sm-6 col-lg-4"><article class="dog-card"><div class="dog-image"><img src="${photoSrc(d.id)}" data-fallback="assets/img/${d.id}.svg" alt="Fotografía de referencia de un perro real para el perfil ficticio ${d.name}" loading="eager"><span class="dog-label">${d.tag}</span><button class="fav-button ${isFave?'is-favorite':''}" type="button" data-favorite="${d.id}" aria-pressed="${isFave}" aria-label="${isFave?'Quitar':'Marcar'} a ${d.name} como favorito">${isFave?'♥':'♡'}</button></div><div class="dog-content"><h3 class="dog-title">${d.name}</h3><div class="dog-meta">${d.sex} · ${d.age} · ${d.size}</div><p class="dog-desc">${d.description}</p><button class="btn btn-outline-forest" type="button" data-dog="${d.id}">Conocer su historia <span aria-hidden="true">↗</span></button></div></article></div>`}
  function renderDogs(){const grid=qs('#dogGrid');if(!grid)return;const search=(qs('#searchDog')?.value||'').trim().toLocaleLowerCase('es'),size=qs('#sizeFilter')?.value||'todos',sex=qs('#sexFilter')?.value||'todos';const matches=dogs.filter(d=>(size==='todos'||d.size===size)&&(sex==='todos'||d.sex===sex)&&(d.name+' '+d.description+' '+d.tag+' '+d.size).toLocaleLowerCase('es').includes(search));grid.innerHTML=matches.map(card).join('');qs('#resultsCount').textContent=String(matches.length);qs('#noResults').classList.toggle('d-none',matches.length!==0)}
  const featured=qs('#featuredDogs');if(featured)featured.innerHTML=dogs.slice(0,3).map(card).join('');
  ['#searchDog','#sizeFilter','#sexFilter'].forEach(sel=>qs(sel)?.addEventListener('input',renderDogs));
  qs('#clearFilters')?.addEventListener('click',()=>{qs('#searchDog').value='';qs('#sizeFilter').value='todos';qs('#sexFilter').value='todos';renderDogs()});renderDogs();
  document.addEventListener('click',event=>{
    const fav=event.target.closest('[data-favorite]');if(fav){setFavorite(fav.dataset.favorite);return}
    const btn=event.target.closest('[data-dog]');if(btn){const d=dogs.find(x=>x.id===btn.dataset.dog);if(!d)return;const modal=qs('#dogModal');if(!modal){location.href='adoptar.html';return}qs('#modalDogImage').dataset.photoFailed='false';qs('#modalDogImage').dataset.fallback=`assets/img/${d.id}.svg`;qs('#modalDogImage').src=photoSrc(d.id);qs('#modalDogImage').alt=`Fotografía de referencia de perro para la ficha ficticia de ${d.name}`;qs('#dogModalTitle').textContent=d.name;qs('#modalDogMeta').textContent=`${d.sex} · ${d.age} · ${d.size}`;qs('#modalDogStory').textContent=d.story;bootstrap.Modal.getOrCreateInstance(modal).show();}

  });
  // Formularios de registro en assets/registro.js; API REST de razas en api-integration.js.
})();
