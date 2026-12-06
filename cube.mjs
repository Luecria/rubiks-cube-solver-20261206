// Original cubie model. Position arrays name the cubie occupying each position.
export const names = ['U','U2',"U'",'R','R2',"R'",'F','F2',"F'",'D','D2',"D'",'L','L2',"L'",'B','B2',"B'"];
export function solved() { return {cp:Uint8Array.from([0,1,2,3,4,5,6,7]),co:new Uint8Array(8),ep:Uint8Array.from([0,1,2,3,4,5,6,7,8,9,10,11]),eo:new Uint8Array(12)}; }
const quarters = [
[[3,0,1,2,4,5,6,7],[0,0,0,0,0,0,0,0],[3,0,1,2,4,5,6,7,8,9,10,11],[0,0,0,0,0,0,0,0,0,0,0,0]],
[[4,1,2,0,7,5,6,3],[2,0,0,1,1,0,0,2],[8,1,2,3,11,5,6,7,4,9,10,0],[0,0,0,0,0,0,0,0,0,0,0,0]],
[[1,5,2,3,0,4,6,7],[1,2,0,0,2,1,0,0],[0,9,2,3,4,8,6,7,1,5,10,11],[0,1,0,0,0,1,0,0,1,1,0,0]],
[[0,1,2,3,5,6,7,4],[0,0,0,0,0,0,0,0],[0,1,2,3,5,6,7,4,8,9,10,11],[0,0,0,0,0,0,0,0,0,0,0,0]],
[[0,2,6,3,4,1,5,7],[0,1,2,0,0,2,1,0],[0,1,10,3,4,5,9,7,8,2,6,11],[0,0,0,0,0,0,0,0,0,0,0,0]],
[[0,1,3,7,4,5,2,6],[0,0,1,2,0,0,2,1],[0,1,2,11,4,5,6,10,8,9,3,7],[0,0,0,1,0,0,0,1,0,0,1,1]]
];
export function applyMove(c,m,out=solved()) {
 const t=typeof m==='number'?moves[m]:m;
 for(let i=0;i<8;i++){const j=t.cp[i];out.cp[i]=c.cp[j];out.co[i]=(c.co[j]+t.co[i])%3;}
 for(let i=0;i<12;i++){const j=t.ep[i];out.ep[i]=c.ep[j];out.eo[i]=c.eo[j]^t.eo[i];}
 return out;
}
export const moves=[];
for(const q of quarters){const t={cp:q[0],co:q[1],ep:q[2],eo:q[3]};let c=solved();for(let k=0;k<3;k++){c=applyMove(c,t);moves.push(c);}}
const cf=[[8,9,20],[6,18,38],[0,36,47],[2,45,11],[29,26,15],[27,44,24],[33,53,42],[35,17,51]];
// Geometry-derived corrections: DF/DB use D28/D34; BL/BR use B50/B48.
const ef=[[5,10],[7,19],[3,37],[1,46],[32,16],[28,25],[30,43],[34,52],[23,12],[21,41],[50,39],[48,14]];
const cc=['URF','UFL','ULB','UBR','DFR','DLF','DBL','DRB'];
const ec=['UR','UF','UL','UB','DR','DF','DL','DB','FR','FL','BL','BR'];
export function parse(s){
 s=s.trim();if(s.length!==54||/[^URFDLB]/.test(s))throw Error('Invalid facelet string');
 const c=solved();
 for(let p=0;p<8;p++){const a=cf[p].map(i=>s[i]);const o=a.findIndex(x=>x==='U'||x==='D');if(o<0)throw Error('Invalid corner');const j=cc.findIndex(x=>x[0]===a[o]&&x[1]===a[(o+1)%3]&&x[2]===a[(o+2)%3]);if(j<0)throw Error('Invalid corner');c.cp[p]=j;c.co[p]=o;}
 for(let p=0;p<12;p++){const a=s[ef[p][0]],b=s[ef[p][1]];let j=ec.findIndex(x=>x[0]===a&&x[1]===b);let o=0;if(j<0){j=ec.findIndex(x=>x[0]===b&&x[1]===a);o=1;}if(j<0)throw Error('Invalid edge');c.ep[p]=j;c.eo[p]=o;}
 if(new Set(c.cp).size!==8||new Set(c.ep).size!==12||c.co.reduce((a,b)=>a+b,0)%3||c.eo.reduce((a,b)=>a+b,0)%2)throw Error('Invalid cubies');
 const parity=a=>{let n=0;for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++)n^=+(a[i]>a[j]);return n;};if(parity(c.cp)!==parity(c.ep))throw Error('Invalid parity');return c;
}
