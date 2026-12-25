const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
// Menu
const menu=$('#menu'),nav=$('#nav');
const setMenu=o=>{nav.classList.toggle('open',o);menu.setAttribute('aria-expanded',o)};
menu.onclick=()=>setMenu(!nav.classList.contains('open'));
$('#links').onclick=e=>{if(e.target.closest('a'))setMenu(false)};
addEventListener('keydown',e=>{if(e.key==='Escape')setMenu(false)});
// Food filter. The full list is long, so start with the first nine
let allEat=false,eatF='';
const eat=()=>{let n=0;const hit=$$('#eatlist .card').filter(c=>{const ok=!eatF||c.dataset.g===eatF;c.hidden=!ok||(!allEat&&!eatF&&n>=9);n+=ok;return ok});$('#moreeat').hidden=allEat||!!eatF||hit.length<=9};
$('#moreeat').onclick=()=>{allEat=true;eat()};eat();
$$('#eatf button').forEach(b=>b.onclick=()=>{
  $$('#eatf button').forEach(x=>x.setAttribute('aria-pressed',x===b));
  eatF=b.dataset.f;eat();
});
// Business finder: a few plain-word hints help people who search by need
const HINT={'Shops':'store gift','Hair and beauty':'salon haircut barber','Pets and animals':'vet dog cat adopt','Auto':'car repair tow mechanic dealer','Health and care':'doctor clinic medical','Home and trades':'contractor builder lawn','Banks and insurance':'money loan finance','Legal':'lawyer attorney','Real estate':'realtor homes house title','Groceries and farms':'grocery food produce','Places to stay':'hotel motel lodging camping','Churches':'worship faith','Family and community':'club kids newspaper gym'};
const rows=$$('#dir li').map(el=>({el,c:el.dataset.c,t:(el.querySelector('div').textContent+' '+(HINT[el.dataset.c]||'')).toLowerCase().replace(/’/g,"'")}));
let all=false;const LIMIT=12;
function find(){
  const words=$('#q').value.toLowerCase().replace(/’/g,"'").split(/\s+/).filter(Boolean),c=$('#cat').value;
  const hit=rows.filter(r=>(!c||r.c===c)&&words.every(w=>r.t.includes(w)));
  const cut=!all&&!words.length&&!c?LIMIT:Infinity,shown=new Set(hit.slice(0,cut));
  rows.forEach(r=>r.el.hidden=!shown.has(r));
  $('#more').hidden=hit.length<=cut;
  $('#count').textContent=!hit.length?'No matches. Try a shorter word or another category.':shown.size<hit.length?`Showing ${shown.size} of ${hit.length}`:`${hit.length} ${hit.length===1?'listing':'listings'}`;
}
$('#q').oninput=$('#cat').onchange=find;$('#more').onclick=()=>{all=true;find()};find();
// Dated events disappear once they pass
const today=new Date().toLocaleDateString('en-CA',{timeZone:'America/Indiana/Indianapolis'});
$$('#dated li').forEach(l=>{if(l.dataset.d<today)l.remove()});
if(!$('#dated li'))$('#datedbox').remove();
// Weather, straight from the National Weather Service
(async()=>{
  const get=async u=>{const r=await fetch(u,{signal:AbortSignal.timeout(12000)});if(!r.ok)throw Error(r.status);return r.json()};
  const add=(p,t,x,c)=>{const n=document.createElement(t);n.textContent=x;if(c)n.className=c;p.append(n);return n};
  get('https://api.weather.gov/alerts/active?zone=INC119').then(a=>a.features.slice(0,3).forEach(f=>{
    const p=add($('#alerts'),'p','','wxalert');add(p,'strong',f.properties.event+'. ');p.append(f.properties.headline||'');
  })).catch(()=>{});
  try{
    const p=(await get('https://api.weather.gov/points/39.2867,-86.7625')).properties;
    const [h,d]=await Promise.all([get(p.forecastHourly),get(p.forecast)]);
    const now=h.properties.periods.find(x=>new Date(x.endTime)>new Date());
    $('#temp').textContent=now.temperature+'°';$('#cond').textContent=now.shortForecast;
    const ps=d.properties.periods;
    ps.map((x,i)=>[x,ps[i+1]]).filter(([x])=>x.isDaytime).slice(0,5).forEach(([x,n])=>{
      const b=add($('#days'),'div','');
      add(b,'b',new Date(x.startTime).toLocaleDateString('en-US',{weekday:'short',timeZone:'America/Indiana/Indianapolis'}));
      add(b,'span',x.temperature+'°'+(n?' / '+n.temperature+'°':''),'hl');add(b,'span',x.shortForecast);
    });
  }catch{$('#temp').textContent='';$('#cond').textContent='The forecast isn’t loading right now. Use the link below.'}
})();
