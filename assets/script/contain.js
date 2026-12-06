/* Carousel / rows script */
const defaultGames = {
  forYou: [
    {id:'g1',title:'Free Guy',poster:'/image/profilepp.jpg',src:'/gif/gif-1.html',price:'from $4.99'},
    {id:'g2',title:'Free Guy',poster:'/image/camera 8090.jpg',src:'/gif/gif-1.html',price:'from $4.99'},
    {id:'g3',title:'Free Guy',poster:'/image/cars2.jpg',src:'/gif/gif-1.html',price:'from $4.99'},
    {id:'g4',title:'Aliens',poster:'/image/cars.jpg',src:'/gif/gif-1.html',price:'from $4.99'},
    {id:'g5',title:'Alien Romulus',poster:'/image/gta.jpg   ',src:'/gif/gif-1.html',price:'from $4.99'}
  ],
  deals: [
    {id:'d1',title:'Skate (bundle)',poster:'',src:'',price:'Free'},
    {id:'d2',title:'Mini Racing',poster:'/image/profilepp.jpg',src:'/gif/gif-1.html',price:'$1.99'},
    {id:'d3',title:'Free Guy',poster:'/image/profilepp.jpg',src:'/gif/gif-1.html',price:'from $4.99'},
    {id:'d4',title:'Free Guy',poster:'/image/profilepp.jpg',src:'/gif/gif-1.html',price:'from $4.99'},
    {id:'d5',title:'Free Guy',poster:'/image/profilepp.jpg',src:'/gif/gif-1.html',price:'from $4.99'},
  ],
  favorites: [
    {id:'f1',title:'Hamnet',poster:'/image/profilepp.jpg',src:'/gif/gif-1.html',price:''},
    {id:'f2',title:'Sinners',poster:'/image/profilepp.jpg',src:'/gif/gif-1.html',price:''},
    {id:'f3',title:'Free Guy',poster:'/image/profilepp.jpg',src:'/gif/gif-1.html',price:'from $4.99'},
    {id:'f4',title:'Free Guy',poster:'/image/profilepp.jpg',src:'/gif/gif-1.html',price:'from $4.99'},
    {id:'f5',title:'Free Guy',poster:'/image/profilepp.jpg',src:'/gif/gif-1.html',price:'from $4.99'},
  ]
};

function loadGames(){
  try{const stored = JSON.parse(localStorage.getItem('games_v1')||'null');
    if(stored) return stored;
  }catch(e){}
  return defaultGames;
}

function saveGames(data){
  localStorage.setItem('games_v1', JSON.stringify(data));
}

let gameData = loadGames();

function el(tag,cls){const e=document.createElement(tag);if(cls)e.className=cls;return e}

function renderHero(){
  const hero = document.getElementById('hero-scroll');
  hero.innerHTML='';
  (gameData.forYou||[]).slice(0,5).forEach(g=>{
    const card = el('div','hero-card');
    const label = el('div','label'); label.textContent = g.title;
    if(g.poster){ card.style.backgroundImage = `url(${g.poster})`; card.style.backgroundSize='cover'; }
    card.appendChild(label);
    hero.appendChild(card);
  });
}

function renderRows(){
  [['forYou','row-forYou'],['deals','row-deals'],['favorites','row-favorites']].forEach(([key,id])=>{
    const track = document.getElementById(id);
    track.innerHTML='';
    (gameData[key]||[]).forEach(g=>{
      const card = el('div','card');
      const img = el('img'); img.alt=g.title; img.loading='lazy';
      if(g.poster) img.src = g.poster; else img.src='/image/profilepp.jpg';
      card.appendChild(img);
      const meta = el('div','meta');
      const t = el('p','title'); t.textContent = g.title; const s = el('p','sub'); s.textContent = g.src? 'Playable' : (g.price||'');
      meta.appendChild(t); meta.appendChild(s);
      card.appendChild(meta);
      if(g.price) { const b=el('div','price-badge'); b.textContent = g.price; card.appendChild(b); }
      // open on click / double-click for convenience
      card.addEventListener('click', ()=>{
        if(g.src) window.open(g.src,'_blank'); else alert('This item has no web preview. Use Download or add a preview URL.');
      });
      card.addEventListener('dblclick', ()=>{ if(g.src) window.open(g.src,'_blank'); });
      track.appendChild(card);
    });
  });
}

function openAdd(){ document.getElementById('add-modal').classList.remove('hidden'); }
function closeAdd(){ document.getElementById('add-modal').classList.add('hidden'); }

document.getElementById('add-game').addEventListener('click', openAdd);
document.getElementById('add-cancel').addEventListener('click', closeAdd);
document.getElementById('add-save').addEventListener('click', ()=>{
  const title = document.getElementById('add-title').value.trim();
  const section = document.getElementById('add-section').value;
  const src = document.getElementById('add-src').value.trim();
  const poster = document.getElementById('add-poster').value.trim();
  if(!title) return alert('Title required');
  const item = {id:Date.now().toString(36),title,src,poster,price:''};
  gameData[section] = gameData[section]||[]; gameData[section].unshift(item);
  saveGames(gameData); renderRows(); renderHero(); closeAdd();
  // clear inputs
  document.getElementById('add-title').value='';
  document.getElementById('add-src').value='';
  document.getElementById('add-poster').value='';
});

// Initial render
renderHero(); renderRows();

// carousel scroll helpers
function scrollTrackBy(id, offset){
  const track = document.getElementById(id);
  if(!track) return;
  track.scrollBy({left: offset, behavior: 'smooth'});
}

// attach nav arrows
document.querySelectorAll('.nav-arrow').forEach(btn=>{
  btn.addEventListener('click', ()=>{
    const id = btn.dataset.target;
    const track = document.getElementById(id);
    if(!track) return;
    const card = track.querySelector('.card');
    const step = card ? card.clientWidth * 3 : track.clientWidth * 0.7;
    scrollTrackBy(id, btn.classList.contains('left') ? -step : step);
  });
});

// keyboard navigation: focus a track and use left/right
document.querySelectorAll('.row-track').forEach(track=>{
  track.addEventListener('keydown', (e)=>{
    if(e.key === 'ArrowLeft') { scrollTrackBy(track.id, -250); e.preventDefault(); }
    if(e.key === 'ArrowRight') { scrollTrackBy(track.id, 250); e.preventDefault(); }
  });
});

// allow arrow keys to move the hero
document.querySelectorAll('.hero-arrow').forEach(btn=>{
  btn.addEventListener('click', ()=>{
    const hero = document.getElementById('hero-scroll');
    const step = 420;
    hero.scrollBy({left: btn.classList.contains('left') ? -step : step, behavior:'smooth'});
  });
});

// accessibility: focus first card
document.addEventListener('DOMContentLoaded', ()=>{
  const firstCard = document.querySelector('.card'); if(firstCard) firstCard.setAttribute('tabindex','0');
});


x 