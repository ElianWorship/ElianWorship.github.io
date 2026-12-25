/* Elian Worship — public YouTube catalogue, v0.4 */
(() => {
  'use strict';
  const state = { data: null, pending: null, tab: 'latest', query: '', limit: 24 };
  const idOK = id => typeof id === 'string' && /^[A-Za-z0-9_-]{11}$/.test(id);
  const listOK = id => typeof id === 'string' && /^[A-Za-z0-9_-]{1,150}$/.test(id);
  const node = (tag, cls, text) => { const el = document.createElement(tag); if (cls) el.className = cls; if (text !== undefined) el.textContent = text; return el; };
  const imageURL = value => { try { const u = new URL(value); return u.protocol === 'https:' && /(^|\.)(ytimg\.com|ggpht\.com)$/.test(u.hostname) ? u.href : ''; } catch { return ''; } };
  const style = node('style');
  style.textContent = `
  .yt-search{display:flex;align-items:center;gap:8px;background:#fff;border:1px solid #f0cec5;border-radius:14px;padding:5px 12px;margin:12px 0}.yt-search input{border:0!important;background:transparent!important;margin:0!important;padding:10px 0!important;min-width:0;width:100%;outline:none}.yt-search:focus-within{outline:2px solid #b8544a}.yt-tabs{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:12px 0}.yt-tabs button{border:1px solid #efcfc4;background:#fff7f3;color:#694940;border-radius:12px;padding:11px 5px;font-weight:700;font-size:13px;cursor:pointer}.yt-tabs button[aria-selected=true]{background:#b9433a;color:white;border-color:#b9433a}.yt-list{display:grid;gap:8px}.yt-item{width:100%;display:flex;align-items:center;gap:11px;text-align:left;border:1px solid #f0ddd4;background:#fff;border-radius:14px;padding:8px;color:#173d44;cursor:pointer;box-shadow:0 3px 9px #724e3510}.yt-thumb{position:relative;flex:0 0 40%;aspect-ratio:16/9;max-width:180px;background:#e8ded6;border-radius:9px;overflow:hidden;display:grid;place-items:center;color:#986757}.yt-thumb img{width:100%;height:100%;object-fit:cover;display:block}.yt-duration{position:absolute;right:4px;bottom:4px;color:#fff;background:#000b;font-size:10px;padding:2px 4px;border-radius:4px}.yt-copy{flex:1;min-width:0;display:flex;flex-direction:column;gap:6px}.yt-copy strong{font-size:14px;line-height:1.4;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere}.yt-copy small{font-size:11px;color:#77675e}.yt-play{color:#b9433a;font-size:20px;flex-shrink:0}.yt-note{font-size:12px;color:#756257;line-height:1.5}.yt-status{font-size:12px;color:#756257;margin:10px 0}.yt-links{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}.yt-links a{font-size:12px}.yt-more{margin-top:12px;width:100%}.yt-selected-title{font-size:15px;line-height:1.5;margin:10px 0;color:#173d44;overflow-wrap:anywhere}.yt-playframe{aspect-ratio:16/9;width:100%;border:0;border-radius:12px;background:#000;display:block}.yt-empty{text-align:center;padding:20px 5px;color:#756257}
  `;
  document.head.append(style);
  function duration(s) { const m=String(s||'').match(/^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/); if(!m)return ''; const h=+(m[1]||0), n=+(m[2]||0), sec=+(m[3]||0); return h ? `${h}:${String(n).padStart(2,'0')}:${String(sec).padStart(2,'0')}` : `${n}:${String(sec).padStart(2,'0')}`; }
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
  function draw(root){
    if(!root.isConnected)return;
    const list=root.querySelector('.yt-list'), status=root.querySelector('.yt-status'), more=root.querySelector('.yt-more');list.replaceChildren();more.hidden=true;
    root.querySelectorAll('[data-yt-tab]').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.ytTab===state.tab)));
    if(!state.data){status.textContent='찬양 목록을 불러오는 중…';return;}
    const playlist=state.tab==='playlists';const source=playlist?state.data.playlists:state.data.videos;
    const q=state.query.trim().toLocaleLowerCase('ko-KR');const matched=source.filter(x=>!q||x.title.toLocaleLowerCase('ko-KR').includes(q));const filtered=state.tab==='latest'&&!q?matched.slice(0,24):matched;
    status.textContent=(playlist?'재생목록 ':'영상 ')+filtered.length.toLocaleString()+'개'+(state.tab==='latest'&&!q?' · 최신 24개':'')+' · 갱신 '+dateText(state.data.updatedAt);
    if(!filtered.length){list.append(node('p','yt-empty','검색 결과가 없습니다.'));return;}
    for(const x of filtered.slice(0,state.limit)){
      const b=node('button','yt-item');b.type='button';b.setAttribute('aria-label',x.title+' 재생');const thumb=node('span','yt-thumb','♫');const t=playlist?(x.thumbnails?.high||x.thumbnails?.medium||x.thumbnails?.default)?.url:x.thumbnail;const u=imageURL(t);if(u){const img=node('img');img.alt='';img.loading='lazy';img.src=u;img.onerror=()=>img.remove();thumb.replaceChildren(img);}const dur=playlist?`${Number(x.count)||0}개`:duration(x.duration);if(dur)thumb.append(node('span','yt-duration',dur));
      const copy=node('span','yt-copy');copy.append(node('strong','',x.title),node('small','',playlist?'유튜브 재생목록':dateText(x.publishedAt)));b.append(thumb,copy,node('span','yt-play','▶'));b.onclick=()=>selectItem(x,playlist);list.append(b);
    }
    more.hidden=filtered.length<=state.limit;
  }
  function init(){const root=document.getElementById('yt-catalogue');if(!root)return;const input=root.querySelector('input');input.value=state.query;input.oninput=()=>{state.query=input.value;state.limit=24;draw(root);};root.querySelectorAll('[data-yt-tab]').forEach(b=>b.onclick=()=>{state.tab=b.dataset.ytTab;state.limit=24;draw(root);});root.querySelector('.yt-more').onclick=()=>{state.limit+=24;draw(root);};const refresh=root.querySelector('[data-yt-refresh]');const load=async()=>{refresh.disabled=true;try{await getData(true);draw(root);}catch{if(root.isConnected){draw(root);root.querySelector('.yt-status').textContent=state.data?'갱신 실패 · 기존 목록 표시 중':'목록을 불러오지 못했습니다. 새로고침 또는 공식 채널을 이용하세요.';}}finally{refresh.disabled=false;}};refresh.onclick=load;draw(root);load();}
  screens.praise=()=>{
    queueMicrotask(init);
    return head('은혜 찬양')+feature('praise','ELIAN WORSHIP','말씀으로 드리는 예배','창작 CCM과 믿음의 고백을 담은 찬양을 만나보세요.',link('공식 채널에서 듣기',CHANNEL,'primary'))+`<div class="shortcuts"><a class="shortcut" href="${CHANNEL}/shorts" target="_blank" rel="noopener noreferrer"><span>♫</span>유튜브 쇼츠</a><button class="shortcut" onclick="go('mood')"><span>💗</span>마음별 찬양</button></div><section id="yt-player" class="panel" hidden></section>`+panel(`<div id="yt-catalogue"><h2>엘리안 워십 영상</h2><p class="yt-note">유튜브 공개 영상 목록 · 쇼츠 및 일반 영상 포함</p><label class="yt-search"><span aria-hidden="true">⌕</span><input type="search" aria-label="영상 제목 검색" placeholder="듣고 싶은 찬양을 검색하세요"></label><div class="yt-tabs" role="tablist" aria-label="영상 목록"><button type="button" role="tab" data-yt-tab="latest">최신 영상</button><button type="button" role="tab" data-yt-tab="all">전체 영상</button><button type="button" role="tab" data-yt-tab="playlists">재생목록</button></div><div class="yt-status" role="status"></div><div class="yt-list"></div><button type="button" class="secondary yt-more" hidden>영상 더 보기</button><div class="yt-links"><button class="secondary" type="button" data-yt-refresh>목록 새로고침</button>${link('공식 채널',CHANNEL)}</div></div>`);
  };
  if(page==='praise')render();
})();
