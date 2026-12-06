import {solved,parse,moves,applyMove,names} from './cube.mjs';

// Coordinates and transition tables are generated locally, once per process.
const P2 = [0,1,2,9,10,11,4,13,7,16];
const factorial=[1,1,2,6,24,120,720,5040,40320];
function rank(a,n,offset=0){let r=0;for(let i=0;i<n-1;i++){let v=0;for(let j=i+1;j<n;j++)if(a[offset+j]<a[offset+i])v++;r=(r+v)*(n-1-i);}return r;}
function unrank(r,n,a,offset=0){let used=0;for(let i=0;i<n;i++){let k=Math.floor(r/factorial[n-1-i]);r%=factorial[n-1-i];let v=0;for(;v<n;v++)if(!(used&(1<<v))){if(k===0)break;k--;}a[offset+i]=v+offset;used|=1<<v;}}
function twist(c){let r=0;for(let i=0;i<7;i++)r=r*3+c.co[i];return r;}
function flip(c){let r=0;for(let i=0;i<11;i++)r=r*2+c.eo[i];return r;}
const masks=[], maskIndex=new Int16Array(4096).fill(-1);
for(let m=0;m<4096;m++){let b=m,n=0;while(b){b&=b-1;n++;}if(n===4){maskIndex[m]=masks.length;masks.push(m);}}
const sliceGoal=maskIndex[0xf00];
function slice(c){let m=0;for(let i=0;i<12;i++)if(c.ep[i]>=8)m|=1<<i;return maskIndex[m];}
const tm=new Uint16Array(2187*18),fm=new Uint16Array(2048*18),sm=new Uint16Array(495*18);
const cm=new Uint16Array(40320*10),em=new Uint16Array(40320*10),mm=new Uint8Array(24*10);
let initialized=false,ts,fs,cs,es;
function pruning(a,b,na,nb,nmoves,goal){
 const d=new Uint8Array(na*nb).fill(255),q=new Uint32Array(na*nb);let head=0,tail=1;q[0]=goal;d[goal]=0;
 while(head<tail){const v=q[head++],x=Math.floor(v/nb)*nmoves,y=(v%nb)*nmoves,nd=d[v]+1;
  for(let m=0;m<nmoves;m++){const w=a[x+m]*nb+b[y+m];if(d[w]===255){d[w]=nd;q[tail++]=w;}}
 }
 if(tail!==d.length)throw Error('Disconnected pruning coordinates '+na+' '+nb+' '+tail);return d;
}
export function initialize(){
 if(initialized)return;
 const c=solved(),o=solved();
 for(let r=0;r<2187;r++){let v=r,sum=0;for(let i=6;i>=0;i--){c.co[i]=v%3;sum+=c.co[i];v=Math.floor(v/3);}c.co[7]=(3-sum%3)%3;for(let m=0;m<18;m++){applyMove(c,m,o);tm[r*18+m]=twist(o);}}
 c.co.fill(0);
 for(let r=0;r<2048;r++){let v=r,sum=0;for(let i=10;i>=0;i--){c.eo[i]=v&1;sum^=c.eo[i];v>>=1;}c.eo[11]=sum;for(let m=0;m<18;m++){applyMove(c,m,o);fm[r*18+m]=flip(o);}}
 c.eo.fill(0);
 for(let r=0;r<495;r++)for(let m=0;m<18;m++){let mask=0;for(let i=0;i<12;i++)if(masks[r]&(1<<moves[m].ep[i]))mask|=1<<i;sm[r*18+m]=maskIndex[mask];}
 for(let r=0;r<40320;r++){
  unrank(r,8,c.cp);unrank(r,8,c.ep);
  for(let m=0;m<10;m++){const t=moves[P2[m]];for(let i=0;i<8;i++){o.cp[i]=c.cp[t.cp[i]];o.ep[i]=c.ep[t.ep[i]];}cm[r*10+m]=rank(o.cp,8);em[r*10+m]=rank(o.ep,8);}
 }
 for(let r=0;r<24;r++){unrank(r,4,c.ep,8);for(let m=0;m<10;m++){const t=moves[P2[m]];for(let i=8;i<12;i++)o.ep[i]=c.ep[t.ep[i]];mm[r*10+m]=rank(o.ep,4,8);}}
 ts=pruning(tm,sm,2187,495,18,sliceGoal);fs=pruning(fm,sm,2048,495,18,sliceGoal);
 cs=pruning(cm,mm,40320,24,10,0);es=pruning(em,mm,40320,24,10,0);
 initialized=true;
}
// Opposite faces commute. Keep their order fixed, and merge adjacent same-face turns.
function skip(face,last){return face===last||(last>=0&&face%3===last%3&&face<last);}
export function solve(facelets,{maxLength=22,first=true,nodes=Infinity}={}){
 initialize();const initial=parse(facelets),path=new Int8Array(64),scratchA=solved(),scratchB=solved();
 let count=0,exhausted=false,answer=null,phase1Length=0;
 function p2(cp,ep,mp,left,last,level){
  if(++count>nodes){exhausted=true;return false;}
  if(cs[cp*24+mp]>left||es[ep*24+mp]>left)return false;
  if(cp===0&&ep===0&&mp===0){answer=Array.from(path.subarray(0,level),m=>names[m]).join(' ');return true;}
  if(left===0)return false;
  const ci=cp*10,ei=ep*10,mi=mp*10;
  for(let k=0;k<10;k++){const m=P2[k],face=(m/3)|0;if(skip(face,last))continue;
   const nc=cm[ci+k],ne=em[ei+k],nm=mm[mi+k];
   path[level]=m;if(p2(nc,ne,nm,left-1,face,level+1))return true;if(exhausted)return false;
  }return false;
 }
 function finish(last){
  let c=initial,out=scratchA;
  for(let i=0;i<phase1Length;i++){applyMove(c,path[i],out);c=out;out=out===scratchA?scratchB:scratchA;}
  const cp=rank(c.cp,8),ep=rank(c.ep,8),mp=rank(c.ep,4,8);
  const h=Math.max(cs[cp*24+mp],es[ep*24+mp]);
  for(let d=h;d<=Math.min(18,maxLength-phase1Length);d++){if(p2(cp,ep,mp,d,last,phase1Length))return true;if(exhausted)return false;}
  return false;
 }
 function p1(t,f,s,left,last,level){
  if(++count>nodes){exhausted=true;return false;}
  if(ts[t*495+s]>left||fs[f*495+s]>left)return false;
  if(left===0){if(t===0&&f===0&&s===sliceGoal)return finish(last);return false;}
  const ti=t*18,fi=f*18,si=s*18;
  for(let m=0;m<18;m++){const face=(m/3)|0;if(skip(face,last))continue;
   const nt=tm[ti+m],nf=fm[fi+m],ns=sm[si+m];
   path[level]=m;if(p1(nt,nf,ns,left-1,face,level+1))return true;if(exhausted)return false;
  }return false;
 }
 const t=twist(initial),f=flip(initial),s=slice(initial),h=Math.max(ts[t*495+s],fs[f*495+s]);
 for(let d=h;d<=maxLength;d++){phase1Length=d;if(p1(t,f,s,d,-1,0))return answer;if(exhausted)break;}
 return null;
}
