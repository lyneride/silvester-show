// Die Campwoche: Spielregeln und der einfache Computer-Mitspieler (ohne Bildschirm)
const {pan:PAN,ORT,STAT,EFF,NB,DI,WET}=window.D;
const QU={Buehne:'M',Kueche:'C',Material:'K',Gruppen:'P'};
const MAT={K:'Klebeband',C:'Kaffee',M:'Megafon',P:'Pflaster',J:'Danke-Chip'};
const ROLLE={
 PTW:{n:'Programmträgerin',ort:'Buehne',fap:'MPKC',f:'#ff6e3e',s:'Einmal am Tag: Kommt eine Panne auf die Bühne, bist du sofort dort und darfst sie gleich lösen. Auch wenn du nicht dran bist.'},
 TEC:{n:'Techniker',ort:'Buehne',fap:'KCKM',f:'#a9dcec',s:'Dein Klebeband zählt als jedes Material.'},
 EQU:{n:'Equipment Manager',ort:'Parcours',fap:'KCKP',f:'#f4a995',s:'Holst du Material, nimmst du 3 statt 2. Und zwar, was du willst.'},
 PER:{n:'Personal',ort:'Kueche',fap:'CPCM',f:'#b4d88b',s:'Nach deinem Zug bekommt ein Mitspieler deiner Wahl 1 Kaffee.'},
 CLM:{n:'Campleiter',ort:'Gast',fap:'CPMK',f:'#babfff',s:'Einmal am Tag: Schieb eine Panne auf der Leiste ein Feld zurück. Das kostet keine Aktion.'},
 CLW:{n:'Campleiterin',ort:'Tor',fap:'MCPK',f:'#f6dd5b',s:'Du ziehst immer zwei Pannen. Eine suchst du aus, die andere kommt unter den Stapel.'},
 PTM:{n:'Programmträger',ort:'Buehne',fap:'MCKP',f:'#ff6e3e',s:'Holst du Material, bekommt jeder andere auch 1 davon. Gilt nicht bei der Gastfamilie.'}};
const ALLE={GLW:'Gruppenleiterin',GLM:'Gruppenleiter',OC:'OC',...Object.fromEntries(Object.entries(ROLLE).map(([k,v])=>[k,v.n]))};
const TAG=['Montag','Dienstag','Mittwoch','Donnerstag','Freitag'],UHR=['7–8 Uhr','9 Uhr','10–11 Uhr','12–13 Uhr','14–15 Uhr','16–18 Uhr'],UHRN=['Aufbau','Opening','Spielzeit','Mittag','Spielzeit','Abholen'];
const klon=x=>JSON.parse(JSON.stringify(x)),zuf=n=>Math.floor(Math.random()*n),misch=a=>{for(let i=a.length-1;i>0;i--){const j=zuf(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const zahl=h=>Object.values(h).reduce((a,b)=>a+b,0);

function neuesSpiel(rollen,namen,tage,doppel){
 const S={n:rollen.length,R:rollen,N:namen,tage,doppel,nerven:8,pos:rollen.map(r=>ROLLE[r].ort),h:rollen.map(()=>({K:0,C:0,M:0,P:0,J:1})),fap:rollen.map(()=>0),g:{1:'Rutsche',2:'Wabbel',3:'Tower',4:'Square'},w:{1:0,2:0,3:0,4:0},bel:[],st:[0,1,2,3,4,5].map(s=>misch(PAN.map((p,i)=>i).filter(i=>PAN[i].s==s))),ab:[[],[],[],[],[],[]],wet:misch([0,1,2,3,4,5,6,7]).slice(0,5),tag:0,slot:-1,i:0,p:'morgen',sub:0,schritt:0,akt:0,feld:0,pt:1,cm:1,ende:null,zahlen:rollen.map(()=>({g:0,b:0})),knall:0,id:1,neu:[]};
 return S}
const wett=S=>S.wet[S.tag];
const zuO=S=>({2:['Rutsche','Wabbel'],3:['Tower','Square']})[wett(S)]||[];
const huete=(S,o)=>S.bel.filter(x=>x.o==o);
const nerv=(S,k)=>{S.nerven=Math.max(0,Math.min(10,S.nerven+k));if(S.nerven<=0)S.ende='nerven'};
const wild=(S,k)=>{if(S.pos.includes(S.g[k])||S.w[k])return false;S.w[k]=1;return true};
function gruppeWeiter(S,k){let i=STAT.indexOf(S.g[k]);const z=zuO(S);do i=(i+1)%9;while(z.includes(STAT[i]));S.g[k]=STAT[i];return huete(S,S.g[k]).length?wild(S,k):false}
function morgens(S){const w=wett(S);S.pt=1;S.cm=1;if(w==1)S.h.forEach(h=>zahl(h)<7&&h.C++);if(w==7)S.h.forEach(h=>zahl(h)<7&&h.K++)}
// Schritt 1a: alles ein Feld weiter. Gibt zurück, was geknallt hat
function schieben(S){S.bel.forEach(x=>x.z++);const k=S.bel.filter(x=>x.z>2);k.forEach(x=>knallen(S,x));return k}
function knallen(S,x){S.bel=S.bel.filter(y=>y.id!=x.id);S.ab[PAN[x.k].s].push(x.k);S.knall++;nerv(S,-2);x.wild=[1,2,3,4].filter(k=>S.g[k]==x.o&&wild(S,k))}
// Schritt 1b: neue Panne(n). kandidaten() nimmt die obersten Karten, lege() legt eine davon auf die Leiste
const wieviel=S=>S.doppel&&(S.slot==2||S.slot==4)?2:1;
function kandidaten(S,n){const a=[];for(let j=0;j<n;j++){if(!S.st[S.slot].length)S.st[S.slot]=misch(S.ab[S.slot].splice(0));const k=S.st[S.slot].pop();if(k!=null)a.push(k)}return a}
function lege(S,k,rest=[]){rest.forEach(q=>S.st[S.slot].unshift(q));const x={id:S.id++,k,o:PAN[k].o,z:wett(S)==5&&S.slot==0&&!S.neu.length?1:0};S.bel.push(x);S.neu.push(x.id);return x}
const schlimm=(S,i,k)=>zahlen(S,i,PAN[k].m,true).fehl.length*2+PAN[k].m.length+[1,2,3,4].filter(g=>S.g[g]==PAN[k].o).length+DI[S.pos[i]][PAN[k].o]*.2;
// Schritt 2
function kinder(S){const a=[];for(const id of S.neu){const x=S.bel.find(y=>y.id==id);if(!x)continue;const k=PAN[x.k].g;if(S.w[k])a.push({k,art:'steht'});else{const v=S.g[k];const w=gruppeWeiter(S,k);a.push({k,art:'zieht',von:v,nach:S.g[k],w})}
 for(const q of[1,2,3,4])if(S.g[q]==x.o&&!S.w[q])if(wild(S,q))a.push({k:q,art:'wild',o:x.o});else a.push({k:q,art:'ruhig',o:x.o})}
 S.neu=[];return a}
// Bezahlen. Erst selbst, dann Profi, dann Funk, dann Danke-Chips. Gibt Plan zurück
function zahlen(S,i,kost,profi){const h=klon(S.h),t=[],rest=[],weg=new Set((S.geiz||[]).filter(j=>j!=i));for(const q of kost)if(h[i][q]){h[i][q]--;t.push({q,w:i,a:'selbst'})}else rest.push(q);
 if(profi){if(rest.length)t.push({q:rest.pop(),a:'profi'});else if(t.length){const x=t.pop();h[i][x.q]++;t.push({q:x.q,a:'profi'})}}
 let off=[];for(const q of rest){if(S.R[i]=='TEC'&&h[i].K){h[i].K--;t.push({q,w:i,a:'tape'});continue}let f=false;for(let j=0;j<S.n&&!f;j++)if(j!=i&&!weg.has(j)&&h[j][q]){h[j][q]--;weg.add(j);t.push({q,w:j,a:'funk'});f=true}if(!f)off.push(q)}
 const fehl=[];for(const q of off){if(h[i].J){h[i].J--;t.push({q,w:i,a:'chip'});continue}let f=false;for(let j=0;j<S.n&&!f;j++)if(j!=i&&!weg.has(j)&&h[j].J){h[j].J--;weg.add(j);t.push({q,w:j,a:'chipfunk'});f=true}if(!f)fehl.push(q)}
 return{t,fehl,h}}
const wurf=S=>wett(S)==6?6:1+zuf(6);
function loesen(S,i,x){const z=zahlen(S,i,PAN[x.k].m,true);if(z.fehl.length)return null;S.h=z.h;S.bel=S.bel.filter(y=>y.id!=x.id);S.ab[PAN[x.k].s].push(x.k);S.zahlen[i].g++;return z}
function improvisieren(S,i,x){const z=zahlen(S,i,PAN[x.k].m,true);if(z.fehl.length!=1)return null;S.h=z.h;const w=wurf(S),ok=w>2;let kn=false;if(ok){S.bel=S.bel.filter(y=>y.id!=x.id);S.ab[PAN[x.k].s].push(x.k);S.zahlen[i].g++}else{const y=S.bel.find(y=>y.id==x.id);y.z++;if(y.z>2){knallen(S,y);kn=true}}return{w,ok,kn}}
const nimm=(S,i,q)=>{if(zahl(S.h[i])<7){S.h[i][q]++;return true}return false};
const grund=(S,o,i)=>{const ks=[1,2,3,4].filter(k=>S.g[k]==o&&!S.w[k]);return o=='Square'?S.pos.filter(p=>p==o).length:{Rutsche:2,Wabbel:2,Tower:2,Parcours:1,Hotspot:0,Octa:0,Sugli:1,Nudel:ks.length>1?4:2}[o]};
// Nerven gutschreiben und Gruppe weiterziehen lassen
function begeistert(S,i,k,n){n+=wett(S)==0&&n>=0?1:0;const v=S.nerven;nerv(S,n);S.zahlen[i].b++;gruppeWeiter(S,k);return S.nerven-v}
function feierabend(S){const w=[1,2,3,4].filter(k=>S.w[k]).length,fr=S.tag==4,p=fr?0:S.n-2;nerv(S,-w-p);if(!S.ende){if(fr)S.ende=S.fap.every(x=>x)?'sieg':'fap';else if(S.tag+1>=S.tage)S.ende='sieg';else S.h.forEach(h=>zahl(h)<7&&h.J++)}return{w,p}}

// ---------- Computer-Mitspieler ----------
function brauch(S,i){const c={K:0,C:0,M:0,P:0};for(const x of S.bel)for(const q of PAN[x.k].m)c[q]+=1+x.z;if(S.tage>1&&S.tag>=1)S.R.forEach((r,j)=>{if(!S.fap[j])for(const q of ROLLE[r].fap)c[q]+=(j==i?.9:.25)*(S.tag<2?1:2)});for(const q in c)c[q]-=S.h.reduce((a,h)=>a+h[q],0)*.9+S.h[i][q]*.4;return c}
const beste=c=>Object.keys(c).sort((a,b)=>c[b]-c[a])[0];
function ideen(S,i){const d=DI[S.pos[i]],r=S.R[i],L=[];for(const o in ORT){const ex=Math.max(0,Math.ceil((d[o]-S.feld)/2));if(ex>=S.akt)continue;const ko=ex*2.2+.12*d[o],H=huete(S,o),add=(v,a,x)=>v-ko>.05&&L.push({v:v-ko,a,o,ex,...x});
 if(H.length){for(const y of H){const z=zahlen(S,i,PAN[y.k].m,true),dr=2-y.z,V=5+[1,2,3,4].filter(k=>S.g[k]==o).length-1.2*dr;if(!z.fehl.length)add(V+1,'L',{x:y.id});else if(z.fehl.length==1&&dr<=0)add(V*.66-.3,'I',{x:y.id})}continue}
 if(S.tag>=2&&!S.fap[i]&&ROLLE[r].ort==o&&!zahlen(S,i,ROLLE[r].fap,false).fehl.length)add(4.5+1.5*(S.tag-2),'F');
 if(STAT.includes(o)&&!zuO(S).includes(o)){const ru=[1,2,3,4].filter(k=>S.g[k]==o&&!S.w[k]),wi=[1,2,3,4].filter(k=>S.g[k]==o&&S.w[k]),need=Math.max(0,S.n+1-S.nerven);if(ru.length&&S.nerven<10)add(Math.min(10-S.nerven,2.2)*(.75+.22*need*(S.slot+2)/7),'B',{k:ru[0]});if(wi.length)add(1.5+(S.slot>3?.5:0),'R',{k:wi[0]})}
 const f=QU[o]||(o=='Gast'?'*':null);if(f&&zahl(S.h[i])<6){const c=brauch(S,i),v=f=='*'||r=='EQU'?Math.max(...Object.values(c)):c[f];add(Math.min(3,Math.max(0,v))*.75,'M')}}
 return L.sort((a,b)=>b.v-a.v)}
const IDT={L:(S,a)=>`zu „${ORT[a.o]}“ gehen und die Panne lösen`,I:(S,a)=>`zu „${ORT[a.o]}“ gehen und improvisieren (würfeln)`,F:(S,a)=>'eigenen Teil für die Party abgeben',B:(S,a)=>`bei „${ORT[a.o]}“ Gruppe ${a.k} begeistern`,R:(S,a)=>`bei „${ORT[a.o]}“ die wilde Gruppe ${a.k} beruhigen`,M:(S,a)=>`bei „${ORT[a.o]}“ Material holen`};
// Probelauf: bis zu 4 verschiedene Zugpläne
function plaene(S,i){const A=ideen(S,i),P=[],ges=new Set();for(const a of A){const s=a.a+a.o;if(ges.has(s))continue;ges.add(s);const T=klon(S),L=[a];probe(T,i,a);let g=0;while(T.akt>0&&g++<5){const b=ideen(T,i)[0];if(!b)break;L.push(b);probe(T,i,b)}P.push({L,txt:L.map(x=>IDT[x.a](S,x)).join(', dann '),v:L.reduce((q,x)=>q+x.v,0)});if(P.length>3)break}return P.sort((a,b)=>b.v-a.v)}
function probe(T,i,a){T.akt-=1+a.ex;T.feld=Math.max(0,T.feld+2*a.ex-DI[T.pos[i]][a.o]);T.pos[i]=a.o;const x=T.bel.find(y=>y.id==a.x);if(a.a=='L')loesen(T,i,x);else if(a.a=='I')T.bel=T.bel.filter(y=>y.id!=a.x);else if(a.a=='F'){T.h=zahlen(T,i,ROLLE[T.R[i]].fap,false).h;T.fap[i]=1}else if(a.a=='R')T.w[a.k]=0;else if(a.a=='B'){if(a.o=='Rutsche')T.feld+=2;begeistert(T,i,a.k,grund(T,a.o,i)||1.5)}else holen(T,i,a.o)}
// Programmträger: alle anderen bekommen auch 1
function mitgeben(S,i,o,b){const g=[];if(S.R[i]!='PTM'||!QU[o]||!b.length)return g;for(let j=0;j<S.n;j++)if(j!=i&&nimm(S,j,QU[o]))g.push(j);return g}
function holen(S,i,o,wahl){const r=S.R[i],n=r=='EQU'?3:2,f=QU[o],b=[];for(let j=0;j<n;j++){const q=wahl?wahl[j]:(r=='EQU'||!f)?beste(brauch(S,i)):f;if(q&&nimm(S,i,q))b.push(q)}return b}
