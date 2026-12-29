'use strict';

const GAMES = [
  {id:'snake',title:'الثعبان النيون',icon:'🐍',category:'classic',tag:'CLASSIC',desc:'اجمع النقاط، كبر بحذر، ولا تصطدم بنفسك.',time:'3–5 دقائق',xp:25,accent:'#38f6eb'},
  {id:'memory',title:'تحدي الذاكرة',icon:'🧠',category:'brain',tag:'BRAIN',desc:'اكشف الأزواج المتطابقة بأقل عدد من الحركات.',time:'2–4 دقائق',xp:20,accent:'#b58cff'},
  {id:'tictactoe',title:'إكس أو',icon:'⭕',category:'classic',tag:'CLASSIC',desc:'واجه الكمبيوتر وحاول بناء خط من ثلاث علامات.',time:'1–2 دقيقة',xp:15,accent:'#ff68cc'},
  {id:'rps',title:'حجر ورقة مقص',icon:'✊',category:'classic',tag:'QUICK',desc:'توقع حركة خصمك واجمع الانتصارات.',time:'دقيقة واحدة',xp:10,accent:'#ffd66b'},
  {id:'reaction',title:'سرعة الاستجابة',icon:'⚡',category:'action',tag:'REFLEX',desc:'انتظر الإشارة الخضراء واضغط بأسرع ما تستطيع.',time:'30 ثانية',xp:20,accent:'#70f5a6'},
  {id:'guess',title:'خمن الرقم',icon:'🔢',category:'brain',tag:'PUZZLE',desc:'اكتشف الرقم السري باستخدام التلميحات.',time:'1–3 دقائق',xp:15,accent:'#72a7ff'},
  {id:'clickrush',title:'جنون النقر',icon:'💥',category:'action',tag:'ARCADE',desc:'كم مرة تستطيع النقر خلال عشر ثوانٍ؟',time:'10 ثوانٍ',xp:15,accent:'#ff8c68'},
  {id:'2048',title:'2048',icon:'🧩',category:'brain',tag:'PUZZLE',desc:'ادمج الأرقام واصنع بلاطة 2048.',time:'3–8 دقائق',xp:30,accent:'#c3ef70'}
];

// عدّل هذه المصفوفة لإضافة تدويناتك أو تغيير محتواها.
const ARTICLES = [
  {id:'browser-games',number:'01',category:'تجربة رقمية',date:'دليل ممتع',read:'5 دقائق قراءة',title:'لماذا أصبحت ألعاب المتصفح مساحة رائعة للتجربة والتعلّم؟',excerpt:'من ألعاب الألغاز إلى تحديات السرعة، تمنحك ألعاب المتصفح طريقة سريعة لاكتشاف أفكار جديدة وتطوير مهاراتك دون تثبيت برامج إضافية.',body:['ألعاب المتصفح ليست مجرد وسيلة لتمضية الوقت؛ إنها مساحة صغيرة للتجربة. تفتح اللعبة من رابط، تفهم قواعدها بسرعة، ثم تبدأ بمحاولة تحسين نتيجتك. هذه البساطة هي سر جاذبيتها.','يمكن لألعاب الذاكرة أن تدرب الانتباه، وتمنحك ألعاب الألغاز فرصة للتفكير المنطقي، بينما تختبر ألعاب رد الفعل سرعة استجابتك. الأهم أن تختار التحدي باعتدال وأن تستمتع بالتجربة.','في TADJROBA جمعنا ألعابًا خفيفة تعمل مباشرة داخل الصفحة، حتى تتمكن من الانتقال من القراءة إلى اللعب دون تنزيل ملفات أو إنشاء حساب.']},
  {id:'small-games',number:'02',category:'أفكار',date:'ملاحظات',read:'3 دقائق قراءة',title:'اللعبة الصغيرة قد تصنع استراحة كبيرة',excerpt:'ليست كل تجربة ممتعة بحاجة إلى عالم ضخم ورسومات معقدة. أحيانًا تكفي فكرة واحدة وقواعد واضحة.',body:['اللعبة الجيدة لا تقاس بحجمها فقط. قد تكون جولة قصيرة من حجر ورقة مقص أو محاولة جديدة في لعبة أرقام كافية لتغيير إيقاع يوم مزدحم.','التصميم البسيط يساعد اللاعب على فهم الهدف بسرعة. وعندما تكون المحاولة قصيرة، يصبح من السهل العودة إلى نشاطك الأساسي دون أن تضيع وقتًا طويلًا.']},
  {id:'web-first',number:'03',category:'تقنية',date:'من وراء الشاشة',read:'4 دقائق قراءة',title:'ماذا يحدث عندما تلعب لعبة داخل المتصفح؟',excerpt:'HTML يبني الهيكل، وCSS يمنح اللعبة شكلها، أما JavaScript فيحرك الأحداث ويستجيب لضغطاتك.',body:['تعتمد ألعاب الويب البسيطة غالبًا على ثلاث تقنيات أساسية. HTML ينظم عناصر الصفحة مثل الأزرار ولوحة اللعب، وCSS ينسق الألوان والحركة، وJavaScript يطبق القواعد ويحدث النتيجة.','لهذا يمكن تشغيل كثير من الألعاب دون تثبيت برنامج مستقل. يحمّل المتصفح الملفات ويشغلها محليًا، وقد تحفظ بعض الألعاب أفضل نتائجك في مساحة التخزين المحلية للمتصفح.']}
];

const $ = (selector, root=document) => root.querySelector(selector);
const $$ = (selector, root=document) => [...root.querySelectorAll(selector)];
const storage = {
  get(key, fallback){ try { const value=localStorage.getItem(key); return value===null?fallback:JSON.parse(value); } catch { return fallback; } },
  set(key, value){ try { localStorage.setItem(key,JSON.stringify(value)); } catch {} }
};
let activeFilter='all';
let toastTimer;

function showToast(message){
  const toast=$('#toast'); if(!toast) return;
  toast.textContent=message; toast.classList.add('show');
  clearTimeout(toastTimer); toastTimer=setTimeout(()=>toast.classList.remove('show'),2500);
}
function getXP(){return Number(storage.get('tadjroba-xp',0))||0;}
function setXP(value){storage.set('tadjroba-xp',Math.max(0,Number(value)||0));updateXP();}
function updateXP(){
  const xp=getXP(); const hero=$('#heroXp'), total=$('#totalXp');
  if(hero) hero.textContent=xp; if(total) total.textContent=xp;
}
function addXP(amount, gameTitle){
  setXP(getXP()+amount);
  showToast(`رائع! +${amount} XP${gameTitle?' — '+gameTitle:''}`);
}
window.TADJROBA={addXP,showToast,storage,getXP};

function renderGames(){
  const grid=$('#gamesGrid'); if(!grid)return;
  const query=($('#gameSearch')?.value||'').trim().toLowerCase();
  const filtered=GAMES.filter(g=>(activeFilter==='all'||g.category===activeFilter)&&(!query||`${g.title} ${g.desc} ${g.tag}`.toLowerCase().includes(query)));
  if(!filtered.length){grid.innerHTML='<div class="empty-state">لم نعثر على لعبة بهذا الاسم. جرّب كلمة أخرى ✦</div>';return;}
  grid.innerHTML=filtered.map(g=>`<article class="game-card" style="--accent:${g.accent}" data-launch="${g.id}" tabindex="0" role="button" aria-label="العب ${g.title}">
    <div class="game-card-top"><span class="game-icon">${g.icon}</span><span class="game-tag">${g.tag}</span></div>
    <h3>${g.title}</h3><p>${g.desc}</p>
    <div class="game-card-bottom"><span>◷ ${g.time}</span><b>+${g.xp} XP ↙</b></div>
  </article>`).join('');
  $('#heroGameCount').textContent=String(GAMES.length).padStart(2,'0');
}
function renderArticles(){
  const grid=$('#articlesGrid'); if(!grid)return;
  grid.innerHTML=ARTICLES.slice(1).map(a=>`<article class="article-card">
    <span class="article-number">/ ${a.number}</span><div class="article-meta"><span>${a.category}</span><span>•</span><span>${a.read}</span></div>
    <h3>${a.title}</h3><p>${a.excerpt}</p><div class="article-bottom"><span>${a.date}</span><a href="#" data-post="${a.id}">اقرأ المزيد ←</a></div>
  </article>`).join('');
}
function openGame(id){
  const game=GAMES.find(g=>g.id===id); if(!game)return;
  $('#modalIcon').textContent=game.icon; $('#modalTitle').textContent=game.title;
  const modal=$('#gameModal'); modal.classList.add('open'); modal.setAttribute('aria-hidden','false'); document.body.style.overflow='hidden';
  const root=$('#gameRoot'); root.innerHTML='';
  delete root.dataset.rewarded;
  const reward=(message)=>{if(!root.dataset.rewarded){root.dataset.rewarded='yes';addXP(game.xp,game.title);} if(message) showToast(message);};
  if(typeof window.mountGame==='function') window.mountGame(root,id,reward);
  $('#closeModal').focus();
}
function closeGame(){
  const modal=$('#gameModal'); if(!modal.classList.contains('open'))return;
  modal.classList.remove('open'); modal.setAttribute('aria-hidden','true'); document.body.style.overflow='';
  if(typeof window.destroyGame==='function')window.destroyGame();
  $('#gameRoot').innerHTML='';
}
function openArticle(id){
  const article=ARTICLES.find(a=>a.id===id); if(!article)return;
  $('#readerTitle').textContent=article.title;
  $('#readerMeta').innerHTML=`<span class="category-pill">${article.category}</span><span>•</span><span>${article.read}</span><span>•</span><span>${article.date}</span>`;
  $('#readerBody').innerHTML=article.body.map((paragraph,i)=>`${i===1?'<h3>الفكرة ببساطة</h3>':''}<p>${paragraph}</p>`).join('');
  const modal=$('#articleModal');modal.classList.add('open');modal.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';
}
function closeArticle(){const modal=$('#articleModal');modal.classList.remove('open');modal.setAttribute('aria-hidden','true');document.body.style.overflow='';}

// Delegated events keep dynamically rendered cards interactive.
document.addEventListener('click',event=>{
  const launch=event.target.closest('[data-launch]'); if(launch){openGame(launch.dataset.launch);return;}
  const post=event.target.closest('[data-post]'); if(post){event.preventDefault();openArticle(post.dataset.post);return;}
  if(event.target.matches('[data-close-modal]'))closeGame();
  if(event.target.matches('[data-close-article]'))closeArticle();
});
document.addEventListener('keydown',event=>{
  if(event.key==='Escape'){closeGame();closeArticle();}
  if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='k'){$('#gameSearch').focus();event.preventDefault();}
  const card=event.target.closest?.('.game-card'); if(card&&(event.key==='Enter'||event.key===' ')){event.preventDefault();openGame(card.dataset.launch);}
});
$('#closeModal')?.addEventListener('click',closeGame);
$('#closeArticle')?.addEventListener('click',closeArticle);
$('#gameSearch')?.addEventListener('input',renderGames);
$$('.filter-tab').forEach(btn=>btn.addEventListener('click',()=>{
  activeFilter=btn.dataset.filter; $$('.filter-tab').forEach(b=>b.classList.toggle('active',b===btn));renderGames();
}));
$('#themeToggle')?.addEventListener('click',()=>{
  document.body.classList.toggle('light-mode');storage.set('tadjroba-theme',document.body.classList.contains('light-mode')?'light':'dark');
  $('#themeToggle').textContent=document.body.classList.contains('light-mode')?'☾':'☼';
});
if(storage.get('tadjroba-theme','dark')==='light'){document.body.classList.add('light-mode');$('#themeToggle').textContent='☾';}
$('#mobileMenuBtn')?.addEventListener('click',()=>{
  const nav=$('#mainNav');nav.classList.toggle('open');$('#mobileMenuBtn').setAttribute('aria-expanded',String(nav.classList.contains('open')));
});
$$('.nav-link').forEach(link=>link.addEventListener('click',()=>$('#mainNav').classList.remove('open')));
const sections=$$('main section[id]');
if('IntersectionObserver'in window){const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){$$('.nav-link').forEach(link=>link.classList.toggle('active',link.getAttribute('href')==='#'+entry.target.id));}}),{rootMargin:'-35% 0px -55% 0px'});sections.forEach(s=>observer.observe(s));}
window.addEventListener('scroll',()=>{
  const scrollable=document.documentElement.scrollHeight-window.innerHeight;
  $('#scrollProgress').style.width=(scrollable>0?(window.scrollY/scrollable)*100:0)+'%';
  $('#backToTop').classList.toggle('show',window.scrollY>500);
},{passive:true});
$('#backToTop')?.addEventListener('click',()=>window.scrollTo({top:0,behavior:'smooth'}));
$('#yearNow').textContent=new Date().getFullYear();
renderGames();renderArticles();updateXP();
