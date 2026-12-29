'use strict';

let activeGameCleanup = () => {};
const gameEl = (root, selector) => root.querySelector(selector);
const shuffle = array => [...array].sort(() => Math.random() - .5);
const gameShell = (instructions, content) => `<div class="game-panel"><p class="game-instructions">${instructions}</p>${content}</div>`;
const controls = (buttons='') => `<div class="game-controls">${buttons}</div>`;
const btn = (label, action, extra='') => `<button class="game-btn ${extra}" data-action="${action}">${label}</button>`;

function mountSnake(root, reward){
  root.innerHTML=gameShell('حرّك الثعبان بالأسهم أو أزرار الاتجاهات. اجمع النقاط وتجنب الجدار وذيلك.',`
    <div class="game-statline"><span>النقاط: <b id="snakeScore">0</b></span><span>أفضل نتيجة: <b id="snakeBest">0</b></span></div>
    <canvas class="snake-canvas" id="snakeCanvas" width="360" height="360" aria-label="لوحة لعبة الثعبان"></canvas>
    <div class="game-status" id="snakeStatus">اضغط ابدأ للعب</div>
    ${controls(btn('ابدأ / أعد اللعب','snake-start'))}
    <div class="dpad"><button class="up" data-dir="up">▲</button><button class="left" data-dir="left">◀</button><button class="down" data-dir="down">▼</button><button class="right" data-dir="right">▶</button></div>`);
  const canvas=gameEl(root,'#snakeCanvas'),ctx=canvas.getContext('2d'),size=18,cells=20;
  let snake,dir,nextDir,food,score,timer,running=false;
  let best=Number(localStorage.getItem('tadjroba-snake-best')||0);gameEl(root,'#snakeBest').textContent=best;
  const placeFood=()=>{let p;do{p={x:Math.floor(Math.random()*cells),y:Math.floor(Math.random()*cells)}}while(snake.some(s=>s.x===p.x&&s.y===p.y));return p;};
  const draw=()=>{
    ctx.fillStyle='#080b19';ctx.fillRect(0,0,360,360);
    ctx.strokeStyle='rgba(56,246,235,.055)';ctx.lineWidth=1;
    for(let i=0;i<=cells;i++){ctx.beginPath();ctx.moveTo(i*size,0);ctx.lineTo(i*size,360);ctx.stroke();ctx.beginPath();ctx.moveTo(0,i*size);ctx.lineTo(360,i*size);ctx.stroke();}
    ctx.fillStyle='#ff58ce';ctx.shadowColor='#ff58ce';ctx.shadowBlur=15;ctx.beginPath();ctx.arc(food.x*size+9,food.y*size+9,6,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;
    snake.forEach((p,i)=>{ctx.fillStyle=i===0?'#38f6eb':'#25a9ad';ctx.shadowColor='#38f6eb';ctx.shadowBlur=i===0?12:4;ctx.beginPath();ctx.roundRect(p.x*size+2,p.y*size+2,14,14,4);ctx.fill();});ctx.shadowBlur=0;
  };
  const reset=()=>{clearInterval(timer);snake=[{x:10,y:10},{x:9,y:10},{x:8,y:10}];dir={x:1,y:0};nextDir=dir;food=placeFood();score=0;running=true;gameEl(root,'#snakeScore').textContent=0;gameEl(root,'#snakeStatus').textContent='اللعب جارٍ...';draw();timer=setInterval(tick,115);};
  const finish=()=>{clearInterval(timer);running=false;gameEl(root,'#snakeStatus').textContent=`انتهت اللعبة! نتيجتك ${score}. اضغط للعب مجددًا.`;if(score>best){best=score;localStorage.setItem('tadjroba-snake-best',best);gameEl(root,'#snakeBest').textContent=best;}if(score>=5)reward();};
  const tick=()=>{dir=nextDir;const head={x:snake[0].x+dir.x,y:snake[0].y+dir.y};const hitBody=snake.slice(0,-1).some(p=>p.x===head.x&&p.y===head.y);if(head.x<0||head.y<0||head.x>=cells||head.y>=cells||hitBody){finish();return;}snake.unshift(head);if(head.x===food.x&&head.y===food.y){score++;gameEl(root,'#snakeScore').textContent=score;food=placeFood();}else snake.pop();draw();};
  const setDirection=name=>{const map={up:{x:0,y:-1},down:{x:0,y:1},left:{x:-1,y:0},right:{x:1,y:0}};const n=map[name];if(n&&!(n.x===-dir.x&&n.y===-dir.y))nextDir=n;};
  const key=e=>{const map={ArrowUp:'up',w:'up',ArrowDown:'down',s:'down',ArrowLeft:'left',a:'left',ArrowRight:'right',d:'right'};if(map[e.key]&&root.isConnected){e.preventDefault();setDirection(map[e.key]);}};
  const click=e=>{const d=e.target.closest('[data-dir]');if(d)setDirection(d.dataset.dir);if(e.target.closest('[data-action="snake-start"]'))reset();};
  document.addEventListener('keydown',key);root.addEventListener('click',click);draw();
  activeGameCleanup=()=>{clearInterval(timer);document.removeEventListener('keydown',key);root.removeEventListener('click',click);};
}

function mountMemory(root,reward){
  const symbols=['🍉','🚀','🎧','🪐','🍄','💎','🦋','🎲'];let deck,first=null,lock=false,moves=0,matches=0;
  root.innerHTML=gameShell('اكشف بطاقتين في كل مرة، وابحث عن جميع الأزواج المتطابقة.',`<div class="game-statline"><span>الحركات: <b id="memMoves">0</b></span><span>الأزواج: <b id="memPairs">0 / 8</b></span></div><div class="game-board memory-board" id="memoryBoard"></div><div class="game-status" id="memStatus">هل ذاكرتك جاهزة؟</div>${controls(btn('خلط وإعادة','memory-reset','secondary'))}`);
  const board=gameEl(root,'#memoryBoard');
  function setup(){deck=shuffle([...symbols,...symbols]).map((symbol,index)=>({symbol,index,open:false,matched:false}));first=null;lock=false;moves=0;matches=0;gameEl(root,'#memMoves').textContent='0';gameEl(root,'#memPairs').textContent='0 / 8';gameEl(root,'#memStatus').textContent='ابدأ بكشف بطاقتين';board.innerHTML=deck.map((_,i)=>`<button class="memory-tile" data-card="${i}" aria-label="بطاقة مخفية">?</button>`).join('');}
  function click(e){const tile=e.target.closest('[data-card]');if(!tile||lock)return;const index=Number(tile.dataset.card),card=deck[index];if(card.open||card.matched)return;card.open=true;tile.textContent=card.symbol;tile.classList.add('flipped');tile.setAttribute('aria-label',card.symbol);if(first===null){first=index;return;}moves++;gameEl(root,'#memMoves').textContent=moves;const other=deck[first];if(other.symbol===card.symbol){other.matched=true;card.matched=true;matches++;gameEl(root,'#memPairs').textContent=`${matches} / 8`;$$('.memory-tile',board).forEach((b,i)=>{if(i===first||i===index)b.classList.add('matched');});first=null;if(matches===8){gameEl(root,'#memStatus').textContent=`ممتاز! أنهيتها في ${moves} حركة.`;reward();}}else{lock=true;const previous=first;first=null;setTimeout(()=>{if(!root.isConnected)return;deck[previous].open=false;card.open=false;const a=board.querySelector(`[data-card="${previous}"]`),b=board.querySelector(`[data-card="${index}"]`);if(a){a.textContent='?';a.classList.remove('flipped');a.setAttribute('aria-label','بطاقة مخفية');}if(b){b.textContent='?';b.classList.remove('flipped');b.setAttribute('aria-label','بطاقة مخفية');}lock=false;},650);}}
  board.addEventListener('click',click);root.addEventListener('click',e=>{if(e.target.closest('[data-action="memory-reset"]'))setup();});setup();activeGameCleanup=()=>{};
}

function mountTicTacToe(root,reward){
  let board,over=false,turnTimer;
  root.innerHTML=gameShell('أنت ✕ والكمبيوتر ◯. كوّن خطًا من ثلاث علامات أفقيًا أو عموديًا أو قطريًا.',`<div class="game-statline"><span>أنت: <b id="tttYou">0</b></span><span>الكمبيوتر: <b id="tttCpu">0</b></span></div><div class="game-board ttt-board" id="tttBoard"></div><div class="game-status" id="tttStatus">دورك — اختر مربعًا</div>${controls(btn('جولة جديدة','ttt-reset','secondary'))}`);
  const scores={you:0,cpu:0};
  const lines=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  const winner=mark=>lines.some(line=>line.every(i=>board[i]===mark));
  const winningMove=mark=>{for(let i=0;i<9;i++)if(!board[i]){board[i]=mark;const wins=winner(mark);board[i]='';if(wins)return i;}return -1;};
  function paint(){gameEl(root,'#tttBoard').innerHTML=board.map((v,i)=>`<button class="ttt-cell ${v==='X'?'x':v==='O'?'o':''}" data-cell="${i}" aria-label="المربع ${i+1}">${v==='X'?'×':v==='O'?'○':''}</button>`).join('');}
  function finish(mark){over=true;if(mark==='X'){scores.you++;gameEl(root,'#tttYou').textContent=scores.you;gameEl(root,'#tttStatus').textContent='فزت بالجولة! 🎉';reward();}else if(mark==='O'){scores.cpu++;gameEl(root,'#tttCpu').textContent=scores.cpu;gameEl(root,'#tttStatus').textContent='فاز الكمبيوتر. حاول مرة أخرى!';}else gameEl(root,'#tttStatus').textContent='تعادل! جولة أخرى؟';}
  function cpuMove(){if(over)return;let move=winningMove('O');if(move<0)move=winningMove('X');if(move<0&&!board[4])move=4;if(move<0){const free=board.map((v,i)=>v?null:i).filter(v=>v!==null);move=free[Math.floor(Math.random()*free.length)];}if(move!==undefined){board[move]='O';paint();if(winner('O'))finish('O');else if(board.every(Boolean))finish('draw');else gameEl(root,'#tttStatus').textContent='دورك — اختر مربعًا';}}
  function reset(){clearTimeout(turnTimer);board=Array(9).fill('');over=false;paint();gameEl(root,'#tttStatus').textContent='دورك — اختر مربعًا';}
  function click(e){const cell=e.target.closest('[data-cell]');if(cell&&!over){const i=Number(cell.dataset.cell);if(board[i])return;board[i]='X';paint();if(winner('X')){finish('X');return;}if(board.every(Boolean)){finish('draw');return;}gameEl(root,'#tttStatus').textContent='الكمبيوتر يفكر...';turnTimer=setTimeout(cpuMove,350);}if(e.target.closest('[data-action="ttt-reset"]'))reset();}
  root.addEventListener('click',click);reset();activeGameCleanup=()=>clearTimeout(turnTimer);
}

function mountRPS(root,reward){
  let you=0,cpu=0,round=0;const names={rock:'حجر',paper:'ورقة',scissors:'مقص'},icons={rock:'✊',paper:'✋',scissors:'✌️'};
  root.innerHTML=gameShell('اختر حركتك. أول من يصل إلى ثلاث نقاط يفوز بالمباراة.',`<div class="game-statline"><span>أنت: <b id="rpsYou">0</b></span><span>الكمبيوتر: <b id="rpsCpu">0</b></span><span>الجولة: <b id="rpsRound">0</b></span></div><div style="display:flex;justify-content:center;gap:12px;flex-wrap:wrap"><button class="big-choice" data-rps="rock" aria-label="حجر">✊</button><button class="big-choice" data-rps="paper" aria-label="ورقة">✋</button><button class="big-choice" data-rps="scissors" aria-label="مقص">✌️</button></div><div class="game-status" id="rpsStatus">اختر حجر أو ورقة أو مقص</div>${controls(btn('إعادة المباراة','rps-reset','secondary'))}`);
  function reset(){you=0;cpu=0;round=0;gameEl(root,'#rpsYou').textContent='0';gameEl(root,'#rpsCpu').textContent='0';gameEl(root,'#rpsRound').textContent='0';gameEl(root,'#rpsStatus').textContent='اختر حركتك';}
  function choose(e){const b=e.target.closest('[data-rps]');if(b&&you<3&&cpu<3){const choice=b.dataset.rps,computer=['rock','paper','scissors'][Math.floor(Math.random()*3)];round++;if(choice===computer)gameEl(root,'#rpsStatus').textContent=`تعادل! أنت ${icons[choice]} والكمبيوتر ${icons[computer]}`;else if((choice==='rock'&&computer==='scissors')||(choice==='paper'&&computer==='rock')||(choice==='scissors'&&computer==='paper')){you++;gameEl(root,'#rpsStatus').textContent=`نقطة لك! ${names[choice]} يهزم ${names[computer]}`;}else{cpu++;gameEl(root,'#rpsStatus').textContent=`نقطة للكمبيوتر! ${names[computer]} يهزم ${names[choice]}`;}gameEl(root,'#rpsYou').textContent=you;gameEl(root,'#rpsCpu').textContent=cpu;gameEl(root,'#rpsRound').textContent=round;if(you===3){gameEl(root,'#rpsStatus').textContent='فزت بالمباراة! 🏆';reward();}else if(cpu===3)gameEl(root,'#rpsStatus').textContent='فاز الكمبيوتر. مباراة أخرى؟';}if(e.target.closest('[data-action="rps-reset"]'))reset();}
  root.addEventListener('click',choose);activeGameCleanup=()=>{};
}

function mountReaction(root,reward){
  let state='idle',timeout=null,startAt=0,best=Number(localStorage.getItem('tadjroba-reaction-best')||0);
  root.innerHTML=gameShell('اضغط ابدأ، انتظر حتى تتحول اللوحة إلى الأخضر، ثم اضغط فورًا. لا تضغط مبكرًا!',`<div class="game-statline"><span>أفضل وقت: <b id="reactionBest">${best?best+' ms':'—'}</b></span><span>آخر محاولة: <b id="reactionLast">—</b></span></div><button class="reaction-pad" id="reactionPad">ابدأ الاختبار</button><div class="game-status" id="reactionStatus">جاهز لاختبار سرعة رد فعلك؟</div>${controls(btn('إعادة المحاولة','reaction-reset','secondary'))}`);
  const pad=gameEl(root,'#reactionPad');
  function reset(){clearTimeout(timeout);state='idle';pad.className='reaction-pad';pad.textContent='ابدأ الاختبار';gameEl(root,'#reactionStatus').textContent='اضغط اللوحة للبدء';}
  function click(){if(state==='idle'||state==='early'){state='waiting';pad.className='reaction-pad waiting';pad.textContent='انتظر اللون الأخضر...';gameEl(root,'#reactionStatus').textContent='لا تضغط الآن!';timeout=setTimeout(()=>{if(!root.isConnected)return;state='ready';startAt=performance.now();pad.className='reaction-pad ready';pad.textContent='اضغط الآن!';},900+Math.random()*2600);}else if(state==='waiting'){clearTimeout(timeout);state='early';pad.className='reaction-pad';pad.textContent='ضغطت مبكرًا!';gameEl(root,'#reactionStatus').textContent='انطلقت قبل الإشارة. اضغط لإعادة المحاولة.';}else if(state==='ready'){const ms=Math.round(performance.now()-startAt);state='done';pad.className='reaction-pad';pad.textContent=ms+' ms';gameEl(root,'#reactionLast').textContent=ms+' ms';gameEl(root,'#reactionStatus').textContent=ms<220?'رد فعل خارق! ⚡':ms<320?'سريع جدًا!': 'جيد! حاول تحطيم رقمك.';if(!best||ms<best){best=ms;localStorage.setItem('tadjroba-reaction-best',best);gameEl(root,'#reactionBest').textContent=best+' ms';}if(ms<500)reward();}else reset();}
  pad.addEventListener('click',click);root.addEventListener('click',e=>{if(e.target.closest('[data-action="reaction-reset"]'))reset();});activeGameCleanup=()=>clearTimeout(timeout);
}

function mountGuess(root,reward){
  let target=1+Math.floor(Math.random()*100),tries=0,ended=false;
  root.innerHTML=gameShell('اختر رقمًا بين 1 و100. لديك سبع محاولات للوصول إلى الرقم السري.',`<div class="game-statline"><span>المحاولات المتبقية: <b id="guessLeft">7</b></span><span>النطاق: <b>1 — 100</b></span></div><div style="display:flex;justify-content:center;align-items:center;gap:9px"><input id="guessInput" class="guess-input" type="number" min="1" max="100" placeholder="؟"><button class="game-btn" data-action="guess-submit">خمن</button></div><div class="game-status" id="guessStatus">هل ستكتشف الرقم؟</div><div id="guessHistory" style="display:flex;justify-content:center;gap:7px;flex-wrap:wrap"></div>${controls(btn('رقم جديد','guess-reset','secondary'))}`);
  function reset(){target=1+Math.floor(Math.random()*100);tries=0;ended=false;gameEl(root,'#guessLeft').textContent='7';gameEl(root,'#guessStatus').textContent='تم اختيار رقم جديد. بالتوفيق!';gameEl(root,'#guessHistory').innerHTML='';gameEl(root,'#guessInput').value='';}
  function submit(){if(ended)return;const input=gameEl(root,'#guessInput'),n=Number(input.value);if(!Number.isInteger(n)||n<1||n>100){gameEl(root,'#guessStatus').textContent='اكتب عددًا صحيحًا من 1 إلى 100.';return;}tries++;gameEl(root,'#guessLeft').textContent=7-tries;const chip=document.createElement('span');chip.textContent=n;chip.style.cssText='font:11px var(--mono);padding:4px 9px;border:1px solid var(--line);border-radius:6px;color:var(--muted)';gameEl(root,'#guessHistory').append(chip);if(n===target){ended=true;gameEl(root,'#guessStatus').textContent=`صحيح! الرقم هو ${target}. اكتشفته في ${tries} محاولة 🎉`;reward();}else if(tries>=7){ended=true;gameEl(root,'#guessStatus').textContent=`انتهت المحاولات. الرقم كان ${target}.`; }else gameEl(root,'#guessStatus').textContent=n<target?'الرقم السري أكبر من تخمينك ↑':'الرقم السري أصغر من تخمينك ↓';input.value='';input.focus();}
  root.addEventListener('click',e=>{if(e.target.closest('[data-action="guess-submit"]'))submit();if(e.target.closest('[data-action="guess-reset"]'))reset();});root.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='guessInput')submit();});activeGameCleanup=()=>{};
}

function mountClickRush(root,reward){
  let count=0,time=10,timer=null,running=false;
  root.innerHTML=gameShell('اضغط على الدائرة بأسرع ما يمكن خلال عشر ثوانٍ. هل تستطيع تجاوز 25 نقرة؟',`<div class="game-statline"><span>النقرات: <b id="rushCount">0</b></span><span>الوقت: <b id="rushTime">10.0</b>s</span></div><button class="click-target" id="clickTarget">اضغط!</button><div class="game-status" id="rushStatus">اضغط ابدأ عندما تكون مستعدًا</div>${controls(btn('ابدأ التحدي','rush-start'))}`);
  const target=gameEl(root,'#clickTarget');
  function end(){clearInterval(timer);running=false;target.disabled=true;gameEl(root,'#rushStatus').textContent=`انتهى الوقت! حققت ${count} نقرة.`;if(count>=15)reward();}
  function start(){clearInterval(timer);count=0;time=10;running=true;target.disabled=false;target.textContent='انقر!';gameEl(root,'#rushCount').textContent='0';gameEl(root,'#rushTime').textContent='10.0';gameEl(root,'#rushStatus').textContent='انطلق!';timer=setInterval(()=>{time=Math.max(0,time-.1);gameEl(root,'#rushTime').textContent=time.toFixed(1);if(time<=0)end();},100);}
  target.addEventListener('click',()=>{if(!running)return;count++;gameEl(root,'#rushCount').textContent=count;target.style.transform=`scale(${count%2?.96:1})`;});root.addEventListener('click',e=>{if(e.target.closest('[data-action="rush-start"]'))start();});target.disabled=true;activeGameCleanup=()=>clearInterval(timer);
}

function mount2048(root,reward){
  let board,score=0,won=false,over=false;
  root.innerHTML=gameShell('استخدم الأسهم أو أزرار الاتجاهات لدمج البلاطات المتشابهة والوصول إلى 2048.',`<div class="game-statline"><span>النقاط: <b id="2048Score">0</b></span><span>أفضل نتيجة: <b id="2048Best">${Number(localStorage.getItem('tadjroba-2048-best')||0)}</b></span></div><div class="game-2048" id="board2048"></div><div class="game-status" id="status2048">حرّك البلاطات لتبدأ</div><div class="dpad"><button class="up" data-move="up">▲</button><button class="left" data-move="left">◀</button><button class="down" data-move="down">▼</button><button class="right" data-move="right">▶</button></div>${controls(btn('لعبة جديدة','2048-reset','secondary'))}`);
  const boardEl=gameEl(root,'#board2048');
  function spawn(){const empty=[];board.forEach((v,i)=>{if(!v)empty.push(i);});if(empty.length){const i=empty[Math.floor(Math.random()*empty.length)];board[i]=Math.random()<.9?2:4;}}
  function draw(){boardEl.innerHTML=board.map(v=>`<div class="tile-2048" data-v="${v||0}">${v||''}</div>`).join('');gameEl(root,'#2048Score').textContent=score;}
  function reset(){board=Array(16).fill(0);score=0;won=false;over=false;spawn();spawn();draw();gameEl(root,'#status2048').textContent='حرّك البلاطات لتبدأ';}
  function lineIndexes(direction){const lines=[];for(let i=0;i<4;i++){const line=[];for(let j=0;j<4;j++){if(direction==='left')line.push(i*4+j);if(direction==='right')line.push(i*4+(3-j));if(direction==='up')line.push(j*4+i);if(direction==='down')line.push((3-j)*4+i);}lines.push(line);}return lines;}
  function move(direction){if(over)return;const before=board.join(','),lines=lineIndexes(direction);lines.forEach(indices=>{let values=indices.map(i=>board[i]).filter(Boolean),merged=[];for(let i=0;i<values.length;i++){if(values[i]===values[i+1]){const v=values[i]*2;merged.push(v);score+=v;i++;}else merged.push(values[i]);}while(merged.length<4)merged.push(0);indices.forEach((index,j)=>board[index]=merged[j]);});if(before===board.join(','))return;spawn();draw();if(!won&&board.includes(2048)){won=true;gameEl(root,'#status2048').textContent='وصلت إلى 2048! إنجاز رائع 🏆';reward();}else if(!board.includes(0)&&!canMove()){over=true;gameEl(root,'#status2048').textContent='لا توجد حركات أخرى. ابدأ لعبة جديدة.';}else if(!won)gameEl(root,'#status2048').textContent='أحسنت! تابع الدمج.';const best=Number(localStorage.getItem('tadjroba-2048-best')||0);if(score>best){localStorage.setItem('tadjroba-2048-best',score);gameEl(root,'#2048Best').textContent=score;}}
  function canMove(){for(let r=0;r<4;r++)for(let c=0;c<4;c++){const i=r*4+c;if(board[i]===0)return true;if(c<3&&board[i]===board[i+1])return true;if(r<3&&board[i]===board[i+4])return true;}return false;}
  const key=e=>{const map={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down'};if(map[e.key]&&root.isConnected){e.preventDefault();move(map[e.key]);}};
  const click=e=>{const b=e.target.closest('[data-move]');if(b)move(b.dataset.move);if(e.target.closest('[data-action="2048-reset"]'))reset();};
  document.addEventListener('keydown',key);root.addEventListener('click',click);reset();activeGameCleanup=()=>document.removeEventListener('keydown',key);
}

window.mountGame=(root,id,reward)=>{
  activeGameCleanup();
  const mounts={snake:mountSnake,memory:mountMemory,tictactoe:mountTicTacToe,rps:mountRPS,reaction:mountReaction,guess:mountGuess,clickrush:mountClickRush,'2048':mount2048};
  if(mounts[id])mounts[id](root,reward);else root.textContent='هذه اللعبة غير متاحة حاليًا.';
};
window.destroyGame=()=>{activeGameCleanup();activeGameCleanup=()=>{};};
