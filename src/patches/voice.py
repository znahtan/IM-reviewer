import sys
P = sys.argv[1]
h = open(P, encoding="utf-8").read()
def sub(old, new):
    global h
    assert h.count(old) == 1, old[:70]
    h = h.replace(old, new)

sub("</style>", ".soundBtn.off{opacity:.55;text-decoration:line-through}.bubble.talk{animation:talk .5s ease}@keyframes talk{30%{transform:rotate(7deg) scale(1.12)}}.voiceCap{position:fixed;left:50%;bottom:22px;transform:translate(-50%,20px);z-index:40;background:#fff;border:1px solid #f5c9e0;border-radius:18px;padding:10px 18px;box-shadow:0 12px 30px #ba9bc555;text-align:center;opacity:0;pointer-events:none;max-width:calc(100% - 30px)}.voiceCap b{display:block;color:#c76e9c;font-size:15px}.voiceCap span{display:block;color:#8b98b3;font-size:11px;font-weight:800;margin-top:2px}.voiceCap.show{animation:cap 2.6s ease forwards}@keyframes cap{0%{opacity:0;transform:translate(-50%,20px)}12%,80%{opacity:1;transform:translate(-50%,0)}100%{opacity:0;transform:translate(-50%,10px)}}\n</style>")
sub('<button class="ghost" id="homeTop" type="button" hidden>⌂ Home</button>',
    '<button class="ghost soundBtn" id="soundBtn" type="button" aria-pressed="true" title="Voice & sound effects">🔊 Voice on</button><button class="ghost" id="homeTop" type="button" hidden>⌂ Home</button>')

JS = r"""
/* ---- Anime-girl voice (Nanami neural clips, embedded) + sparkle SFX ---- */
const SFX_KEY='imdb_finals_sound_v1';
let soundOn=true;try{soundOn=localStorage.getItem(SFX_KEY)!=='off';}catch(e){}
let actx=null,curAudio=null;
const LINES=__LINES__;
const CLIPS=__CLIPS__;
function caption(ja,en){let c=document.getElementById('voiceCap');if(!c){c=document.createElement('div');c.id='voiceCap';c.className='voiceCap';document.body.append(c);}c.innerHTML='';const a=document.createElement('b');a.textContent='🎀 「'+ja+'」';const t=document.createElement('span');t.textContent=en;c.append(a,t);c.classList.remove('show');void c.offsetWidth;c.classList.add('show');}
function say(kind){if(!soundOn)return;const set=LINES[kind];const fav=(kind==='right'||kind==='wrong')&&Math.random()<.4;const i=fav?set.length-1:Math.floor(Math.random()*set.length);
 try{if(curAudio){curAudio.pause();}curAudio=new Audio(CLIPS[kind+i]);curAudio.volume=1;curAudio.play().catch(()=>{});}catch(e){}
 caption(set[i][0],set[i][1]);const b=document.querySelector('.bubble');if(b){b.classList.remove('talk');void b.offsetWidth;b.classList.add('talk');}}
function tone(freqs,dur=.09,type='sine',gap=.075,vol=.16){if(!soundOn)return;try{actx=actx||new (window.AudioContext||window.webkitAudioContext)();if(actx.state==='suspended')actx.resume();let t=actx.currentTime;
 freqs.forEach(f=>{const o=actx.createOscillator(),g=actx.createGain();o.type=type;o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+dur+.12);o.connect(g).connect(actx.destination);o.start(t);o.stop(t+dur+.15);t+=gap;});}catch(e){}}
const sfx={
 start(){tone([659,784,988,1319],.08,'triangle');say('start');},
 right(){tone([1047,1319,1568],.08,'sine',.06);say('right');},
 wrong(){tone([494,415],.14,'triangle',.13,.13);say('wrong');},
 end(){tone([784,988,1175,1568,1976],.1,'triangle',.09);setTimeout(()=>say('end'),350);},
 click(){tone([1400],.03,'sine',0,.05);}
};
function setSound(on,quiet){soundOn=on;try{localStorage.setItem(SFX_KEY,on?'on':'off');}catch(e){}const b=$('soundBtn');b.textContent=on?'🔊 Voice on':'🔇 Voice off';b.classList.toggle('off',!on);b.setAttribute('aria-pressed',on?'true':'false');if(!on&&curAudio)curAudio.pause();if(on&&!quiet)say('start');}
$('soundBtn').addEventListener('click',()=>setSound(!soundOn));setSound(soundOn,true);
"""
# insert helper before load();updateHome(); at end
sub("\nload();updateHome();", JS + "\nload();updateHome();")
# hooks
sub("session={filter:newFilter,lengthMode:newLength,ids:order,index:0,", "sfx.start();session={filter:newFilter,lengthMode:newLength,ids:order,index:0,")
sub("if(ok){state='correct';", "if(ok){sfx.right();state='correct';")
sub("}else{state='wrong';session.misses++;", "}else{sfx.wrong();state='wrong';session.misses++;")
sub("show('end');rain();", "show('end');rain();sfx.end();")
sub("else if(selected.size<required)selected.add(i);else return;drawChoices();", "else if(selected.size<required)selected.add(i);else return;sfx.click();drawChoices();")
# give the correct answer a moment to be heard before auto-advance
sub("advanceTimer=setTimeout(loadQuestion,1050);", "advanceTimer=setTimeout(loadQuestion,soundOn?1500:1050);")
import json,base64,os
L=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','voice_lines.json'),encoding='utf-8'))
C={k+str(i):'data:audio/mpeg;base64,'+base64.b64encode(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','assets','audio','voice',k+str(i)+'.mp3'),'rb').read()).decode() for k,arr in L.items() for i in range(len(arr))}
h=h.replace('__LINES__',json.dumps(L,ensure_ascii=False)).replace('__CLIPS__',json.dumps(C))
open(P, "w", encoding="utf-8").write(h)
print("patched")
