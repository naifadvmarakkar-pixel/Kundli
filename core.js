const K=(()=>{
const R=Math.PI/180,n360=x=>((x%360)+360)%360,diff=(a,b)=>n360(a-b+180)-180;
const SIGNS=["Mesha","Vrishabha","Mithuna","Karka","Simha","Kanya","Tula","Vrischika","Dhanu","Makara","Kumbha","Meena"],EN=["Aries","Taurus","Gemini","Cancer","Leo","Virgo","Libra","Scorpio","Sagittarius","Capricorn","Aquarius","Pisces"];
const NAK=["Ashwini","Bharani","Krittika","Rohini","Mrigashira","Ardra","Punarvasu","Pushya","Ashlesha","Magha","Purva Phalguni","Uttara Phalguni","Hasta","Chitra","Swati","Vishakha","Anuradha","Jyeshtha","Mula","Purva Ashadha","Uttara Ashadha","Shravana","Dhanishta","Shatabhisha","Purva Bhadrapada","Uttara Bhadrapada","Revati"];
const YEARS=[["Ketu",7],["Venus",20],["Sun",6],["Moon",10],["Mars",7],["Rahu",18],["Jupiter",16],["Saturn",19],["Mercury",17]],DAY=864e5;
// Mean ayanamsa = value at epoch + IAU 2006 general precession since then.
const prec=T=>(5028.796195*T+1.1054348*T*T)/3600;
// Nutation in longitude, main terms (Meeus, Astronomical Algorithms, ch. 22), about 0.5 arcsec.
const nut=T=>{const o=(125.0445479-1934.1362891*T)*R,l=(280.4665+36000.7698*T)*R,m=(218.3165+481267.8813*T)*R;
 return{psi:(-17.2*Math.sin(o)-1.32*Math.sin(2*l)-.23*Math.sin(2*m)+.21*Math.sin(2*o))/3600,eps:23.4392911-.0130042*T+(9.2*Math.cos(o)+.57*Math.cos(2*l)+.1*Math.cos(2*m)-.09*Math.cos(2*o))/3600}};
const T56=(2435553.5-2451545)/36525,T00=(2415020-2451545)/36525;
const AY={lahiri:[23.25-nut(T56).psi,T56],kp:[22+21/60+50/3600,T00],raman:[21+52/3600,T00]};
const ayan=(k,T)=>AY[k][0]+prec(T)-prec(AY[k][1]);
const fm={};
const off=(zone,ms)=>{const f=fm[zone]??=new Intl.DateTimeFormat("en-US",{timeZone:zone,hourCycle:"h23",year:"numeric",month:"numeric",day:"numeric",hour:"numeric",minute:"numeric",second:"numeric"}),p={};
 for(const x of f.formatToParts(new Date(ms)))p[x.type]=+x.value;return Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute,p.second)-Math.floor(ms/1e3)*1e3};
// Every UTC moment that shows this local clock time: none, one or two.
const resolve=(local,zone)=>[...new Set([off(zone,local-DAY),off(zone,local+DAY)])].map(o=>({utc:local-o,off:o})).filter(c=>off(zone,c.utc)===c.off).sort((a,b)=>a.utc-b.utc);
const asc=(lst,lat,eps)=>n360(Math.atan2(Math.cos(lst*R),-(Math.sin(lst*R)*Math.cos(eps*R)+Math.tan(lat*R)*Math.sin(eps*R)))/R);
const vec=(A,b,t,rt)=>A.RotateVector(A.Rotation_EQJ_ECT(rt||t),b==="Moon"?A.GeoMoon(t):A.GeoVector(b,t,true));
const lonOf=(A,b,t)=>{const v=vec(A,b,t);return n360(Math.atan2(v.y,v.x)/R)};
const info=l=>{l=n360(l)%360;const s=Math.floor(l/30),q=l*27/360,k=Math.floor(q);return{lon:l,sign:s,deg:l-s*30,nak:k,pada:Math.floor((q-k)*4)+1,nav:Math.floor(l*12/40)%12}};
const chart=(A,ms,lat,lon,o)=>{const t=A.MakeTime(new Date(ms)),T=t.tt/36525,N=nut(T),a=ayan(o.ayan,T),ta=a+N.psi,out=[];
 out.push({id:"La",name:"Lagna",...info(asc(A.SiderealTime(t)*15+lon,lat,N.eps)-ta)});
 for(const[id,b]of[["Su","Sun"],["Mo","Moon"],["Ma","Mars"],["Me","Mercury"],["Ju","Jupiter"],["Ve","Venus"],["Sa","Saturn"]]){
  const v=diff(lonOf(A,b,A.MakeTime(t.ut+.25)),lonOf(A,b,A.MakeTime(t.ut-.25)))*2;out.push({id,name:b,speed:v,retro:v<0,...info(lonOf(A,b,t)-ta)})}
 let node;if(o.node==="true"){const p=vec(A,"Moon",A.MakeTime(t.ut-.01),t),q=vec(A,"Moon",A.MakeTime(t.ut+.01),t);node=Math.atan2(p.y*q.z-p.z*q.y,-(p.z*q.x-p.x*q.z))/R-ta}
 else node=125.0445479-1934.1362891*T+.0020754*T*T-a;
 out.push({id:"Ra",name:"Rahu",...info(node)},{id:"Ke",name:"Ketu",...info(node+180)});
 for(const p of out)p.house=(p.sign-out[0].sign+12)%12+1;return{ayan:a,list:out}};
const split=(f,s,e,d)=>{let y=0,a=s;return YEARS.map((_,i)=>{const[l,n]=YEARS[(f+i)%9];y+=n;const b=s+(e-s)*y/120,r={lord:l,years:n,start:a,end:b,sub:d>1?split((f+i)%9,a,b,d-1):[]};a=b;return r})};
const dasha=(moon,ms)=>{const q=n360(moon)%360*27/360,k=Math.floor(q),f=k%9,s=ms-YEARS[f][1]*365.25*DAY*(q-k);return split(f,s,s+120*365.25*DAY,3)};
// Worked examples 25.b (Sun) and 47.a (Moon) in Meeus, Astronomical Algorithms. Returns arcminutes.
const selfCheck=A=>[["Sun",2448908.5,199.906061],["Moon",2448724.5,133.167265]].map(([b,j,x])=>Math.abs(diff(lonOf(A,b,A.AstroTime.FromTerrestrialTime(j-2451545)),x))*60);
// Western: tropical zodiac, Placidus cusps (equal houses from the Ascendant where Placidus is undefined).
const cusps=(lst,lat,e)=>{const A=asc(lst,lat,e),ecl=ra=>n360(Math.atan2(Math.sin(ra*R),Math.cos(ra*R)*Math.cos(e*R))/R),c=[];
 const it=f=>{let ra=f(0);for(let i=0;i<60;i++){const d=Math.asin(Math.sin(e*R)*Math.sin(ecl(ra)*R)),x=Math.tan(lat*R)*Math.tan(d);if(Math.abs(x)>=1)return null;ra=f(Math.asin(x)/R)}return ecl(ra)};
 const v=[it(a=>lst+(90+a)/3),it(a=>lst+2*(90+a)/3),it(a=>lst+180-2*(90-a)/3),it(a=>lst+180-(90-a)/3)];
 if(Math.abs(lat)>66||v.includes(null))return{asc:A,system:"equal",cusps:Array.from({length:12},(_,i)=>n360(A+i*30))};
 c[0]=A;c[9]=ecl(lst);[c[10],c[11],c[1],c[2]]=v;for(const[i,j]of[[3,9],[4,10],[5,11],[6,0],[7,1],[8,2]])c[i]=n360(c[j]+180);return{asc:A,system:"Placidus",cusps:c}};
const ASP=[["Conjunction",0,8],["Sextile",60,5],["Square",90,7],["Trine",120,7],["Opposition",180,8]];
const west=(A,ms,lat,lon)=>{const t=A.MakeTime(new Date(ms)),N=nut(t.tt/36525),w=cusps(n360(A.SiderealTime(t)*15+lon),lat,N.eps);
 w.list=[["Su","Sun"],["Mo","Moon"],["Me","Mercury"],["Ve","Venus"],["Ma","Mars"],["Ju","Jupiter"],["Sa","Saturn"],["Ur","Uranus"],["Ne","Neptune"],["Pl","Pluto"]].map(([id,b])=>{const l=lonOf(A,b,t),v=diff(lonOf(A,b,A.MakeTime(t.ut+.25)),lonOf(A,b,A.MakeTime(t.ut-.25)));let h=0;while(h<11&&n360(l-w.cusps[h])>=n360(w.cusps[h+1]-w.cusps[h]))h++;return{id,name:b,lon:l,sign:Math.floor(l/30),deg:l%30,retro:v<0,house:h+1}});
 w.aspects=[];w.list.forEach((a,i)=>w.list.slice(i+1).forEach(b=>{const d=Math.abs(diff(a.lon,b.lon));for(const[n,x,o]of ASP)if(Math.abs(d-x)<=o)w.aspects.push({a,b,type:n,orb:Math.abs(d-x)})}));w.aspects.sort((a,b)=>a.orb-b.orb);return w};
const signAt=(A,b,ms,k)=>{const t=A.MakeTime(new Date(ms)),T=t.tt/36525;return Math.floor(n360(lonOf(A,b,t)-ayan(k,T)-nut(T).psi)/30)%12};
return{cusps,west,signAt,SIGNS,EN,NAK,off,resolve,asc,ayan,nut,info,chart,dasha,selfCheck,n360,diff}})();
