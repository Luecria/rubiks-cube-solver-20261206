import {readFileSync,mkdirSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {solve,initialize} from './twophase.mjs';
import {parse,applyMove,names} from './cube.mjs';

const input=process.env.MAKEFUN_INPUT_DIR??'/input';
const output=process.env.MAKEFUN_OUTPUT_DIR??'/output';
initialize();
for(let n=1;n<=10;n++){
 const id='i'+String(n).padStart(3,'0');
 const facelets=readFileSync(join(input,id,'cube.txt'),'utf8').trim();
 let best=solve(facelets,{maxLength:22,first:true});
 if(best===null)throw Error('No initial solution for '+id);
 const length=s=>s.length?s.split(' ').length:0;
 for(let pass=0;pass<3&&length(best)>0;pass++){
  const candidate=solve(facelets,{maxLength:length(best)-1,nodes:12000000});
  if(candidate===null)break;best=candidate;
 }
 let check=parse(facelets);
 for(const name of best.split(' ').filter(Boolean))check=applyMove(check,names.indexOf(name));
 if(check.cp.some((v,i)=>v!==i)||check.ep.some((v,i)=>v!==i)||check.co.some(Boolean)||check.eo.some(Boolean))throw Error('Solution verification failed for '+id);
 mkdirSync(join(output,id),{recursive:true});writeFileSync(join(output,id,'solution.txt'),best+'\n');
 console.log(id+' '+length(best));
}
