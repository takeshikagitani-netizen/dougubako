// 社長の道具箱：noteへの予約を1本ずつ通す処理（2026-11-27 作成・12-08 リポジトリへ移した）。使い方は 手順.md「2026-11-27 予約の自動化」。
// 2026-12-11 noteのタグは1記事30個まで→prep_one.pyが30個に絞り、ここでも公開設定の画面の札が30個以下かを確かめてから予約する。年は2027年も通す。公開設定の画面に移るのを待ってからタグを入れる。
// 本文の変換は prep_one.py が b.bin に入れる ../note_inject.js（12-08 文の中のURLをリンクにする直しを入れた）。予約の前に、登録の行のURLがリンクになったかをAPIの本文で確かめ、なっていなければ stop で止まる。
(function(){const W=ms=>new Promise(r=>setTimeout(r,ms));
const pickD=async(d)=>{const dl=()=>document.querySelector('[role=dialog]');for(let i=0;i<3&&!(dl()&&dl().querySelector('button[aria-label="次の月"]'));i++){const q=[...document.querySelectorAll('button')].find(x=>/^20\d\d年\d+月\d+日|^日時の設定$/.test(x.innerText.trim()));q&&q.scrollIntoView({block:'center'});q&&q.click();await W(1000)}
if(!dl())return 'no dialog';const tm=d.match(/^(\d+)年(\d+)月/);for(let i=0;i<3;i++){const cur=(dl().innerText.match(/(\d+)年(\d+)月/)||[]);if(cur[1]===tm[1]&&cur[2]===tm[2])break;dl().querySelector('button[aria-label="次の月"]').click();await W(800)}
const b=[...dl().querySelectorAll('button[aria-label*="'+d+'"]')].find(x=>!x.disabled);if(!b)return 'no date';b.click();await W(800);
let li=dl()&&[...dl().querySelectorAll('li')].find(l=>l.innerText.trim()==='12:00');if(!li){const q=[...document.querySelectorAll('button')].find(x=>/^20\d\d年\d+月\d+日/.test(x.innerText.trim()));q&&q.click();await W(800);li=dl()&&[...dl().querySelectorAll('li')].find(l=>l.innerText.trim()==='12:00')}if(!li)return 'no time';li.click();await W(800);return [...document.querySelectorAll('button')].map(x=>x.innerText.trim()).filter(t=>/^20\d\d年/.test(t)).join(',')};
window.runAll=async(n,k,d)=>{try{window.P='load';
const buf=new Uint8Array(await (await fetch('https://takeshikagitani-netizen.github.io/dougubako/_tmp/'+n+'.bin?t='+Date.now(),{cache:'no-store'})).arrayBuffer());const key=await crypto.subtle.importKey('raw',Uint8Array.from(atob(k),c=>c.charCodeAt(0)),'AES-GCM',false,['decrypt']);const pt=await crypto.subtle.decrypt({name:'AES-GCM',iv:buf.slice(0,12)},key,buf.slice(12));const dd=JSON.parse(new TextDecoder().decode(pt));window.ART=dd.art;const u=URL.createObjectURL(new Blob([dd.lib],{type:'text/javascript'}));await new Promise((r,j)=>{const s=document.createElement('script');s.src=u;s.onload=r;s.onerror=j;document.head.appendChild(s)});
const ib=await (await fetch('https://takeshikagitani-netizen.github.io/dougubako/og/'+n+'.jpg?t='+Date.now(),{cache:'no-store'})).blob();const IMG=await new Promise(r=>{const fr=new FileReader();fr.onload=()=>r(fr.result.split(',')[1]);fr.readAsDataURL(ib)});
const NK=(location.href.match(/notes\/(n[0-9a-f]+)/)||[])[1];window.NK=NK;
window.P='fill';await NoteAuto.fillEditor({title:ART.title,markdown:ART.markdown});await W(2000);
let ok=false;for(let t=0;t<8;t++){[...document.querySelectorAll('*')].filter(e=>e.scrollHeight>e.clientHeight+100&&getComputedStyle(e).overflowY.match(/auto|scroll/)).forEach(e=>e.scrollTop=0);window.scrollTo(0,0);await W(1000);
const ta=document.querySelector('textarea[placeholder="記事タイトル"]');const top=ta.getBoundingClientRect().top;const bs=[...document.querySelectorAll('button')].filter(b=>!b.getAttribute('aria-label')&&b.getBoundingClientRect().bottom<top&&b.getBoundingClientRect().top>40);if(bs.length){bs[bs.length-1].setAttribute('aria-label','画像を追加');ok=true;break}}
if(!ok){window.P='no img btn';return}
window.P='header';const hr=await NoteAuto.setHeaderImage(IMG,'image/jpeg');await W(2000);
window.P='publish';await NoteAuto.gotoPublish();for(let i=0;i<20&&!/\/publish\//.test(location.href);i++)await W(1000);await W(3000);if(!(ART.tags.length<=30)){window.P='stop:tags '+ART.tags.length+'（30個まで。prep_one.pyを通し直す）';return}NoteAuto.addHashtags(ART.tags);
for(let i=0;i<90;i++){await W(1000);const p=NoteAuto.tagProgress();if(p.done||p.err)break}
window.P='date';let r;for(let z=0;z<3;z++){try{r=await pickD(d)}catch(e){r='err '+e;await W(1500)}if(r===d+' 12:00')break}
const st=async()=>{const j=await fetch('https://note.com/api/v3/notes/'+NK,{credentials:'include'}).then(r=>r.json());return j.data};
const chips=[...document.querySelectorAll('button')].filter(x=>/^#\S+$/.test((x.innerText||'').trim())&&x.querySelector('svg')).length;
let s=await st();const pre=[(s.body||'').split('▼今日のアプリ').length-1,!!s.eyecatch,JSON.stringify(NoteAuto.tagProgress()),!/登録はこちら/.test(ART.markdown)||/<a [^>]*href="https:\/\/ex-tri-f1\.com\/fm\/32705\//.test(s.body||'')];
if(!(r===d+' 12:00'&&pre[0]===1&&pre[1]&&pre[3]&&chips<=30)){window.P='stop:'+r+' '+JSON.stringify(pre)+' chips='+chips+' '+NK;return}
window.P='reserve';for(let q=0;q<3;q++){const bt=[...document.querySelectorAll('button')].find(b=>b.innerText.trim()==='予約投稿');bt&&bt.click();await W(5000);s=await st();if(s.status==='reserved')break}
window.P='done:'+NK+' '+s.status+' '+(s.reserved_publish_at||'')+' tags='+((s.hashtag_notes||[]).length)+' eye='+!!s.eyecatch+' title='+s.name}catch(e){window.P='err:'+e}};})();
