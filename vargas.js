// Traditional tables: 16 Parashari vargas, ashtakavarga, panchanga attributes, sunrise.
const VG=(()=>{const f=Math.floor,N=K.n360;
const el=s=>s%4,mo=s=>s%3,odd=s=>s%2===0; // sign 0 = Aries; odd signs are 0, 2, 4...
const varga=(d,lon)=>{lon=N(lon)%360;const s=f(lon/30),x=lon-s*30,p=n=>Math.min(n-1,f(x*n/30+1e-10));switch(d){
 case 1:return s;case 2:return odd(s)===(x<15)?4:3;case 3:return(s+p(3)*4)%12;case 4:return(s+p(4)*3)%12;case 7:return(s+(odd(s)?0:6)+p(7))%12;case 9:return f(lon*12/40+1e-10)%12;
 case 10:return(s+(odd(s)?0:8)+p(10))%12;case 12:return(s+p(12))%12;case 16:return([0,4,8][mo(s)]+p(16))%12;case 20:return([0,8,4][mo(s)]+p(20))%12;case 24:return((odd(s)?4:3)+p(24))%12;case 27:return([0,3,6,9][el(s)]+p(27))%12;
 case 30:return odd(s)?(x<5?0:x<10?10:x<18?8:x<25?2:6):(x<5?1:x<12?5:x<20?11:x<25?9:7);case 40:return((odd(s)?0:6)+p(40))%12;case 45:return([0,4,8][mo(s)]+p(45))%12;case 60:return(s+p(60))%12}};
const D=[1,2,3,4,7,9,10,12,16,20,24,27,30,40,45,60];
// Benefic places counted from Sun, Moon, Mars, Mercury, Jupiter, Venus, Saturn, Lagna (Brihat Parashara Hora Shastra).
const Q=["Sun","Moon","Mars","Mercury","Jupiter","Venus","Saturn"],P=s=>s.split("|").map(x=>x.split(",").map(Number));
const AV={Sun:P("1,2,4,7,8,9,10,11|3,6,10,11|1,2,4,7,8,9,10,11|3,5,6,9,10,11,12|5,6,9,11|6,7,12|1,2,4,7,8,9,10,11|3,4,6,10,11,12"),Moon:P("3,6,7,8,10,11|1,3,6,7,10,11|2,3,5,6,9,10,11|1,3,4,5,7,8,10,11|1,4,7,8,10,11,12|3,4,5,7,9,10,11|3,5,6,11|3,6,10,11"),Mars:P("3,5,6,10,11|3,6,11|1,2,4,7,8,10,11|3,5,6,11|6,10,11,12|6,8,11,12|1,4,7,8,9,10,11|1,3,6,10,11"),Mercury:P("5,6,9,11,12|2,4,6,8,10,11|1,2,4,7,8,9,10,11|1,3,5,6,9,10,11,12|6,8,11,12|1,2,3,4,5,8,9,11|1,2,4,7,8,9,10,11|1,2,4,6,8,10,11"),Jupiter:P("1,2,3,4,7,8,9,10,11|2,5,7,9,11|1,2,4,7,8,10,11|1,2,4,5,6,9,10,11|1,2,3,4,7,8,10,11|2,5,6,9,10,11|3,5,6,12|1,2,4,5,6,7,9,10,11"),Venus:P("8,11,12|1,2,3,4,5,8,9,11,12|3,5,6,9,11,12|3,5,6,9,11|5,8,9,10,11|1,2,3,4,5,8,9,10,11|3,4,5,8,9,10,11|1,2,3,4,5,8,9,11"),Saturn:P("1,2,4,7,8,10,11|3,6,11|3,5,6,10,11,12|6,8,9,10,11,12|5,6,11,12|6,11,12|3,5,6,11|1,3,4,6,10,11")};
const ashtaka=by=>{const bav={},sav=Array(12).fill(0);for(const n of Q){const r=bav[n]=Array(12).fill(0);AV[n].forEach((pl,i)=>{const s=by[i<7?Q[i]:"Lagna"].sign;pl.forEach(h=>r[(s+h-1)%12]++)});r.forEach((v,i)=>sav[i]+=v)}return{bav,sav}};
// Sunrise and sunset: upper limb with refraction (altitude -0.833 degrees).
const sun=(A,ms,lat,lon)=>{const day=864e5,R=Math.PI/180,ev=(t0,dir)=>{let t=t0;for(let i=0;i<8;i++){const T=A.MakeTime(new Date(t)),v=A.RotateVector(A.Rotation_EQJ_ECT(T),A.GeoVector("Sun",T,true)),l=Math.atan2(v.y,v.x),e=K.nut(T.tt/36525).eps*R,ra=Math.atan2(Math.sin(l)*Math.cos(e),Math.cos(l))/R,de=Math.asin(Math.sin(l)*Math.sin(e)),c=(Math.sin(-.833*R)-Math.sin(lat*R)*Math.sin(de))/(Math.cos(lat*R)*Math.cos(de));if(Math.abs(c)>1)return null;const H=dir*Math.acos(c)/R,lst=A.SiderealTime(T)*15+lon;t+=K.diff(ra+H,lst)/360.9856*day}return t};
 const noon=f((ms+lon*240e3)/day)*day+day/2-lon*240e3;return{rise:ev(noon-day/4,-1),set:ev(noon+day/4,1)}};
return{varga,D,ashtaka,sun,Q}})();
