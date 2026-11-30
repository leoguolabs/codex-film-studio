const release='https://github.com/leoguolabs/codex-film-studio/releases/download/pop-art-sound-v1/';
const films={
 kernel:{title:'The Kernel That Kicks',cue:'Kernel Caper',at:27.33,synopsis:['A kernel springs off the pan on a tiny leg of starch.','一小团淀粉顶住锅底，让玉米粒翻了个跟头。'],music:['Muted brass and mallets leave room for the shell to crack. The cut preserves the opening and the played ending.','弱音铜管和槌击乐给外壳的爆裂声让出空间。剪辑保留了乐曲开头和实际演奏的收尾。'],fx:['A real kernel opens. The soft paper turns on either side make the single fracture stand out.','一颗真正的玉米粒爆开。前后轻柔的纸张翻动声，让这一下更清楚。'],jump:['Hear the shell open · 0:27','听外壳爆开 · 0:27']},
 domino:{title:'A Little Push',cue:'The Missing Beat',at:25.5,synopsis:['A falling line of dominoes meets a gap it cannot cross.','一列骨牌依次倒下，在一道越不过去的缺口前停住。'],music:['A cool jazz cue steps back at the gap. Its final phrase returns as four inks replace the missing tile.','清淡的爵士乐在缺口前退去。四色油墨补齐骨牌时，结尾乐句重新进入。'],fx:['Individual domino takes follow the leading edge. The last piece settles against the tabletop and the line falls quiet.','每一张骨牌的前缘各有一次实录碰撞。最后一张落在桌面，整列随之安静。'],jump:['Hear the last tile settle · 0:25','听最后一张骨牌落桌 · 0:25']}
};
const $=s=>document.querySelector(s),video=$('#film'),audio=$('#audio');
const query=new URLSearchParams(location.search);let lang=query.get('lang')==='zh'?'zh':'en',key=query.get('film')==='domino'?'domino':'kernel',stem='score';
const words=pair=>pair[lang==='zh'?1:0];
function labels(){
 document.documentElement.lang=lang;document.querySelectorAll('[data-en]').forEach(e=>e.textContent=e.dataset[lang]);
 $('#lang').textContent=lang==='en'?'中文':'English';const f=films[key];
 $('#synopsis').textContent=words(f.synopsis);$('#cue').textContent=stem==='score'?f.cue:words(['Recorded Foley','实物拟音']);
 $('#credit').textContent=stem==='score'?'Google Gemini · Create music':words(['Cut to the picture at 24 fps','按每秒 24 帧画面剪辑']);
 $('#note').textContent=words(stem==='score'?f.music:f.fx);$('#jump').textContent=words(f.jump);
 document.querySelectorAll('[data-film]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.film===key)));
 document.querySelectorAll('[data-stem]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.stem===stem)));
}
function loadStem(autoplay=false){
 audio.pause();audio.src=release+key+'-'+stem+'.m4a';labels();if(autoplay)audio.play().catch(()=>{});
}
function loadFilm(){
 video.pause();audio.pause();video.replaceChildren();video.poster=key+'.webp';video.setAttribute('aria-label',films[key].title);video.src=release+key+'-web.mp4';$('#master').href=release+key+'.mp4';
 video.load();loadStem();
}
for(const b of document.querySelectorAll('[data-film]'))b.onclick=()=>{if(key===b.dataset.film)return;key=b.dataset.film;loadFilm();};
for(const b of document.querySelectorAll('[data-stem]'))b.onclick=()=>{stem=b.dataset.stem;loadStem(true)};
audio.onplay=()=>video.pause();video.onplay=()=>audio.pause();
$('#jump').onclick=()=>{if(stem!=='effects'){stem='effects';loadStem()}const start=()=>{audio.currentTime=films[key].at-.38;audio.play().catch(()=>{});};if(audio.readyState)start();else audio.addEventListener('loadedmetadata',start,{once:true});};
$('#lang').onclick=()=>{lang=lang==='en'?'zh':'en';const url=new URL(location.href);url.searchParams.set('lang',lang);history.replaceState(null,'',url);labels();};loadFilm();
