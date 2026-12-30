const $=i=>document.getElementById(i),rad=Math.PI/180,DIR=['U','TL','T','TG','S','BD','B','BL'];
let P=[],C=[],E=null,U=null,D=null,turns=[],climbs=[],drops=[],z=1,ctr=null,V=null,at=0,tab=null,name='';
const dist=(a,b)=>Math.hypot((b[1]-a[1])*rad*Math.cos((a[0]+b[0])/2*rad),(b[0]-a[0])*rad)*6371000,T=()=>C[C.length-1],clamp=d=>Math.max(0,Math.min(d,T()));
function lerp(d,f){d=clamp(d);let a=0,b=C.length-1;while(b-a>1){const m=(a+b)>>1;C[m]<=d?a=m:b=m}const t=C[b]>C[a]?(d-C[a])/(C[b]-C[a]):0;return f(a)+t*(f(b)-f(a))}
const pos=d=>[lerp(d,i=>P[i][0]),lerp(d,i=>P[i][1])],ele=d=>lerp(d,i=>E[i]);
function brg(a,b){const u=pos(a),v=pos(b);return(Math.atan2((v[1]-u[1])*Math.cos(u[0]*rad),v[0]-u[0])/rad+360)%360}
const heading=d=>brg(Math.min(d,T()-20),Math.min(T(),d+20)),delta=(a,b)=>((b-a+540)%360)-180;
function parse(t){const x=new DOMParser().parseFromString(t,'application/xml');if(x.getElementsByTagName('parsererror').length)throw Error('File ini bukan GPX yang valid.');
  for(const n of['trkpt','rtept']){const r=[];for(const e of x.getElementsByTagNameNS('*',n)){const a=parseFloat(e.getAttribute('lat')),o=parseFloat(e.getAttribute('lon')),h=parseFloat(e.getElementsByTagNameNS('*','ele')[0]?.textContent),l=r[r.length-1];
    if(Math.abs(a)<=90&&Math.abs(o)<=180&&!(l&&l[0]===a&&l[1]===o))r.push([a,o,isFinite(h)?h:null])}if(r.length>1)return r}
  throw Error('GPX ini tidak berisi track atau route.')}
// File FIT (Garmin, Wahoo, Coros, dll.): ambil posisi dan elevasi dari pesan "record" (nomor 20)
function parseFit(buf){try{return readFit(buf)}catch(e){throw e instanceof RangeError?Error('File ini bukan FIT yang valid.'):e}}
function readFit(buf){const v=new DataView(buf),r=[],N=buf.byteLength,bad=()=>Error('File ini bukan FIT yang valid.');let base=0;
  while(base+12<=N){const hs=v.getUint8(base);if(hs<12||v.getUint32(base+8)!==0x2E464954){if(base)break;throw bad()}
    const end=Math.min(N,base+hs+v.getUint32(base+4,true)),defs=[];let o=base+hs;
    while(o<end){const h=v.getUint8(o++);
      if(!(h&0x80)&&h&0x40){if(o+5>end)break;const le=!v.getUint8(o+1),id=v.getUint16(o+2,le),n=v.getUint8(o+4),F={};let size=0;o+=5;
        if(o+n*3>end)break;for(let i=0;i<n;i++,o+=3){const s=v.getUint8(o+1);F[v.getUint8(o)]=[size,s];size+=s}
        if(h&0x20){const m=v.getUint8(o++);for(let i=0;i<m;i++,o+=3)size+=v.getUint8(o+1)}
        defs[h&15]={le,id,F,size};continue}
      const d=defs[h&0x80?(h>>5)&3:h&15];if(!d)throw bad();if(o+d.size>end)break;
      if(d.id===20){const get=(k,s,fn)=>d.F[k]&&d.F[k][1]===s?v[fn](o+d.F[k][0],d.le):null,
          y=get(0,4,'getInt32'),x=get(1,4,'getInt32'),e=get(78,4,'getUint32'),a=get(2,2,'getUint16');
        if(y!==null&&x!==null&&y!==0x7FFFFFFF&&x!==0x7FFFFFFF){const lat=y*180/2**31,lon=x*180/2**31,l=r[r.length-1],
            h=e!==null&&e!==0xFFFFFFFF?e/5-500:a!==null&&a!==0xFFFF?a/5-500:null;
          if(Math.abs(lat)<=90&&!(l&&l[0]===lat&&l[1]===lon))r.push([lat,lon,h])}}
      o+=d.size}
    base=end+2}
  if(r.length<2)throw Error('File FIT ini tidak berisi titik GPS.');return r}
const load=async f=>{const b=await f.arrayBuffer();return/\.fit$/i.test(f.name)||b.byteLength>12&&new DataView(b).getUint32(8)===0x2E464954?parseFit(b):parse(new TextDecoder().decode(b))};
function prepare(){
  C=[0];for(let i=1;i<P.length;i++)C[i]=C[i-1]+dist(P[i-1],P[i]);
  const n=P.length,h=P.map(p=>p[2]);E=U=D=null;
  if(h.filter(v=>v!==null).length>=n/2){let l=h.find(v=>v!==null);for(let i=0;i<n;i++)h[i]===null?h[i]=l:l=h[i];
    const s=[0];for(const v of h)s.push(s[s.length-1]+v);let a=0,b=0;E=h.map((_,i)=>{while(C[i]-C[a]>40)a++;while(b<n-1&&C[b+1]-C[i]<=40)b++;return(s[b+1]-s[a])/(b-a+1)});
    U=[0];D=[0];let ref=E[0];for(let i=1;i<n;i++){const g=E[i]-ref,ok=Math.abs(g)>=3||i===n-1;U[i]=U[i-1]+(ok&&g>0?g:0);D[i]=D[i-1]+(ok&&g<0?-g:0);if(ok)ref=E[i]}}
  turns=[];let best=null;for(let d=30;d<T()-30;d+=10){const v=delta(brg(d-30,d-5),brg(d+5,d+30));
    if(Math.abs(v)>=50){if(!best||Math.abs(v)>Math.abs(best.v))best={d,v}}else if(best){turns.push(best);best=null}}if(best)turns.push(best);
  climbs=E?runs(1):[];drops=E?runs(-1):[]}
// ruas naik (s=1) atau turun (s=-1): minimal 20 m dan rata-rata 2,5%, boleh terputus kurang dari 15 m
function runs(s){const out=[],h=d=>s*ele(d);let lo=0,hi=0,el=h(0),eh=el;const end=()=>{const g=eh-el,l=hi-lo;if(l>0&&g>=20&&g/l>=.025)out.push({a:lo,l,g})};
  for(let d=0;d<=T();d+=50){const e=h(d);if(e>eh){hi=d;eh=e}else if(e<eh-15){end();lo=hi=d;el=eh=e}if(e<=el){lo=hi=d;el=eh=e}}end();return out}
const every=n=>{const k=Math.max(1,Math.ceil(P.length/n)),r=[];for(let i=0;i<P.length;i+=k)r.push(i);r.push(P.length-1);return r};
function ctx(c){const r=devicePixelRatio||1,w=c.clientWidth,h=c.clientHeight;c.width=w*r;c.height=h*r;const g=c.getContext('2d');g.scale(r,r);g.font='11px system-ui';return[g,w,h]}
function draw(){const ink=getComputedStyle(document.body).color;let[g,w,h]=ctx($('prof'));const X=d=>6+d/T()*(w-12);
  if(E){let lo=1/0,hi=-1/0;for(const e of E){lo=Math.min(lo,e);hi=Math.max(hi,e)}const Y=e=>h-18-(e-lo)/Math.max(hi-lo,20)*(h-38);
    g.beginPath();g.moveTo(X(0),h-16);for(const i of every(800))g.lineTo(X(C[i]),Y(E[i]));g.lineTo(X(T()),h-16);g.closePath();g.fillStyle='#7da08c';g.fill();g.save();g.clip();g.fillStyle='#c93f10';g.fillRect(0,0,X(at),h);g.restore();
    g.fillStyle=ink;g.fillText(Math.round(lo)+'–'+Math.round(hi)+' m, total naik ±'+Math.round(U[U.length-1])+' m',6,13)}
  else{g.fillStyle=ink;g.fillText('File ini tidak berisi elevasi.',6,13)}
  g.fillStyle=ink;g.fillRect(X(at)-1,18,2,h-34);g.fillText('0',6,h-4);const t=(T()/1000).toFixed(1)+' km';g.fillText(t,w-6-g.measureText(t).width,h-4);
  drawMap(ink)}
let BB=null;
function bounds(){const k=Math.cos(P[0][0]*rad);let a=1/0,b=-1/0,c=1/0,d=-1/0;for(const p of P){const x=p[1]*k;if(x<a)a=x;if(x>b)b=x;if(p[0]<c)c=p[0];if(p[0]>d)d=p[0]}BB={k,a,b,c,d}}
function drawMap(ink=getComputedStyle(document.body).color){const[g,w,h]=ctx($('map')),{k,a,b,c,d}=BB,me=pos(at),
  s=Math.min((w-24)/(b-a||1e-9),(h-24)/(d-c||1e-9))*z,C0=z===1?[(a+b)/2,(c+d)/2]:ctr||[me[1]*k,me[0]],xy=p=>[w/2+(p[1]*k-C0[0])*s,h/2-(p[0]-C0[1])*s];V={s,C0,w,h};
  const line=(from,to,col)=>{g.beginPath();let px=1e9,py=1e9,pen=false,last=null;const put=(q,force)=>{const vis=q[0]>-50&&q[0]<w+50&&q[1]>-50&&q[1]<h+50;
      if(!force&&Math.abs(q[0]-px)+Math.abs(q[1]-py)<1.5)return;if(pen||vis){if(!pen)g.moveTo(...(last||q));g.lineTo(...q)}pen=vis;last=q;px=q[0];py=q[1]};
    put(xy(pos(from)),true);for(let i=0;i<P.length;i++)if(C[i]>from&&C[i]<to)put(xy(P[i]));put(xy(pos(to)),true);g.strokeStyle=col;g.lineWidth=z>1?4:3;g.lineJoin=g.lineCap='round';g.stroke()};
  line(at,T(),'#7da08c');if(at>0)line(0,at,'#c93f10');
  for(const[p,col]of[[P[0],'#0f8a55'],[P[P.length-1],ink]]){g.beginPath();g.arc(...xy(p),4,0,7);g.fillStyle=col;g.fill()}
  g.save();g.translate(...xy(me));g.rotate(heading(at)*rad);g.beginPath();g.moveTo(0,-10);g.lineTo(7,7);g.lineTo(0,3);g.lineTo(-7,7);g.closePath();g.fillStyle='#1a62c9';g.fill();g.strokeStyle='#fff';g.lineWidth=1.5;g.stroke();g.restore();
  const mpp=111195/s,t=mpp*w/3,e=10**Math.floor(Math.log10(t)),n=(t/e>=5?5:t/e>=2?2:1)*e;g.fillStyle=ink;g.fillRect(8,h-8,n/mpp,2);g.fillText(n<1000?n+' m':n/1000+' km',8,h-12);g.fillText('U ↑',w-26,14)}
const maxZ=()=>Math.max(1,(BB.b-BB.a+BB.d-BB.c)*111195/300);
function zoom(f,x,y){const o=V,nz=Math.max(1,Math.min(maxZ(),z*f));if(x!==undefined&&nz>1){const r=1-z/nz;ctr=[o.C0[0]+(x-o.w/2)/o.s*r,o.C0[1]-(y-o.h/2)/o.s*r]}else if(z===1)ctr=null;z=nz;if(z===1)ctr=null;drawMap()}
const met=v=>Math.max(0,Math.round(v)).toLocaleString('id-ID')+' m';
const fmt=m=>m<1000?Math.round(m/10)*10+' m':(m/1000).toFixed(1)+' km';
const next=()=>turns.find(t=>t.d>at+15);
function info(){$('km').textContent='km '+(at/1000).toFixed(2);const t=next(),v=t&&Math.abs(t.v),h=heading(at);
  $('turn').textContent=t?(v>150?'↶ Putar balik':(t.v<0?'↰ ':'↱ ')+(v>110?'Tajam ke ':'Belok ')+(t.v<0?'kiri':'kanan'))+' dalam '+fmt(t.d-at):'↑ Ikuti jalur sampai finis';
  $('nturn').disabled=!t;const a=Math.max(0,at-50),b=clamp(at+50),g=E?(ele(b)-ele(a))/(b-a)*100:0;
  $('d1').textContent=E?Math.round(ele(at))+' m':'–';$('d2').textContent=E?(g>0?'+':'')+g.toFixed(1)+'%':'–';$('d3').textContent=DIR[Math.round(h/45)%8]+' '+Math.round(h)+'°';
  $('d4').textContent=fmt(T()-at);$('d5').textContent=E?met(U[U.length-1]-lerp(at,i=>U[i])):'–';
  const m=Math.round(at/1000/(+$('spd').value>0?+$('spd').value:10)*60);$('d6').textContent=Math.floor(m/60)+'j '+m%60+'m';
  const L=a=>a[a.length-1];$('d7').textContent=E?met(L(U)):'–';$('d8').textContent=E?met(L(D)):'–';$('d9').textContent=E?met(L(D)-lerp(at,i=>D[i])):'–';
  document.querySelectorAll('#tree [data-a]').forEach(e=>e.classList.toggle('now',at>=+e.dataset.a&&at<+e.dataset.b));draw()}
async function open(){const h=Math.round(heading(at)),p=pos(at).map(v=>v.toFixed(6)).join(','),url=$('split').checked?
    'https://www.google.com/maps/@'+p+',3a,90y,'+h%360+'h,90t/data=!3m5!1e1!3m3!9m2!1b1!2i42':
    'https://www.google.com/maps/@?api=1&map_action=pano&viewpoint='+encodeURIComponent(p)+'&heading='+(h>180?h-360:h)+'&pitch=0&fov=90';
  if(tab!==null)try{await chrome.tabs.update(tab,{url,active:true});return}catch(e){tab=null}
  tab=(await chrome.tabs.create({url})).id;chrome.storage.session.set({tab})}
function go(d){at=clamp(d);ctr=null;info();chrome.storage.local.set({at});open().catch(e=>$('msg').textContent='Tab Street View gagal dibuka: '+e.message)}
function tree(){const box=$('tree');box.textContent='';if(!E){box.textContent='Perlu data elevasi di file rute.';return}
  const km=T()/1000,G=(km>500?100:km>150?50:km>50?25:km>15?10:5)*1000;
  const node=(txt,par)=>{const d=document.createElement('details'),s=document.createElement('summary');s.textContent=txt;d.append(s);par.append(d);return d};
  for(const[nm,verb,list,A]of[['Tanjakan','naik',climbs,U],['Turunan','turun',drops,D]]){
    const top=node(nm+': total '+verb+' '+met(A[A.length-1])+' ('+list.length+' ruas)',box);
    for(let a=0;a<T();a+=G){const b=Math.min(T(),a+G),L=list.filter(c=>c.a>=a&&c.a<a+G),
      g=node('km '+Math.round(a/1000)+'–'+(b<T()?Math.round(b/1000):'finis')+': '+verb+' '+met(lerp(b,i=>A[i])-lerp(a,i=>A[i]))+' ('+L.length+' ruas)',top);g.dataset.a=a;g.dataset.b=a+G;
      const leaf=document.createElement('div');leaf.className='leaf';g.append(leaf);if(!L.length)leaf.textContent='Tidak ada ruas '+nm.toLowerCase()+' yang berarti.';
      for(const c of L){const t=document.createElement('button');t.textContent='km '+(c.a/1000).toFixed(1)+': '+fmt(c.l)+', '+verb+' '+met(c.g)+', rata-rata '+(c.g/c.l*100).toFixed(1)+'%';t.onclick=()=>go(c.a);leaf.append(t)}}}}
function start(){prepare();bounds();z=1;ctr=null;$('app').hidden=false;tree();info()}
$('file').onchange=async()=>{const f=$('file').files[0];if(!f)return;$('msg').textContent='';try{const R=await load(f);P=R;name=f.name;at=0;start();go(0);await chrome.storage.local.set({P,name})}catch(e){$('msg').textContent=e.message}};
$('fwd').onclick=()=>go(at+ +$('step').value);$('back').onclick=()=>go(at-$('step').value);$('nturn').onclick=()=>{const t=next();if(t)go(t.d)};
addEventListener('keydown',e=>{const s={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1}[e.key];if(s&&P.length&&!/INPUT|SELECT/.test(e.target.tagName)){e.preventDefault();go(at+s*$('step').value)}});
let drag=false;const mv=e=>{at=clamp((e.offsetX-6)/($('prof').clientWidth-12)*T());info()};
$('prof').onpointerdown=e=>{drag=true;$('prof').setPointerCapture(e.pointerId);mv(e)};$('prof').onpointermove=e=>drag&&mv(e);$('prof').onpointerup=$('prof').onpointercancel=()=>{if(drag){drag=false;go(at)}};
$('step').onchange=()=>chrome.storage.local.set({step:$('step').value});$('spd').oninput=()=>{chrome.storage.local.set({spd:$('spd').value});info()};
$('zin').onclick=()=>zoom(2);$('zout').onclick=()=>zoom(.5);$('zall').onclick=()=>{z=1;ctr=null;drawMap()};
$('zpos').onclick=()=>{ctr=null;if(z===1)z=Math.min(maxZ(),Math.max(2,(BB.b-BB.a+BB.d-BB.c)*111195/3000));drawMap()};
$('map').addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.002),e.offsetX,e.offsetY)},{passive:false});
let pan=null;$('map').onpointerdown=e=>{if(z>1){pan=[e.clientX,e.clientY,...V.C0];$('map').setPointerCapture(e.pointerId)}};
$('map').onpointermove=e=>{if(pan){ctr=[pan[2]-(e.clientX-pan[0])/V.s,pan[3]+(e.clientY-pan[1])/V.s];drawMap()}};$('map').onpointerup=$('map').onpointercancel=()=>pan=null;
const all=o=>document.querySelectorAll('#tree details').forEach(d=>d.open=o);$('topen').onclick=()=>all(true);$('tclose').onclick=()=>all(false);
$('split').onchange=()=>{chrome.storage.local.set({split:$('split').checked});go(at)};
addEventListener('resize',()=>P.length&&draw());
(async()=>{const s=await chrome.storage.local.get(['P','name','at','step','spd','split']);tab=(await chrome.storage.session.get('tab')).tab??null;$('step').value=s.step||'50';$('spd').value=s.spd||'20';$('split').checked=s.split!==false;
  if(!P.length&&s.P?.length>1){P=s.P;name=s.name;at=s.at||0;$('msg').textContent='';start();at=clamp(at);info()}})();
