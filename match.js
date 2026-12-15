// Marriage matching rules. Stars 0 = Ashwini, signs 0 = Aries. b = bride, g = groom.
// Kerala set: every count starts from the bride's star; rajju is the middle-nadi rule; vedha uses pairs only.
const MT=(()=>{
const GANA=[0,1,2,1,0,1,0,0,2,2,1,1,0,2,0,2,0,2,2,1,1,0,2,2,1,1,0],NADI=[0,1,2,2,1,0,0,1,2,2,1,0,0,1,2,2,1,0,0,1,2,2,1,0,0,1,2],RAJ=[0,1,2,3,4,3,2,1,0,0,1,2,3,4,3,2,1,0,0,1,2,3,4,3,2,1,0];
const ANI=[0,1,2,3,3,4,5,2,5,6,6,7,8,9,8,9,10,10,4,11,12,11,13,0,13,7,1];
const YO=["42232221013321","24332222312320","23421213312031","33242111122202","22124212210211","22212402213321","22111042222212","12312224303221","03312223412221","11121120141121","32220323214221","33022322212432","22301212222342","10121121111224"].map(r=>[...r].map(Number));
const VED=[[0,17],[1,16],[2,15],[3,14],[5,21],[6,20],[7,19],[8,18],[9,26],[10,25],[11,24],[12,23]];
const VAS=[[4,7],[3,6],[5],[7,8],[6],[11,2],[9,5],[3],[11],[0,10],[0],[9]];
const LORD=s=>TX.sign[s][2],FR={Sun:["Moon Mars Jupiter","Venus Saturn"],Moon:["Sun Mercury",""],Mars:["Sun Moon Jupiter","Mercury"],Mercury:["Sun Venus","Moon"],Jupiter:["Sun Moon Mars","Mercury Venus"],Venus:["Mercury Saturn","Sun Moon"],Saturn:["Mercury Venus","Sun Moon Mars"]};
const rel=(a,b)=>a===b?2:FR[a][0].includes(b)?2:FR[a][1].includes(b)?0:1;
const DINA=[2,4,6,8,9,11,13,15,18,20,24,26],SAME=[3,5,9,12,15,20,21,26],MAH=[4,7,10,13,16,19,22,25];
// result: 2 good, 1 middling, 0 not matching
function porutham(b,g){const n=(g.nak-b.nak+27)%27+1,r=(g.sign-b.sign+12)%12+1,o=[],add=(k,v,x)=>o.push({k,v,...x});
 add("dinam",n===1?(SAME.includes(b.nak)?2:1):DINA.includes(n)?2:0,{n});
 const gb=GANA[b.nak],gg=GANA[g.nak];add("ganam",gb===gg||(gb===1&&gg===0)?2:(gb===0&&gg===1)||gg===2?1:0,{gb,gg});
 const y=YO[ANI[b.nak]][ANI[g.nak]];add("yoni",y>=3?2:y>=1?(y===1?1:2):0,{yb:ANI[b.nak],yg:ANI[g.nak]});
 add("rasi",[1,7,9,10,11].includes(r)?2:[3,4,8,12].includes(r)?1:0,{r});
 const l=LORD(b.sign),m=LORD(g.sign),q=rel(l,m)+rel(m,l);add("adhipan",q>=3?2:q===2?1:q===1?1:0,{l,m});
 const v1=VAS[b.sign].includes(g.sign),v2=VAS[g.sign].includes(b.sign);add("vasyam",b.sign===g.sign||(v1&&v2)?2:v1||v2?2:0,{v1,v2});
 add("mahendram",MAH.includes(n)?2:0,{n});add("deergham",n>13?2:n>=7?1:0,{n});
 const mid=NADI[b.nak]===1&&NADI[g.nak]===1;add("rajju",mid?0:2,{nb:NADI[b.nak],ng:NADI[g.nak],rb:RAJ[b.nak],rg:RAJ[g.nak]});
 add("vedham",VED.some(([x,z])=>(x===b.nak&&z===g.nak)||(x===g.nak&&z===b.nak))?0:2,{});
 return{items:o,score:o.reduce((s,x)=>s+x.v/2,0)}}
const VR=[1,2,3,0],vas=(s,d)=>s===4?3:s===7?4:s===3||s===11?2:s===0||s===1?0:s===8?(d<15?1:0):s===9?(d<15?0:2):1,VM=[[2,1,1,0,1],[1,2,.5,0,1],[1,.5,2,1,1],[0,0,1,2,0],[1,1,1,0,2]];
function ashta(b,g){const o=[],add=(k,v,m)=>o.push({k,v,m}),vr=s=>[2,1,0,3][s%4]; // fire 2, earth 1, air 0, water 3
 add("varna",vr(g.sign)>=vr(b.sign)?1:0,1);add("vashya",VM[vas(b.sign,b.deg??10)][vas(g.sign,g.deg??10)],2);
 const t=(x,y)=>[3,5,7].includes(((y.nak-x.nak+27)%27+1)%9)?0:1.5;add("tara",t(b,g)+t(g,b),3);add("yoni",YO[ANI[b.nak]][ANI[g.nak]],4);
 const p=rel(LORD(b.sign),LORD(g.sign)),q=rel(LORD(g.sign),LORD(b.sign)),s=p+q;add("maitri",LORD(b.sign)===LORD(g.sign)||s===4?5:s===3?4:p===1&&q===1?3:s===2?1:s===1?.5:0,5);
 const gb=GANA[b.nak],gg=GANA[g.nak];add("gana",gb===gg?6:gg===0&&gb===1?6:gg===1&&gb===0?5:gg===2&&gb===0?1:0,6);
 const d=(g.sign-b.sign+12)%12+1;add("bhakoot",[2,12,5,9,6,8].includes(d)?0:7,7);add("nadi",NADI[b.nak]===NADI[g.nak]?0:8,8);return{items:o,score:o.reduce((x,y)=>x+y.v,0)}}
const H6=[1,2,4,7,8,12];
function papa(list){const by=Object.fromEntries(list.map(p=>[p.name,p])),rows=[];let t=0;for(const[r,w]of[["Lagna",1],["Moon",.5],["Venus",.25]])for(const p of["Mars","Saturn","Sun","Rahu"]){const h=(by[p].sign-by[r].sign+12)%12+1;if(H6.includes(h)){t+=w;rows.push([p,r,h,w])}}return{total:t,rows}}
function chovva(list){const c=RP.analyse(list),by=c.by,f=r=>(by.Mars.sign-by[r].sign+12)%12+1,h=["Lagna","Moon","Venus"].map(f),on=h.map(x=>H6.includes(x)),ex=[];if(/exalted|own/.test(c.dig("Mars")))ex.push("own");if(c.occ(by.Mars.house).includes("Jupiter")||c.aspects("Jupiter").includes(by.Mars.house))ex.push("jupiter");return{h,on,ex,level:on[0]?(ex.length?1:2):on[1]||on[2]?1:0}}
// Mahadasha changes of the two people that fall within six months of each other.
function sandhi(d1,d2,from,to){const a=d1.map(m=>m.end),b=d2.map(m=>m.end),o=[];a.forEach((x,i)=>b.forEach((y,j)=>{if(Math.abs(x-y)<183*864e5&&Math.max(x,y)>from&&Math.min(x,y)<to)o.push({a:x,b:y,la:d1[i].lord,lb:d2[j].lord,na:d1[i+1]?.lord,nb:d2[j+1]?.lord})}));return o}
// Support for marriage in one month: dasha lords linked to houses 7, 2, 11, then Jupiter and Saturn from the Moon.
function support(P,t){const c=P.c,by=c.by,pt=n=>{const o=c.owns(n),h=by[n].house;let v=0;[[7,2],[2,1],[11,1]].forEach(([x,w])=>{if(o.includes(x))v+=w;if(h===x)v+=w});if(n==="Venus")v+=2;if(n==="Jupiter")v+=1;if([6,8,12].includes(h))v-=.5;return v},m=P.dasha.find(m=>m.start<=t&&t<m.end),a=m?.sub.find(a=>a.start<=t&&t<a.end);if(!a)return null;const f=b=>(K.signAt(Sky,b,t,"lahiri")-by.Moon.sign+12)%12+1,j=f("Jupiter"),s=f("Saturn");return{v:pt(m.lord)*.8+pt(a.lord)*1.2+([2,5,7,9,11].includes(j)?1.5:0)+([3,6,11].includes(s)?.5:[12,1,2,8].includes(s)?-.5:0),m:m.lord,a:a.lord,j}}
// Wedding dates. Stars and weekdays as commonly listed for Kerala marriages.
const WS=[3,4,9,11,12,14,16,18,20,25,26];
function days(o){const R=[],q=15*6e4,DAY=864e5,pos=(b,t)=>{const T=Sky.MakeTime(new Date(t)),v=b==="Moon"?Sky.GeoMoon(T):Sky.GeoVector(b,T,true);return K.n360(Math.atan2(v.y,v.x)*180/Math.PI)};
 for(let d=0;d<o.days;d++){const ms=o.start+d*DAY,noon=ms+12*36e5-o.off,T=Sky.MakeTime(new Date(noon)).tt/36525,ay=K.ayan("lahiri",T)+K.nut(T).psi,sr=VG.sun(Sky,noon,o.lat,o.lon);if(!sr.rise||!sr.set)continue;const wd=new Date(ms).getUTCDay(),su=pos("Sun",noon),ss=Math.floor(K.n360(su-ay)/30);
  if(o.months&&([3,5,8,10].includes(ss)||(ss===11&&K.n360(su-ay)%30>=15)))continue;if(o.weekend?![0,6].includes(wd):[2,6].includes(wd))continue;
  if(Math.abs(K.diff(pos("Jupiter",noon),su))<11||Math.abs(K.diff(pos("Venus",noon),su))<9)continue;
  const len=(sr.set-sr.rise)/8,rk=sr.rise+[7,1,6,4,5,3,2][wd]*len;let run=null,best=null;const end=()=>{if(run&&(!best||run.b-run.a>best.b-best.a))best=run;run=null};
  for(let t=sr.rise;t<=sr.set;t+=q){const mo=pos("Moon",t),sn=pos("Sun",t),nk=Math.floor(K.n360(mo-ay)*27/360),el=K.n360(mo-sn),ti=Math.floor(el/12),ka=Math.floor(el/6),ok=WS.includes(nk)&&![3,8,13].includes(ti%15)&&ti!==29&&!(ka>0&&ka<57&&(ka-1)%7===6)&&!(t+q>rk&&t<rk+len);if(ok){run=run&&run.nk===nk?{...run,b:t+q}:(end(),{a:t,b:t+q,nk,ti,sg:Math.floor(K.n360(mo-ay)/30)})}else end()}end();
  if(!best||best.b-best.a<45*6e4)continue;best.b=Math.min(best.b,sr.set);
  const per=o.stars.map(s=>{const c=((best.nk-s.nak+27)%27+1)%9,m=(best.sg-s.sign+12)%12+1;return{tara:![3,5,7].includes(c),moon:![4,8,12].includes(m)}}),v=per.reduce((x,p)=>x+p.tara+p.moon,0);if(v<2)continue;R.push({ms,wd,...best,rk:[rk,rk+len],rise:sr.rise,per,v,sun:ss})}return R}
return{porutham,ashta,papa,chovva,sandhi,support,days,GANA,NADI,RAJ,ANI,YO,WS}})();
