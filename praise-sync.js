/* Elian Worship — public YouTube catalogue, v3.1 */
(() => {
  'use strict';
  const state = { data: null, pending: null, tab: 'home', query: '', limit: 24, expanded: null, memberQueries: new Map() };
  const idOK = id => typeof id === 'string' && /^[A-Za-z0-9_-]{11}$/.test(id);
  const listOK = id => typeof id === 'string' && /^[A-Za-z0-9_-]{1,150}$/.test(id);
  const node = (tag, cls, text) => { const el = document.createElement(tag); if (cls) el.className = cls; if (text !== undefined) el.textContent = text; return el; };
  const imageURL = value => { try { const u = new URL(value); return u.protocol === 'https:' && /(^|\.)(ytimg\.com|ggpht\.com)$/.test(u.hostname) ? u.href : ''; } catch { return ''; } };
  const style = node('style');
  style.textContent = `
  .yt-search{display:flex;align-items:center;gap:8px;background:#fff;border:1px solid #f0cec5;border-radius:14px;padding:5px 12px;margin:12px 0}.yt-search input{border:0!important;background:transparent!important;margin:0!important;padding:10px 0!important;min-width:0;width:100%;outline:none}.yt-search:focus-within{outline:2px solid #b8544a}.yt-tabs{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:12px 0}.yt-tabs button{border:1px solid #efcfc4;background:#fff7f3;color:#694940;border-radius:12px;padding:11px 5px;font-weight:700;font-size:13px;cursor:pointer}.yt-tabs button[aria-selected=true]{background:#b9433a;color:white;border-color:#b9433a}.yt-list{display:grid;gap:8px}.yt-item{width:100%;display:flex;align-items:center;gap:11px;text-align:left;border:1px solid #f0ddd4;background:#fff;border-radius:14px;padding:8px;color:#173d44;cursor:pointer;box-shadow:0 3px 9px #724e3510}.yt-thumb{position:relative;flex:0 0 40%;aspect-ratio:16/9;max-width:180px;background:#e8ded6;border-radius:9px;overflow:hidden;display:grid;place-items:center;color:#986757}.yt-thumb img{width:100%;height:100%;object-fit:cover;display:block}.yt-duration{position:absolute;right:4px;bottom:4px;color:#fff;background:#000b;font-size:10px;padding:2px 4px;border-radius:4px}.yt-copy{flex:1;min-width:0;display:flex;flex-direction:column;gap:6px}.yt-copy strong{font-size:14px;line-height:1.4;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere}.yt-copy small{font-size:11px;color:#77675e}.yt-play{color:#b9433a;font-size:20px;flex-shrink:0}.yt-note{font-size:12px;color:#756257;line-height:1.5}.yt-status{font-size:12px;color:#756257;margin:10px 0}.yt-links{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}.yt-links a{font-size:12px}.yt-more{margin-top:12px;width:100%}.yt-selected-title{font-size:15px;line-height:1.5;margin:10px 0;color:#173d44;overflow-wrap:anywhere}.yt-playframe{aspect-ratio:16/9;width:100%;border:0;border-radius:12px;background:#000;display:block}.yt-empty{text-align:center;padding:20px 5px;color:#756257}
  .page[data-page=praise] [hidden]{display:none!important}.yt-intro{display:flex;align-items:center;gap:8px;margin-bottom:16px}.yt-intro>div{flex:1;min-width:0}.yt-intro img{width:68px;object-fit:contain;border-radius:14px}.yt-intro h2{font-size:20px;margin:6px 0 4px;line-height:1.35;letter-spacing:-.04em}.yt-intro p{margin:0}.yt-eyebrow{font-size:10px;font-weight:800;letter-spacing:.12em;color:#b9433a}.yt-categories{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.yt-category{position:relative;isolation:isolate;display:flex;flex-direction:column;align-items:flex-start;gap:5px;min-width:0;min-height:134px;padding:13px 12px;border-radius:18px;border:1.5px solid #fff;background:linear-gradient(145deg,#ffffffb0,var(--yt-bg));box-shadow:0 5px 14px #8b624218;color:#173d44;text-align:left;cursor:pointer;overflow:hidden}.yt-category:after{content:'';position:absolute;z-index:-1;width:94px;height:94px;border-radius:50%;background:#fff5;right:-29px;top:-30px}.yt-category[aria-pressed=true]{border-color:var(--yt-fg);box-shadow:0 0 0 1px var(--yt-fg),0 5px 14px #8b62421c}.yt-category[aria-pressed=true]:after{width:10px;height:10px;top:12px;right:12px;background:var(--yt-fg)}.yt-cat-icon{width:39px;height:39px;display:grid;place-items:center;border-radius:12px;background:linear-gradient(155deg,#fff,#ffffff45);box-shadow:0 3px 8px #00000012;color:var(--yt-fg)}.yt-cat-icon svg{width:26px;height:26px}.yt-category strong{font-size:16px;letter-spacing:-.03em}.yt-category small{font-size:11px;line-height:1.4;color:#514a42;white-space:normal}.yt-cat-count{font-size:11px;font-weight:800;color:var(--yt-fg);margin-top:auto}.yt-mood{width:100%;display:flex;align-items:center;gap:10px;border:1px solid #fff;background:linear-gradient(120deg,#fff7fb,#f7dce9);border-radius:17px;padding:10px;margin:14px 0 22px;text-align:left;color:#173d44;box-shadow:0 3px 10px #a76a8214}.yt-mood img{width:53px;height:53px;object-fit:contain;border-radius:11px}.yt-mood span{flex:1;display:flex;flex-direction:column;gap:5px;min-width:0}.yt-mood small{color:#76556a;font-size:11px}.yt-mood b{font-size:24px;color:#a84b78;padding-right:4px}.yt-listhead{display:flex;align-items:center;justify-content:space-between;gap:8px}.yt-listhead h2{margin:0;font-size:19px}.yt-listhead>span{font-size:10px;letter-spacing:.08em;font-weight:800;color:#b9433a}.yt-kind{align-self:flex-start;font-size:10px;font-weight:700;color:#775421;background:#fff1d2;border-radius:6px;padding:2px 5px}.yt-kind-short{background:#f2e6fd;color:#684498}.yt-disclaimer{margin:13px 0 0}.yt-category:focus-visible,.yt-mood:focus-visible,.yt-item:focus-visible{outline:3px solid #205f66;outline-offset:2px}@media(max-width:350px){.yt-category{padding:10px;min-height:130px}.yt-category small{font-size:10px}.yt-intro h2{font-size:17px}}
  `;
  document.head.append(style);
  function duration(s) { const m=String(s||'').match(/^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/); if(!m)return ''; const h=+(m[1]||0), n=+(m[2]||0), sec=+(m[3]||0); return h ? `${h}:${String(n).padStart(2,'0')}:${String(sec).padStart(2,'0')}` : `${n}:${String(sec).padStart(2,'0')}`; }
  // The public API does not expose a reliable Shorts flag. Use explicit title markers, never duration alone.
  function isShort(x) { if(x.kind==='short')return true;if(x.kind==='long')return false;return /(?:#\s*shorts?\b|\[\s*shorts?\s*\]|\(\s*shorts?\s*\)|#\s*쇼츠|(?:^|[\s|·\[（(])쇼츠(?:$|[\s|·\]）)]))/iu.test(x.title); }
  function isMusic(x) { return /엘리안\s*뮤직|\bElian\s+Music\b/iu.test(x.title); }
  const categories = [
    ['latest','최신 찬양','최근 올라온 롱폼','music','#ffdfd3','#a84232'],
    ['all','전체 찬양','롱폼 영상 모아보기','headphones','#ffedb7','#91600a'],
    ['playlists','재생목록','앨범 · 장르별 감상','list','#d9edcf','#416d32'],
    ['shorts','쇼츠 찬양','짧은 영상으로 만나는 은혜','phone','#e8dcfa','#69469e']
  ];
  const artwork={music:'<path d="M10 19V5l12-2v14M10 9l12-2"/><ellipse cx="6" cy="19" rx="4" ry="3"/><ellipse cx="18" cy="17" rx="4" ry="3"/>',headphones:'<path d="M3 15v-3a9 9 0 0 1 18 0v3M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zm18 0h-3a2 2 0 0 0-2 2v3a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2z"/>',list:'<path d="M3 5h17M3 10h17M3 15h8M3 20h8"/><path d="m15 14 7 4-7 4z"/>',phone:'<rect x="5" y="2" width="14" height="20" rx="3"/><path d="m10 8 5 4-5 4z"/>'};
  function categoryHTML(){return categories.map(([id,title,desc,ic,bg,fg])=>`<button type="button" class="yt-category" data-yt-tab="${id}" aria-pressed="false" style="--yt-bg:${bg};--yt-fg:${fg}"><span class="yt-cat-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${artwork[ic]}</svg></span><strong>${title}</strong><small>${desc}</small><span class="yt-cat-count" data-count="${id}"></span></button>`).join('');}
  function dateText(s) { const d=new Date(s); return Number.isNaN(d.getTime())?'':d.toLocaleDateString('ko-KR'); }
  function external(text,url){const a=node('a','secondary',text); a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a;}
  async function getData(force=false){
    if(state.pending)return state.pending;
    if(state.data&&!force)return state.data;
    state.pending=(async()=>{const response=await fetch('./youtube.json',{cache:'no-store'});if(!response.ok)throw Error('HTTP '+response.status);const d=await response.json();if(!Array.isArray(d.videos)||!Array.isArray(d.playlists)||d.channelId!==CHANNEL_ID)throw Error('invalid catalogue');state.data={...d,videos:d.videos.filter(x=>x&&idOK(x.id)&&typeof x.title==='string'),playlists:d.playlists.filter(x=>x&&listOK(x.id)&&typeof x.title==='string')};return state.data;})();
    try{return await state.pending;}finally{state.pending=null;}
  }
  function selectItem(item, playlist=false){
    const area=document.getElementById('yt-player'); if(!area)return;
    area.replaceChildren(node('h2','', '앱에서 찬양 감상'),node('p','yt-selected-title',item.title));
    const url=playlist?'https://www.youtube.com/playlist?list='+encodeURIComponent(item.id):'https://www.youtube.com/watch?v='+encodeURIComponent(item.id);
    if(playlist||item.embeddable!==false){const f=node('iframe','yt-playframe');f.title='유튜브 공식 플레이어';f.src=playlist?'https://www.youtube-nocookie.com/embed/videoseries?list='+encodeURIComponent(item.id):'https://www.youtube-nocookie.com/embed/'+encodeURIComponent(item.id);f.allow='accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; web-share';f.allowFullscreen=true;f.referrerPolicy='strict-origin-when-cross-origin';area.append(f);}else area.append(node('p','yt-note','이 영상은 외부 앱에서 재생할 수 없습니다. 유튜브에서 감상해 주세요.'));
    const links=node('div','yt-links');links.append(external('유튜브에서 열기 ↗',url));const close=node('button','secondary','플레이어 닫기');close.onclick=()=>{area.replaceChildren();area.hidden=true;};links.append(close);area.append(links);area.hidden=false;area.scrollIntoView({block:'start',behavior:'smooth'});
  }
  function drawPreview(root,longs){
    const grid=root.querySelector('.yt-preview-grid');grid.replaceChildren();
    const latest=longs.filter(x=>!isMusic(x)).slice().sort((a,b)=>String(b.publishedAt).localeCompare(String(a.publishedAt))).slice(0,4);
    if(!latest.length){grid.append(node('p','yt-empty','표시할 최신 찬양이 없습니다.'));return;}
    for(const x of latest){
      const b=node('button','yt-preview-item');b.type='button';b.setAttribute('aria-label',x.title+' 재생');
      const thumb=node('span','yt-preview-thumb','♫');const u=imageURL(x.thumbnail);if(u){const img=node('img');img.alt='';img.loading='lazy';img.src=u;img.onerror=()=>img.remove();thumb.replaceChildren(img);}
      const d=duration(x.duration);if(d)thumb.append(node('span','yt-duration','▶ '+d));
      b.append(thumb,node('strong','yt-preview-title',x.title));b.onclick=()=>selectItem(x);grid.append(b);
    }
  }
  // Playlist members are supplied by the scheduled sync in YouTube's playlist order.
  function playlistMembers(p) {
    if(!Array.isArray(p.members))return null;
    return p.members.filter(v=>v&&idOK(v.id)&&typeof v.title==='string');
  }
  function memberPanel(p, parent){
    const section=node('section','yt-members');section.id='yt-members-'+p.id;section.setAttribute('aria-label',p.title+' 곡 목록');
    const entries=playlistMembers(p);
    const head=node('div','yt-member-head');head.append(node('strong','',p.title));const play=node('button','secondary','▶ 전체 재생');play.type='button';play.onclick=()=>selectItem(p,true);head.append(play);section.append(head);
    if(entries===null){section.append(node('p','yt-note','수록곡 정보가 아직 갱신되지 않았습니다. 목록 새로고침 후 다시 확인해 주세요.'));section.append(external('유튜브 재생목록 열기 ↗','https://www.youtube.com/playlist?list='+encodeURIComponent(p.id)));return section;}
    const info=node('p','yt-note');section.append(info);
    const search=node('input','yt-member-search');search.type='search';search.placeholder='이 재생목록에서 곡 검색';search.setAttribute('aria-label','재생목록 내 곡 검색');search.value=state.memberQueries.get(p.id)||'';section.append(search);
    const rows=node('div','yt-member-list');section.append(rows);
    function show(){const q=search.value.trim().toLocaleLowerCase('ko-KR');state.memberQueries.set(p.id,search.value);const visible=entries.map((v,i)=>({v,i})).filter(({v})=>!q||v.title.toLocaleLowerCase('ko-KR').includes(q));info.textContent=`공개 수록 영상 ${entries.length.toLocaleString('ko-KR')}개`+(q?` · 검색 결과 ${visible.length}개`:'')+(Number(p.count)>entries.length?' · 비공개·삭제 등 표시 불가 영상 제외':'');rows.replaceChildren();
      if(!visible.length){rows.append(node('p','yt-empty',q?'검색 결과가 없습니다.':'표시 가능한 공개 영상이 없습니다.'));return;}
      const fragment=document.createDocumentFragment();for(const {v,i} of visible){const b=node('button','yt-member-row');b.type='button';b.setAttribute('aria-label',v.title+' 재생');b.append(node('span','yt-member-no',String(i+1)));const thumb=node('span','yt-member-thumb','♫');const u=imageURL(v.thumbnail);if(u){const img=node('img');img.alt='';img.loading='lazy';img.src=u;img.onerror=()=>img.remove();thumb.replaceChildren(img);}const d=duration(v.duration);if(d)thumb.append(node('span','yt-duration',d));const copy=node('span','yt-copy');copy.append(node('strong','',v.title));if(v.embeddable===false)copy.append(node('small','','유튜브에서 감상'));b.append(thumb,copy,node('span','yt-play','▶'));b.onclick=()=>selectItem(v);fragment.append(b);}rows.append(fragment);
    }
    search.oninput=show;show();return section;
  }
  function playlistRow(p,main){
    const wrapper=node('div','yt-playlist-group');const top=node('div','yt-playlist-top');main.setAttribute('aria-label',p.title+' 전체 재생');top.append(main);
    const toggle=node('button','yt-expand','곡 목록 보기 ▾');toggle.type='button';toggle.setAttribute('aria-controls','yt-members-'+p.id);top.append(toggle);wrapper.append(top);
    function setOpen(open){toggle.setAttribute('aria-expanded',String(open));toggle.textContent=open?'곡 목록 접기 ▴':'곡 목록 보기 ▾';if(open){if(!wrapper.querySelector('.yt-members'))wrapper.append(memberPanel(p,wrapper));}else wrapper.querySelector('.yt-members')?.remove();}
    toggle.onclick=()=>{const opening=state.expanded!==p.id;const parent=wrapper.parentElement;if(opening&&parent){for(const group of parent.querySelectorAll('.yt-playlist-group')){if(group!==wrapper){group.querySelector('.yt-members')?.remove();const other=group.querySelector('.yt-expand');other.setAttribute('aria-expanded','false');other.textContent='곡 목록 보기 ▾';}}}state.expanded=opening?p.id:null;setOpen(opening);};
    setOpen(state.expanded===p.id);return wrapper;
  }
  style.textContent+=`
  .yt-playlist-top{display:flex;align-items:stretch;gap:6px}.yt-playlist-top>.yt-item{flex:1;width:auto;min-width:0}.yt-playlist-top .yt-thumb{flex-basis:37%}.yt-expand{flex:0 0 70px;min-height:44px;padding:7px 4px;border:1px solid #d3dfcf;border-radius:12px;color:#365b42;background:#f5faf2;font-size:12px;font-weight:800;line-height:1.4;white-space:normal}.yt-expand[aria-expanded=true]{background:#e4efdd}.yt-members{margin:7px 0 9px;padding:9px;border:1px solid #dbe6d5;border-radius:13px;background:#f6faf3}.yt-member-head{display:flex;align-items:center;gap:8px;justify-content:space-between}.yt-member-head>strong{min-width:0;font-size:14px;overflow-wrap:anywhere;color:#284a3d}.yt-member-head>button{flex:none;font-size:11px;min-height:38px;padding:6px 9px}.yt-member-search{width:100%;margin:7px 0 9px!important;padding:9px!important;font-size:13px;min-height:40px;border-radius:10px}.yt-member-list{display:grid;gap:6px}.yt-member-row{display:flex;align-items:center;gap:7px;background:#fff;border:1px solid #e2e8dd;border-radius:10px;padding:6px;width:100%;text-align:left;min-height:52px;color:#183e43}.yt-member-no{font-size:11px;font-weight:700;color:#76826e;min-width:20px;text-align:center}.yt-member-thumb{position:relative;flex:0 0 30%;max-width:120px;aspect-ratio:16/9;border-radius:6px;overflow:hidden;background:#e9e4db;display:grid;place-items:center}.yt-member-thumb img{width:100%;height:100%;object-fit:contain;background:#171717}.yt-member-row .yt-copy strong{font-size:12px;-webkit-line-clamp:3}.yt-member-row .yt-play{font-size:15px}.yt-expand:focus-visible,.yt-member-row:focus-visible{outline:2px solid #205f66;outline-offset:2px}
  `;
  function draw(root){
    if(!root.isConnected)return;
    const list=root.querySelector('.yt-list'), status=root.querySelector('.yt-status'), more=root.querySelector('.yt-more'), results=root.querySelector('.yt-results'), preview=root.querySelector('.yt-preview');list.replaceChildren();more.hidden=true;
    const q=state.query.trim().toLocaleLowerCase('ko-KR');const overview=state.tab==='home';results.hidden=overview&&!q;preview.hidden=!!q;
    root.querySelectorAll('[data-yt-tab]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.ytTab===state.tab)));
    root.querySelector('.yt-section-title').textContent=overview?'전체 검색 결과':categories.find(x=>x[0]===state.tab)?.[1]||'찬양';
    root.querySelector('[data-yt-back]').hidden=overview;
    root.querySelector('.yt-search input').placeholder=overview?'찬양 제목을 검색하세요':'선택한 목록에서 검색';
    if(!state.data){status.textContent='찬양 목록을 불러오는 중…';root.querySelector('.yt-preview-grid').replaceChildren(node('p','yt-empty','최신 영상을 불러오는 중…'));return;}
    const playlist=state.tab==='playlists';const shorts=state.data.videos.filter(isShort),longs=state.data.videos.filter(x=>!isShort(x));
    drawPreview(root,longs);
    const source=overview?state.data.videos:playlist?state.data.playlists:state.tab==='shorts'?shorts:longs;
    const counts={latest:Math.min(24,longs.length),all:longs.length,playlists:state.data.playlists.length,shorts:shorts.length};
    root.querySelectorAll('[data-count]').forEach(el=>el.textContent=counts[el.dataset.count].toLocaleString('ko-KR')+'개');
    if(results.hidden)return;
    const matched=source.filter(x=>!q||x.title.toLocaleLowerCase('ko-KR').includes(q));
    const filtered=state.tab==='latest'&&!q?matched.slice(0,24):matched;
    status.textContent=(playlist?'재생목록 ':state.tab==='shorts'?'쇼츠 ':overview?'영상 ':'일반 동영상 ')+filtered.length.toLocaleString('ko-KR')+'개'+(state.tab==='latest'&&!q?' · 최신 24개':'')+' · 갱신 '+dateText(state.data.updatedAt);
    if(!filtered.length){list.append(node('p','yt-empty','검색 결과가 없습니다.'));return;}
    for(const x of filtered.slice(0,state.limit)){
      const b=node('button','yt-item');b.type='button';b.setAttribute('aria-label',x.title+' 재생');const thumb=node('span','yt-thumb','♫');const t=playlist?(x.thumbnails?.high||x.thumbnails?.medium||x.thumbnails?.default)?.url:x.thumbnail;const u=imageURL(t);if(u){const img=node('img');img.alt='';img.loading='lazy';img.src=u;img.onerror=()=>img.remove();thumb.replaceChildren(img);}const dur=playlist?`${Number(x.count)||0}개`:duration(x.duration);if(dur)thumb.append(node('span','yt-duration',dur));
      const copy=node('span','yt-copy');copy.append(node('strong','',x.title),node('small','',playlist?'유튜브 재생목록':dateText(x.publishedAt)));if(isMusic(x))copy.append(node('span','yt-kind','엘리안 뮤직'));else if(!playlist&&isShort(x))copy.append(node('span','yt-kind yt-kind-short','SHORTS'));b.append(thumb,copy,node('span','yt-play','▶'));b.onclick=()=>selectItem(x,playlist);list.append(playlist?playlistRow(x,b):b);
    }
    more.hidden=filtered.length<=state.limit;
  }
  function init(){
    const root=document.getElementById('yt-catalogue');if(!root)return;const input=root.querySelector('input');input.value=state.query;
    input.oninput=()=>{state.query=input.value;state.limit=24;draw(root);};
    const choose=(tab,clear=false)=>{state.tab=tab;state.limit=24;state.expanded=null;if(clear){state.query='';input.value='';}draw(root);if(tab!=='home')root.querySelector('.yt-section-title').scrollIntoView({block:'nearest',behavior:'smooth'});};
    root.querySelectorAll('[data-yt-tab]').forEach(b=>b.onclick=()=>choose(b.dataset.ytTab));
    root.querySelector('[data-yt-preview-all]').onclick=()=>choose('latest',true);
    root.querySelector('[data-yt-back]').onclick=()=>choose('home',true);
    root.querySelector('.yt-more').onclick=()=>{state.limit+=24;draw(root);};
    const refresh=root.querySelector('[data-yt-refresh]');const load=async()=>{refresh.disabled=true;try{await getData(true);draw(root);}catch{if(root.isConnected){draw(root);const msg=state.data?'갱신 실패 · 기존 목록 표시 중':'목록을 불러오지 못했습니다. 새로고침 또는 공식 채널을 이용하세요.';root.querySelector('.yt-status').textContent=msg;if(!state.data)root.querySelector('.yt-preview-grid').replaceChildren(node('p','yt-empty',msg));}}finally{refresh.disabled=false;}};
    refresh.onclick=load;draw(root);load();
  }
  let openShortsNext=false; window.ewOpenHomeShorts=()=>{openShortsNext=true;go('praise');};
  screens.praise=()=>{
    state.tab=openShortsNext?'shorts':'home';openShortsNext=false;state.query='';state.limit=24;state.expanded=null;state.memberQueries.clear();queueMicrotask(init);
    return `<header class="subhero yt-compact-hero"><img src="hero-full-v35.webp" alt="엘리안 워십"><button class="homebutton" onclick="go('home')">‹ 홈</button>${alertBell()}</header><div class="yt-brandline">말씀 찬양과 믿음의 고백으로 만든 <strong>창작 찬양 CCM</strong></div><section id="yt-player" class="panel" hidden></section>`+panel(`<div id="yt-catalogue"><div class="yt-intro"><div><span class="yt-eyebrow">ELIAN WORSHIP · CCM</span><h2>오늘, 어떤 찬양을 들을까요?</h2></div><img src="assets/praise.webp" alt=""></div><label class="yt-search"><span aria-hidden="true">⌕</span><input type="search" aria-label="찬양 제목 검색" placeholder="찬양 제목을 검색하세요"></label><div class="yt-categories" role="group" aria-label="찬양 종류">${categoryHTML()}</div><section class="yt-preview"><div class="yt-preview-head"><h2><span aria-hidden="true" class="yt-redplay">▶</span> 최신 유튜브 영상</h2><button type="button" class="yt-textbutton" data-yt-preview-all>전체 보기 ›</button></div><div class="yt-preview-grid"></div></section><section class="yt-results" hidden><div class="yt-listhead"><h2 class="yt-section-title">최신 찬양</h2><button type="button" class="yt-textbutton" data-yt-back>전체 메뉴</button></div><div class="yt-status" role="status"></div><div class="yt-list"></div><button type="button" class="secondary yt-more" hidden>영상 더 보기</button></section><button type="button" class="yt-mood yt-daily-link" onclick="go('mood')"><img src="${sunURL}" alt=""><span><strong>오늘의 찬양</strong><small>매일 한 곡 · 랜덤 찬양 추천</small></span><b aria-hidden="true">›</b></button><div class="yt-links"><button class="secondary" type="button" data-yt-refresh>목록 새로고침</button>${link('공식 채널',CHANNEL)}${link('공식 쇼츠',CHANNEL+'/shorts')}</div><p class="yt-note yt-disclaimer">제목의 쇼츠 표시를 기준으로 자동 분류합니다. 표시가 없는 쇼츠나 일반 음악이 일부 포함될 수 있습니다.</p></div>`);
  };
  // Daily recommendation: use only playlist membership supplied by the server-side sync.
  const dateInSeoul=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
  function seconds(s){const m=String(s||'').match(/^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/);return m?3600*+(m[1]||0)+60*+(m[2]||0)+ +(m[3]||0):0;}
  function recommendationPool(d,day){
    const ids=new Set(Array.isArray(d.recommendationIds)?d.recommendationIds:[]);
    const midnight=Date.parse(day+'T00:00:00+09:00');
    return d.videos.filter(v=>ids.has(v.id)&&v.embeddable===true&&!isShort(v)&&!isMusic(v)&&seconds(v.duration)>180&&seconds(v.duration)<=900&&Date.parse(v.publishedAt)<midnight).sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0);
  }
  function dailyPick(pool,day){if(!pool.length)return null;const n=Math.floor(Date.parse(day+'T00:00:00Z')/86400000);return pool[((n%pool.length)+pool.length)%pool.length];}
  const sun='<svg viewBox="0 0 80 80" fill="none" aria-hidden="true"><defs><linearGradient id="sunfill" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ffe8a4"/><stop offset="1" stop-color="#f3a43c"/></linearGradient></defs><circle cx="40" cy="40" r="20" fill="url(#sunfill)" stroke="#df9d3d" stroke-width="1.5"/><path d="M40 8v9m0 46v9M8 40h9m46 0h9M17 17l6 6m34 34 6 6m0-46-6 6M23 57l-6 6" stroke="#d89939" stroke-width="4" stroke-linecap="round"/><path d="M34 33a10 10 0 0 1 8-4" stroke="#fff8d9" stroke-width="3" stroke-linecap="round"/></svg>';
  const sunURL='assets/mood.webp';
  style.textContent+=`
  .page[data-page=mood] [hidden],.page[data-page=manage] [hidden]{display:none!important}.tiles .tile[onclick="go('mood')"] img{content:url("${sunURL}");object-fit:contain;padding:5px}.yt-daily-link{background:linear-gradient(120deg,#fffcf4,#fbe4c6)}.yt-daily-link b{color:#a86b26}.yt-sun{display:grid;place-items:center;width:54px;height:54px;flex:none;border-radius:15px;background:#fff5d9}.yt-sun svg{width:46px;height:46px}.daily-shell{padding:17px;background:linear-gradient(145deg,#fffdf6,#ffedcf);border:1px solid #fff;border-radius:22px;box-shadow:0 5px 18px #a36a2515}.daily-top{display:flex;align-items:center;gap:10px;margin-bottom:14px}.daily-top h2{font-size:23px;margin:4px 0}.daily-top p{font-size:12px;color:#806649;margin:0}.daily-image{aspect-ratio:16/9;display:grid;place-items:center;overflow:hidden;background:#eadcc4;border-radius:15px;color:#92764b}.daily-image img{width:100%;height:100%;object-fit:cover}.daily-title{font-size:18px;line-height:1.45;overflow-wrap:anywhere;margin:13px 0 6px;color:#183e43}.daily-meta{font-size:12px;color:#806649;margin:0 0 15px}.daily-actions{display:grid;grid-template-columns:1fr 1fr;gap:8px}.daily-actions button{min-height:44px;line-height:1.4}.daily-actions .primary{background:linear-gradient(125deg,#b67c29,#d99b49);color:#fff}.daily-label{font-weight:800;letter-spacing:.1em;color:#9b6b26;font-size:11px}.daily-random{margin-top:14px;padding:14px;border-radius:17px;border:1px solid #eadfcb;background:#fffdf8}.daily-random h3{font-size:17px;margin:0 0 6px;color:#183e43}.daily-random p{font-size:12px;color:#806649}.daily-random .secondary{width:100%}.daily-note{color:#806649;font-size:12px;line-height:1.6;margin:12px 0 0}.daily-status{color:#806649;font-size:13px;line-height:1.6;padding:12px 0}.daily-back{margin-top:14px;width:100%}
  `;
  function initDaily(){
    const root=document.getElementById('yt-daily');if(!root)return;
    const status=root.querySelector('.daily-status'), card=root.querySelector('.daily-card'), random=root.querySelector('[data-random]'), refresh=root.querySelector('[data-daily-refresh]');
    let pool=[], todayItem=null, current=null;
    function show(item,mode){
      current=item;card.hidden=false;root.querySelector('.daily-label-current').textContent=mode==='random'?'랜덤 추천 찬양':'오늘의 추천 찬양';
      const thumb=root.querySelector('.daily-image');thumb.replaceChildren(node('span','','♫'));const url=imageURL(item.thumbnail);if(url){const img=node('img');img.alt='';img.src=url;img.onerror=()=>img.remove();thumb.append(img);thumb.firstChild.remove();}
      root.querySelector('.daily-title').textContent=item.title;root.querySelector('.daily-meta').textContent='엘리안 워십 · '+duration(item.duration);root.querySelector('[data-daily-play]').onclick=()=>selectItem(item);root.querySelector('[data-daily-external]').href='https://www.youtube.com/watch?v='+encodeURIComponent(item.id);
    }
    function drawDaily(){
      if(!root.isConnected)return;const day=dateInSeoul();root.querySelector('.daily-date').textContent=day.replaceAll('-','. ');pool=recommendationPool(state.data,day);todayItem=dailyPick(pool,day);random.disabled=pool.length<2;root.querySelector('[data-today]').disabled=!todayItem;
      if(!todayItem){card.hidden=true;status.textContent='추천 가능한 찬양이 아직 없습니다. 자동 갱신 후 다시 확인하거나 은혜 찬양 메뉴를 이용해 주세요.';return;}
      status.textContent='';show(todayItem,'daily');
    }
    random.onclick=()=>{const choices=pool.filter(x=>x.id!==current?.id);if(choices.length)show(choices[Math.floor(Math.random()*choices.length)],'random');};
    root.querySelector('[data-today]').onclick=()=>{if(todayItem)show(todayItem,'daily');};
    async function loadDaily(){refresh.disabled=true;status.textContent='오늘의 찬양을 준비하고 있습니다…';try{await getData(true);drawDaily();}catch{if(root.isConnected){if(state.data){drawDaily();if(todayItem)status.textContent='갱신 실패 · 이전에 가져온 목록을 사용합니다.';}else status.textContent='찬양 목록을 불러오지 못했습니다. 인터넷 연결을 확인하고 다시 시도해 주세요.';}}finally{refresh.disabled=false;}}
    refresh.onclick=loadDaily;loadDaily();
  }
  const dailyScreen=()=>{queueMicrotask(initDaily);return head('오늘의 찬양')+`<section id="yt-player" class="panel" hidden></section>`+panel(`<div id="yt-daily"><div class="daily-shell"><div class="daily-top"><div class="yt-sun">${sun}</div><div><span class="daily-label">DAILY WORSHIP</span><h2>오늘의 찬양</h2><p><span class="daily-date"></span> · 하루 한 곡의 은혜</p></div></div><p class="daily-status" role="status"></p><div class="daily-card" hidden><span class="daily-label daily-label-current">오늘의 추천 찬양</span><div class="daily-image"></div><h3 class="daily-title"></h3><p class="daily-meta"></p><div class="daily-actions"><button type="button" class="primary" data-daily-play>▶ 앱에서 듣기</button><a class="secondary" data-daily-external target="_blank" rel="noopener noreferrer">유튜브에서 듣기 ↗</a></div></div><div class="daily-random"><h3>다른 찬양도 만나보세요</h3><p>추천 목록에서 새로운 한 곡을 골라 드립니다.</p><button type="button" class="secondary" data-random disabled>⤨ 랜덤 찬양 추천</button><div class="daily-actions" style="margin-top:8px"><button type="button" class="secondary" data-today disabled>오늘의 찬양으로</button><button type="button" class="secondary" data-daily-refresh>목록 새로고침</button></div></div><p class="daily-note">선정된 찬양 재생목록에서 일반 음악과 쇼츠 표시 영상, 3분 이하 및 15분 초과 영상은 제외합니다. 한국시간 날짜 기준 자동 추천입니다.</p></div><button type="button" class="secondary daily-back" onclick="go('praise')">전체 찬양 보러 가기 ›</button></div>`);};
  const tile=tiles.find(t=>t[0]==='mood');if(tile){tile[1]='오늘의 찬양';tile[2]='매일 새로운 은혜';tile[3]='#f8e1bc';}
  screens.mood=dailyScreen; screens.manage=dailyScreen;
  const originalMore=screens.more;
  screens.more=()=>originalMore().replace(btn('찬양 분류 관리',"go('manage')",'secondary'),'').replace('버전 0.3','버전 0.6');
  style.textContent+=`
  .page[data-page=praise] .yt-compact-hero{margin-bottom:0;background:#e9e3d6}.page[data-page=praise] .yt-compact-hero .ew-bell{width:42px;top:9px;right:10px}.page[data-page=praise] .yt-brandline{font-size:clamp(12px,3.4vw,16px);font-weight:700;text-align:center;line-height:1.55;padding:12px 0;color:#4f3a2c;letter-spacing:-.035em}.yt-brandline strong{color:#a84232}.page[data-page=praise] .panel{background:#fffdfb;padding:13px}.page[data-page=praise] .yt-intro{margin-bottom:0}.page[data-page=praise] .yt-intro img{width:43px}.page[data-page=praise] .yt-intro h2{margin:3px 0;font-size:clamp(18px,4.8vw,22px)}.yt-categories{gap:8px}.yt-category{display:grid;grid-template-columns:36px minmax(0,1fr);grid-template-rows:auto auto auto;align-items:center;column-gap:8px;row-gap:2px;min-height:79px;padding:9px 8px;border-radius:14px}.yt-cat-icon{width:35px;height:35px;grid-row:1 / 4;grid-column:1}.yt-cat-icon svg{width:23px;height:23px}.yt-category strong,.yt-category small,.yt-cat-count{grid-column:2}.yt-category strong{font-size:clamp(13px,3.4vw,16px);line-height:1.2}.yt-category small{font-size:10px;line-height:1.3}.yt-cat-count{font-size:10px}.yt-preview,.yt-results{margin-top:18px;padding-top:15px;border-top:1px solid #f0e4dc}.yt-preview-head{display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:10px}.page[data-page=praise] .yt-preview-head h2{margin:0;font-size:clamp(15px,4vw,19px);display:flex;align-items:center;gap:6px}.yt-redplay{background:#df3127;color:white;font-size:11px;display:inline-grid;place-items:center;width:24px;height:17px;border-radius:5px}.yt-textbutton{border:0;background:transparent;padding:7px 0;color:#a84232;font-size:12px;font-weight:750;white-space:nowrap;cursor:pointer}.yt-preview-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.yt-preview-item{background:transparent;border:0;padding:0;text-align:left;color:#173d44;min-width:0;cursor:pointer}.yt-preview-thumb{display:grid;place-items:center;position:relative;aspect-ratio:16/9;width:100%;border-radius:9px;overflow:hidden;background:#e8ded6;color:#986757}.yt-preview-thumb img{width:100%;height:100%;object-fit:cover;display:block}.yt-preview-title{font-size:11px;font-weight:650;line-height:1.4;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere;margin:5px 1px 0}.yt-preview-grid>.yt-empty{grid-column:1/-1}.yt-preview-item:focus-visible,.yt-textbutton:focus-visible{outline:2px solid #205f66;outline-offset:2px}.yt-mood{margin-bottom:8px}@media(max-width:350px){.yt-category{min-height:83px;padding:8px 5px;grid-template-columns:30px minmax(0,1fr);column-gap:5px}.yt-cat-icon{width:30px;height:30px}.yt-category small{font-size:9px}.yt-brandline{padding:10px 0}.page[data-page=praise] .panel{padding:10px}}
  `;
  if(['home','praise','mood','manage','more'].includes(page))render();
})();
