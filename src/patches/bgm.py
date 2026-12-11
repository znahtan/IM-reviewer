import sys,base64,os
P=sys.argv[1]; h=open(P,encoding='utf-8').read()
def sub(old,new):
    global h
    assert h.count(old)==1, old[:70]; h=h.replace(old,new)
B64=base64.b64encode(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','assets','audio','bgm.mp3'),'rb').read()).decode()
sub("</style>", ".bgCtl{display:flex;align-items:center;gap:8px;background:#fff;border:1px solid #dbe5f4;border-radius:12px;padding:6px 10px 6px 6px;box-shadow:0 3px 10px #bcd0ef33}.bgCtl button{border:0;background:linear-gradient(135deg,#eaf5ff,#fde8f2);border-radius:9px;padding:6px 9px;font-size:12px;font-weight:800;color:#5c729e}.bgCtl button.off{opacity:.6;text-decoration:line-through}.bgCtl input{width:90px;accent-color:#ec84ad;cursor:pointer}.bgCtl output{font-size:11px;font-weight:800;color:#8b98b3;min-width:30px}@media(max-width:620px){.bgCtl input{width:60px}.bgCtl output{display:none}.bgCtl{padding:4px 7px 4px 4px}}\n</style>")
sub('<button class="ghost soundBtn" id="soundBtn"',
    '<div class="bgCtl" title="Background audio"><button type="button" id="bgBtn" aria-pressed="true">🎧 BG on</button><input type="range" id="bgVol" min="0" max="100" step="1" value="35" aria-label="Background volume"><output id="bgVolOut">35%</output></div><button class="ghost soundBtn" id="soundBtn"')
JS = r"""
/* ---- Background audio: loop, mute, volume, resumes where you left off ---- */
const BG_KEY='imdb_finals_bg_v1';
const bg=new Audio('data:audio/mpeg;base64,__BG__');bg.loop=true;bg.preload='auto';
let bgCfg={on:true,vol:35,t:0};try{Object.assign(bgCfg,JSON.parse(localStorage.getItem(BG_KEY)||'{}'));}catch(e){}
let bgDuck=1;
function bgSave(){try{localStorage.setItem(BG_KEY,JSON.stringify({on:bgCfg.on,vol:bgCfg.vol,t:bg.currentTime||bgCfg.t||0}));}catch(e){}}
function bgApply(){bg.volume=Math.max(0,Math.min(1,bgCfg.vol/100*bgDuck));const b=$('bgBtn');b.textContent=bgCfg.on?'🎧 BG on':'🔇 BG off';b.classList.toggle('off',!bgCfg.on);b.setAttribute('aria-pressed',bgCfg.on?'true':'false');$('bgVol').value=bgCfg.vol;$('bgVolOut').textContent=bgCfg.vol+'%';}
function bgPlay(){if(!bgCfg.on||bgCfg.vol===0)return;if(bg.paused){bg.play().catch(()=>{});}}
bg.addEventListener('loadedmetadata',()=>{if(bgCfg.t&&bgCfg.t<bg.duration-2)bg.currentTime=bgCfg.t;},{once:true});
$('bgBtn').addEventListener('click',e=>{e.stopPropagation();bgCfg.on=!bgCfg.on;bgApply();if(bgCfg.on)bgPlay();else bg.pause();bgSave();});
$('bgVol').addEventListener('input',e=>{bgCfg.vol=Number(e.target.value);if(bgCfg.vol>0&&!bgCfg.on){bgCfg.on=true;}bgApply();if(bgCfg.vol===0)bg.pause();else bgPlay();bgSave();});
['pointerdown','keydown'].forEach(ev=>document.addEventListener(ev,()=>bgPlay(),{once:true}));
setInterval(()=>{if(!bg.paused)bgSave();},5000);window.addEventListener('pagehide',bgSave);
bgApply();
"""
sub("\nload();updateHome();", JS.replace('__BG__',B64)+"\nload();updateHome();")
# duck BG under Nanami's voice lines
sub("curAudio=new Audio(CLIPS[kind+i]);curAudio.volume=1;curAudio.play().catch(()=>{});",
    "curAudio=new Audio(CLIPS[kind+i]);curAudio.volume=1;if(typeof bgApply==='function'){bgDuck=.35;bgApply();curAudio.addEventListener('ended',()=>{bgDuck=1;bgApply();});}curAudio.play().catch(()=>{bgDuck=1;if(typeof bgApply==='function')bgApply();});")
open(P,'w',encoding='utf-8').write(h); print('bg patched', len(h)//1024, 'KB')
