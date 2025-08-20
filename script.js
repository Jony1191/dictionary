/* LexiMulti — static multilingual dictionary */
const lettersEl = document.getElementById('letters');
const resultsEl = document.getElementById('results');
const pagerEl = document.getElementById('pager');
const searchEl = document.getElementById('search');
const clearBtn = document.getElementById('clearBtn');
const statsEl = document.getElementById('stats');
document.getElementById('year').textContent = new Date().getFullYear();

const PAGE_SIZE = 50; // items per page
let currentLetter = 'A';
let currentPage = 1;
let indexCache = {}; // { A: [..], B: [..] }
let allCount = 0;

// Build A–Z buttons
"ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").forEach(ch => {
  const b = document.createElement('button');
  b.textContent = ch;
  b.addEventListener('click', () => {
    currentLetter = ch;
    currentPage = 1;
    searchEl.value = '';
    setActiveLetter(ch);
    loadLetter(ch);
  });
  lettersEl.appendChild(b);
});
function setActiveLetter(ch){
  [...lettersEl.children].forEach(btn => btn.classList.toggle('active', btn.textContent===ch));
}
setActiveLetter('A');

// Debounce helper
function debounce(fn, delay=200){
  let t; return (...args)=>{ clearTimeout(t); t=setTimeout(()=>fn(...args), delay); };
}

// Fetch per-letter JSON
async function loadLetter(letter){
  statsEl.textContent = 'Loading…';
  if(!indexCache[letter]){
    try{
      const res = await fetch(`data/${letter.toLowerCase()}.json`);
      if(!res.ok) throw new Error('Missing file for letter '+letter);
      indexCache[letter] = await res.json();
    }catch(e){
      indexCache[letter] = []; // gracefully handle missing letters
    }
  }
  allCount = indexCache[letter].length;
  renderTable(indexCache[letter]);
}

function renderTable(list){
  // pagination
  const start = (currentPage-1)*PAGE_SIZE;
  const slice = list.slice(start, start+PAGE_SIZE);

  resultsEl.innerHTML = '';
  for(const w of slice){
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td data-label="English">${escapeHTML(w.word)}</td>
      <td data-label="বাংলা">${escapeHTML(w.bangla||'—')}</td>
      <td data-label="हिंदी">${escapeHTML(w.hindi||'—')}</td>
      <td data-label="اُردُو">${escapeHTML(w.urdu||'—')}</td>
    `;
    resultsEl.appendChild(tr);
  }
  buildPager(list.length);
  statsEl.textContent = `${list.length.toLocaleString()} result(s) for "${currentLetter}"`;
}

function buildPager(total){
  pagerEl.innerHTML = '';
  const totalPages = Math.max(1, Math.ceil(total/PAGE_SIZE));
  const mk = (n, label=n)=>{
    const b = document.createElement('button');
    b.textContent = label;
    b.disabled = n===currentPage;
    b.addEventListener('click', ()=>{ currentPage=n; renderTable(activeList()); });
    return b;
  };
  if(currentPage>1) pagerEl.appendChild(mk(currentPage-1,'Prev'));
  const pagesToShow = [...new Set([1,2,currentPage-1,currentPage,currentPage+1,totalPages,totalPages-1])]
    .filter(p=>p>=1 && p<=totalPages).sort((a,b)=>a-b);
  pagesToShow.forEach(p=>pagerEl.appendChild(mk(p)));
  if(currentPage<totalPages) pagerEl.appendChild(mk(currentPage+1,'Next'));
}

function activeList(){
  const q = searchEl.value.trim().toLowerCase();
  const list = indexCache[currentLetter] || [];
  if(!q) return list;
  return list.filter(w => w.word.toLowerCase().includes(q));
}

searchEl.addEventListener('input', debounce(()=>{
  currentPage = 1;
  renderTable(activeList());
}, 150));

clearBtn.addEventListener('click', ()=>{
  searchEl.value=''; currentPage=1; renderTable(activeList());
});

function escapeHTML(s){ return String(s).replace(/[&<>"]/g, m=>({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m])); }

// Service worker for offline cache
if('serviceWorker' in navigator){
  window.addEventListener('load', ()=>navigator.serviceWorker.register('sw.js'));
}

// start
loadLetter('A');
