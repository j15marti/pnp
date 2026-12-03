// Run with Node.js: node 2026-12-03_1549Z_SCA_LINEAR_CLOCK_check.js
function checker(){
const I=[0,1,2,3,4,5,6,7], g=[0,1,2,3,5,4,7,6];
const mul=(a,b)=>b.map(x=>a[x]), inv=a=>I.map(x=>a.indexOf(x)), key=a=>a.join(""), eq=(a,b)=>key(a)===key(b);
const G=[];
for(let a=1;a<8;a++)for(let b=1;b<8;b++)for(let c=1;c<8;c++){
 const p=I.map(x=>(x&1?a:0)^(x&2?b:0)^(x&4?c:0));
 if(new Set(p).size===8)G.push(p);
}
const cls=[...new Map(G.map(h=>{let a=mul(mul(h,g),inv(h));return [key(a),a]})).values()];
const pairs=new Map();
for(const t of cls){let found=false;for(const a of cls){for(const b of cls){if(eq(mul(mul(mul(a,b),inv(a)),inv(b)),t)){pairs.set(key(t),[a,b]);found=true;break;}}if(found)break;}if(!found)throw Error("commutator");}
if(G.length!==168||cls.length!==21)throw Error("group size");
let games=0,letters=0,resetChecks=0;
function indexed(q,table,depth,prefix,t,j){
 if(depth===q.length)return (table>>>prefix)&1?t:I;
 let L=16**(q.length-depth-1),block=Math.floor(j/L),offset=j%L;
 let [a,b]=pairs.get(key(t));
 // [constant, target] or [child bit, target, inverted]
 const seq=q[depth]==="A"?[[0,a,0],[1,b,0],[0,a,1],[1,b,1]]:
 [[2,t],[2,b],[1,b,1],[2,a],[0,a,1],[1,b,0],[2,inv(b)],[0,a,0],[2,inv(a)]];
 if(block>=seq.length)return I;
 let [child,target,reverse]=seq[block];
 if(child===2)return offset===0?target:I;
 let z=indexed(q,table,depth+1,prefix*2+child,target,reverse?L-1-offset:offset);
 return reverse?inv(z):z;
}
function val(q,table,depth=0,prefix=0){
 if(depth===q.length)return (table>>>prefix)&1;
 const a=val(q,table,depth+1,prefix*2),b=val(q,table,depth+1,prefix*2+1);
 return q[depth]==="A"?a&b:a|b;
}
for(let m=0;m<=3;m++){
 const limit=2**(2**m);
 for(let tab=0;tab<limit;tab++){
 if(m===3 && tab%4!==0 && tab!==255)continue;
 for(let p=0;p<2**m;p++){
 const q=Array.from({length:m},(_,i)=>(p>>i&1)?"A":"O");
 let acc=I;
 for(let j=0;j<16**m;j++){
 const z=indexed(q,tab,0,0,g,j);
 if(!eq(z,I)&&!pairs.has(key(z)))throw Error("alphabet");
 acc=mul(acc,z);letters++;
 }
 if(!eq(acc,val(q,tab)?g:I))throw Error("product");
 if(acc[4]!== (val(q,tab)?5:4))throw Error("payload");
 games++;
 }
 }
}
for(let m=0;m<=7;m++)for(let word=0;word<4**m;word++)for(let x=0;x<2;x++){
 // map codes: 0=id,1=flip,2=reset0,3=reset1
 let s=x,last=-1,base=x;
 for(let i=0;i<m;i++){let a=(word>>(2*i))&3;s=a<2?s^a:a-2;if(a>=2){last=i;base=a-2;}}
 for(let i=last+1;i<m;i++)base^=((word>>(2*i))&3)===1?1:0;
 if(s!==base)throw Error("reset formula");resetChecks++;
}
return {group:G.length,conjugacyClass:cls.length,commutatorTargets:pairs.size,games,letters,resetChecks,discrepancies:0};
}
console.log(JSON.stringify(checker()));
