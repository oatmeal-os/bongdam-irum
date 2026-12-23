{
const $=i=>document.getElementById(i);
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* 띠 배너: 끊김 없이 흐르도록 두 번 이어 붙임 */
const mq=$('mq');mq.innerHTML+=mq.innerHTML;

/* 헤더: 스크롤하면 흰 바탕 */
const hd=$('hd');
const onScroll=()=>hd.classList.toggle('solid',scrollY>40);
addEventListener('scroll',onScroll,{passive:true});onScroll();

/* PC 상단 메뉴: 마우스를 올리거나 키보드로 들어오면 펼침 */
const gnb=$('gnb');
const openG=o=>hd.classList.toggle('open',o);
hd.addEventListener('mouseleave',()=>openG(false));
gnb.addEventListener('mouseenter',()=>openG(true));
gnb.addEventListener('focusin',()=>openG(true));
gnb.addEventListener('focusout',e=>{if(!gnb.contains(e.relatedTarget))openG(false);});
gnb.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{openG(false);a.blur();}));

/* 전체 메뉴 */
const menu=$('menu'),bg=$('burger');
const setM=o=>{menu.classList.toggle('on',o);bg.setAttribute('aria-expanded',o);document.body.style.overflow=o?'hidden':'';if(o)$('close').focus();};
bg.addEventListener('click',()=>setM(true));
$('close').addEventListener('click',()=>{setM(false);bg.focus();});
menu.querySelectorAll('nav a').forEach(a=>a.addEventListener('click',()=>setM(false)));

/* 진료시간 팝업 (첫 페이지, 오늘 하루 보지 않기) */
const pop=$('pop');
const closePop=()=>pop.classList.remove('on');
if(pop){
 const today=new Date().toLocaleDateString('sv');
 let hidden=false;try{hidden=localStorage.getItem('popHide')===today}catch(e){}
 if(!hidden)pop.classList.add('on');
 $('popClose').addEventListener('click',closePop);
 $('popToday').addEventListener('click',()=>{try{localStorage.setItem('popHide',today)}catch(e){}closePop();});
 pop.addEventListener('click',e=>{if(e.target===pop)closePop();});
}
addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(pop&&pop.classList.contains('on'))closePop();else if(menu.classList.contains('on')){setM(false);bg.focus();}});

/* 첫 화면 사진: 옆으로 부드럽게 넘어감 (5초마다, 번호·밀기로도 이동) */
if($('show')){
 const box=$('show'),fr=[...box.querySelectorAll('.frames>div')],bt=[...box.querySelectorAll('.nums button')].slice(0,fr.length),pb=$('showPause');
 let cur=0,busy=false,auto=!reduce,tm=null,x0=null;
 const wait=()=>{clearTimeout(tm);if(auto)tm=setTimeout(()=>{if(document.hidden)wait();else to(cur+1,1);},5000);};
 const to=(i,dir)=>{
  i=(i+fr.length)%fr.length;if(busy||i===cur)return;
  const a=fr[cur],b=fr[i];cur=i;
  bt.forEach((e,k)=>k===i?e.setAttribute('aria-current','true'):e.removeAttribute('aria-current'));
  if(reduce){a.classList.remove('on');b.classList.add('on');return;}
  busy=true;b.style.transform=`translateX(${dir*100}%)`;b.style.visibility='visible';void b.offsetWidth;
  a.classList.add('move');b.classList.add('move');a.style.transform=`translateX(${-dir*100}%)`;b.style.transform='translateX(0)';
  setTimeout(()=>{a.classList.remove('on','move');b.classList.remove('move');b.classList.add('on');a.style.cssText=b.style.cssText='';busy=false;},1250);
  wait();
 };
 bt.forEach((e,i)=>e.addEventListener('click',()=>to(i,i>cur?1:-1)));
 const label=()=>{pb.textContent=auto?'II':'▶';pb.setAttribute('aria-label',auto?'자동 넘김 멈추기':'자동 넘김 시작');};
 pb.addEventListener('click',()=>{auto=!auto;label();wait();});
 box.addEventListener('pointerdown',e=>{x0=e.clientX;});
 addEventListener('pointerup',e=>{if(x0===null)return;const d=e.clientX-x0;x0=null;if(Math.abs(d)>40)to(cur+(d<0?1:-1),d<0?1:-1);});
 addEventListener('pointercancel',()=>{x0=null;});
 box.addEventListener('dragstart',e=>e.preventDefault());
 label();wait();
}

/* 가로 카드 화살표 */
document.querySelectorAll('.arrows button').forEach(b=>b.addEventListener('click',()=>{const r=$(b.dataset.for);r.scrollBy({left:+b.dataset.d*(r.firstElementChild.offsetWidth+20),behavior:reduce?'auto':'smooth'});}));

/* 둘러보기: 분류 탭과 크게 보기 */
if($('galGrid')){
 const tabs=[...$('galTabs').children],items=[...$('galGrid').children],lb=$('lb');
 let shown=items,at=0,from=null;
 const pick=c=>{tabs.forEach(t=>t.setAttribute('aria-pressed',t.dataset.cat===c));shown=items.filter(i=>{const ok=c==='all'||i.dataset.cat===c;i.hidden=!ok;return ok;});};
 const fromHash=()=>{const c=location.hash.slice(1);pick(tabs.some(t=>t.dataset.cat===c)?c:'all');};
 tabs.forEach(t=>t.addEventListener('click',()=>pick(t.dataset.cat)));
 addEventListener('hashchange',fromHash);fromHash();
 const show=i=>{at=(i+shown.length)%shown.length;const im=shown[at].querySelector('img');$('lbImg').src=im.src;$('lbImg').alt=im.alt;$('lbCap').textContent=(at+1)+' / '+shown.length;};
 const close=()=>{lb.classList.remove('on');document.body.style.overflow='';if(from)from.focus();};
 items.forEach(b=>b.addEventListener('click',()=>{from=b;show(shown.indexOf(b));lb.classList.add('on');document.body.style.overflow='hidden';$('lbClose').focus();}));
 $('lbClose').addEventListener('click',close);
 $('lbPrev').addEventListener('click',()=>show(at-1));
 $('lbNext').addEventListener('click',()=>show(at+1));
 lb.addEventListener('click',e=>{if(e.target===lb)close();});
 addEventListener('keydown',e=>{if(!lb.classList.contains('on'))return;if(e.key==='Escape')close();if(e.key==='ArrowLeft')show(at-1);if(e.key==='ArrowRight')show(at+1);});
}

/* 스크롤하면 나타나는 효과 */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}}),{threshold:.15});
document.querySelectorAll('.rv').forEach(el=>io.observe(el));

/* 카카오 지도: 기존 홈페이지에서 쓰던 약도. 화면에 가까워지면 불러옴 */
if($('kmap')&&location.protocol!=='file:'){
 const load=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.body.appendChild(s);});
 const start=async()=>{
  try{
   await load('https://ssl.daumcdn.net/dmaps/map_js_init/roughmapLoader.js');
   await load('https://t1.kakaocdn.net/kakaomapweb/roughmap/place/prod/207038f2_1774248312945/roughmapLander.js');
   $('kmap').hidden=false;
   new daum.roughmap.Lander({timestamp:'1735964821472',key:'2moxv',mapHeight:'360'}).render();
  }catch(e){$('kmap').hidden=true;}
 };
 const near=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){near.disconnect();start();}},{rootMargin:'600px'});
 near.observe($('visit'));
}
}
