// Dimas & Awalia — invitation interactions
const WEDDING_DATE = new Date('2026-12-28T08:00:00+07:00');
const WHATSAPP_NUMBERS = ['6285882445257','6285882445255'];
// Optional: isi URL dan anon key Supabase setelah membuat project.
const SUPABASE_URL = '';
const SUPABASE_ANON_KEY = '';
const supabaseClient = (SUPABASE_URL && SUPABASE_ANON_KEY && window.supabase)
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;

const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
let toastTimer;
function toast(message){
  const el=$('#toast'); el.textContent=message; el.classList.add('show');
  clearTimeout(toastTimer); toastTimer=setTimeout(()=>el.classList.remove('show'),2400);
}
function updateCountdown(){
  let diff=Math.max(0,WEDDING_DATE-Date.now());
  const values={days:Math.floor(diff/86400000),hours:Math.floor(diff/3600000)%24,minutes:Math.floor(diff/60000)%60,seconds:Math.floor(diff/1000)%60};
  Object.entries(values).forEach(([key,value])=>{const node=$(`[data-${key}]`);if(node)node.textContent=String(value).padStart(key==='days'?3:2,'0')});
}
updateCountdown();setInterval(updateCountdown,1000);

function petals(amount=16){
  const layer=$('#petalLayer');
  for(let i=0;i<amount;i++){
    const p=document.createElement('i');p.className='petal';
    p.style.left=Math.random()*100+'%';
    p.style.animationDuration=(7+Math.random()*8)+'s';
    p.style.animationDelay=(Math.random()*5)+'s';
    p.style.setProperty('--drift',(Math.random()*220-110)+'px');
    p.style.transform=`rotate(${Math.random()*360}deg)`;
    layer.appendChild(p);setTimeout(()=>p.remove(),16000);
  }
}
setInterval(()=>{if(!document.hidden && document.body.classList.contains('unlocked'))petals(3)},1200);
$('#openEnvelope').addEventListener('click',()=>{
  $('#envelopeScene').classList.add('opened');petals(28);
  toast('Segel terbuka — lanjutkan ke undangan ♡');
});
$('#enterInvitation').addEventListener('click',()=>{
  $('#envelopeScene').classList.add('opened');
  document.body.classList.remove('locked');document.body.classList.add('unlocked');
  $('#invitation').scrollIntoView({behavior:'smooth'});
  petals(32);
});

const revealObserver=new IntersectionObserver(entries=>{
  entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('visible');revealObserver.unobserve(entry.target)}});
},{threshold:.12,rootMargin:'0px 0px -35px 0px'});
$$('.reveal').forEach(el=>revealObserver.observe(el));

$$('[data-copy]').forEach(btn=>btn.addEventListener('click',async()=>{
  try{await navigator.clipboard.writeText(btn.dataset.copy);btn.textContent='TERSALIN ✓';toast('Nomor rekening berhasil disalin');}
  catch(e){const t=document.createElement('textarea');t.value=btn.dataset.copy;document.body.appendChild(t);t.select();document.execCommand('copy');t.remove();btn.textContent='TERSALIN ✓';toast('Nomor rekening berhasil disalin');}
  setTimeout(()=>btn.textContent='SALIN NOMOR',2200);
}));

$('#rsvpForm').addEventListener('submit',e=>{
  e.preventDefault();
  const name=$('#guestName').value.trim(),count=$('#guestCount').value,status=$('#attendance').value;
  if(!name)return;
  const message=`Assalamu’alaikum, saya ingin mengonfirmasi undangan pernikahan Dimas & Awalia.%0A%0ANama: ${encodeURIComponent(name)}%0AJumlah hadir: ${count} orang%0AKonfirmasi: ${encodeURIComponent(status)}%0A%0ATerima kasih.`;
  const target=WHATSAPP_NUMBERS[0];
  window.open(`https://wa.me/${target}?text=${message}`,'_blank','noopener');
});

const reactionCounts={like:0,funny:0,love:0,wow:0,sad:0};
$$('[data-reaction]').forEach(btn=>btn.addEventListener('click',()=>{
  const key=btn.dataset.reaction;
  reactionCounts[key]++;
  btn.querySelector('b').textContent=reactionCounts[key];
  btn.classList.add('active');
}));

function localComments(){try{return JSON.parse(localStorage.getItem('dimasAwaliaComments')||'[]')}catch{return[]}}
function renderComments(items){
  const list=$('#commentList');list.innerHTML='';
  if(!items.length){list.innerHTML='<p class="empty-state">Jadilah yang pertama mengirimkan ucapan ♡</p>';return}
  items.slice(0,40).forEach(item=>{
    const card=document.createElement('article');card.className='comment-item';
    const name=document.createElement('b');name.textContent=item.name;
    const text=document.createElement('p');text.textContent=item.message;
    card.append(name,text);list.append(card);
  });
}
async function loadComments(){
  if(supabaseClient){
    const {data,error}=await supabaseClient.from('wedding_comments').select('name,message,created_at').order('created_at',{ascending:false}).limit(40);
    if(!error){renderComments(data||[]);$('#dbStatus').textContent='Ucapan tersimpan secara online.';return}
    $('#dbStatus').textContent='Database online belum dapat diakses. Ucapan sementara disimpan di perangkat ini.';
  }
  renderComments(localComments());
}
$('#commentForm').addEventListener('submit',async e=>{
  e.preventDefault();
  const name=$('#commentName').value.trim(),message=$('#commentText').value.trim();
  if(!name||!message)return;
  const item={name,message,created_at:new Date().toISOString()};
  if(supabaseClient){
    const {error}=await supabaseClient.from('wedding_comments').insert({name,message});
    if(error){toast('Gagal menyimpan online. Coba lagi.');return}
    await loadComments();
  }else{
    const items=[item,...localComments()].slice(0,40);localStorage.setItem('dimasAwaliaComments',JSON.stringify(items));renderComments(items);
  }
  e.target.reset();toast('Terima kasih atas doa dan ucapannya ♡');
});
loadComments();

// Music: pilih file MP3 milik sendiri agar tidak membebani halaman atau melanggar hak cipta.
const music=$('#bgMusic'),musicButton=$('#musicButton'),musicFile=$('#musicFile');
musicButton.addEventListener('click',()=>{
  if(!music.src){musicFile.click();return}
  if(music.paused){music.play().then(()=>{musicButton.classList.add('playing');toast('Musik diputar')}).catch(()=>toast('Sentuh tombol musik sekali lagi'))}
  else{music.pause();musicButton.classList.remove('playing');toast('Musik dijeda')}
});
musicFile.addEventListener('change',()=>{
  const file=musicFile.files?.[0];if(!file)return;
  if(music.src.startsWith('blob:'))URL.revokeObjectURL(music.src);
  music.src=URL.createObjectURL(file);
  music.play().then(()=>{musicButton.classList.add('playing');toast('Musik pilihan diputar')}).catch(()=>toast('Musik siap diputar'));
});
