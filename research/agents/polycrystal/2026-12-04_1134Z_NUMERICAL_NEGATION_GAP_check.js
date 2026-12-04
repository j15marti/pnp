'use strict';
console.log(JSON.stringify((function check(){
 const C={rails:0,guards:0,graphs:0,treeMasks:0,energyVectors:0,randomDepth3:0,certificateChecks:0,activation:0};
 const assert=(v,m)=>{if(!v)throw Error(m)};
 const U=(a,b,c)=>a>b||a>c,D=(a,b,c)=>a<b||a<c;
 for(let l=1;l<=3;l++)for(let m=1;m<=3;m++)for(let h=1;h<=3;h++)for(let j=1;j<=3;j++){
 const ok=D(l,3,1)&&D(m,3,1)&&U(h,1,3)&&D(h,4,1)&&U(j,1,3)&&D(j,4,1)&&U(2,l,m)&&D(1,l,m)&&U(3,h,j)&&D(2,h,j)&&D(l,h,1)&&D(m,j,1);
 assert(ok===((l===1&&m===2&&h===2&&j===3)||(l===2&&m===1&&h===3&&j===2)),"rail"); C.rails++;
 }
 for(let p=4;p<=10;p++)for(let g=0;g<2;g++)for(let y=0;y<2;y++){
 let Q=p+1+g,best=Infinity;
 for(let b=1;b<=Q;b++)for(let r=1;r<=Q;r++)if(D(b,p,Q)&&U(2,1+y,r))best=Math.min(best,Number(!D(p,b,r)));
 assert(best===y*(1-g),"guard");C.guards++;
 }
 for(let a=0;a<2;a++)for(let m=0;m<8;m++){
 let b=[0,1,2].map(i=>(m>>i)&1),sum=b.reduce((x,y)=>x+y,0);
 const sat=b.every(x=>!x||a)&&(!a||(b[0]||b[1])&&(b[0]||b[2])&&(b[1]||b[2]))&&!b.every(Boolean);
 assert(Boolean(sat)===(sum===2*a),"activation");C.activation++;
 }
 function perm(q){let out=[];function rec(a){if(a.length===q){out.push(a);return}for(let v=0;v<q;v++)if(!a.includes(v))rec([...a,v])}rec([]);return out}
 function costs(q){let out=[];const ps=perm(q); for(let mask=0;mask<2**(q*q);mask++){
 let nu=0,def=0;for(const p of ps){let n=0;for(let i=0;i<q;i++)n+=(mask>>(i*q+p[i]))&1;nu=Math.max(nu,n)}
 for(let s=0;s<2**q;s++){let nn=0,sz=0;for(let i=0;i<q;i++)if((s>>i)&1){sz++;nn|=(mask>>(i*q))&((1<<q)-1)}
 let cnt=0;for(let j=0;j<q;j++)cnt+=(nn>>j)&1;def=Math.max(def,sz-cnt)}
 assert(def===q-nu,"Hall");C.graphs++;out.push(def)
 }return out}
 const c2=costs(2);costs(3);costs(4);
 function tree(d,offset=0){if(d===0)return {i:offset};const b=(1<<d)-1;return {ch:[tree(d-1,offset),tree(d-1,offset+b),{i:offset+2*b}]}}
 function witness(t,c){if(t.i!==undefined)return {v:c[t.i],leaves:[t.i]};let z=t.ch.map(s=>witness(s,c)).sort((a,b)=>a.v-b.v);return {v:z[0].v+z[1].v,leaves:[...z[0].leaves,...z[1].leaves]}}
 function sets(t){if(t.i!==undefined)return [[t.i]];let z=t.ch.map(sets),out=[];for(let i=0;i<3;i++)for(let j=i+1;j<3;j++)for(let x of z[i])for(let y of z[j])out.push([...x,...y]);return out}
 function bool(t,c){return t.i!==undefined?c[t.i]===0:t.ch.filter(s=>bool(s,c)).length>=2}
 function verify(t,ss,c){const w=witness(t,c),v=Math.min(...ss.map(s=>s.reduce((a,i)=>a+c[i],0)));assert(w.v===v,"energy DP");assert((v===0)===bool(t,c),"zero");assert(w.leaves.reduce((a,i)=>a+c[i],0)===v,"witness");assert(ss.some(s=>s.length===w.leaves.length&&s.every(i=>w.leaves.includes(i))),"witness legality");
 if(c.every(x=>x===0||x===2))assert(v===0||v>=2,"promise");C.certificateChecks++}
 const t1=tree(1),s1=sets(t1);for(const a of c2)for(const b of c2)for(const c of c2){verify(t1,s1,[a,b,c]);C.treeMasks++}
 const t2=tree(2),s2=sets(t2);for(let x=0;x<3**7;x++){let c=Array.from({length:7},(_,i)=>Math.floor(x/3**i)%3);verify(t2,s2,c);C.energyVectors++}
 const t3=tree(3),s3=sets(t3);let state=17;for(let j=0;j<200;j++){let c=Array.from({length:15},()=>{state=(Math.imul(1664525,state)+1013904223)>>>0;return state%5});verify(t3,s3,c);C.randomDepth3++}
 for(let d=0;d<=3;d++)assert(witness(tree(d),Array((1<<(d+1))-1).fill(1)).v===d+1,"minimum leaves");
 return C
})(),null,2));
