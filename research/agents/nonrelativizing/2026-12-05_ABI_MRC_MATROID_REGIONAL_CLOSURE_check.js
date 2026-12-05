function checker(){
let seed=20261205;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}; // use high bits for choices below
const rand=n=>Math.floor(rnd(2**32)/2**32*n);
const pop=x=>{let s=0;for(;x;x&=x-1)s++;return s};
const bits=x=>Array.from({length:24},(_,i)=>i).filter(i=>x&(1<<i));
const mat=B=>B.length>0&&B.every(x=>pop(x)===pop(B[0]))&&B.every(x=>B.every(y=>bits(x&~y).every(i=>bits(y&~x).some(j=>B.includes(x^(1<<i)^(1<<j))))));
const dm=B=>B.length>0&&B.every(x=>B.every(y=>bits(x^y).every(i=>bits(x^y).some(j=>B.includes(x^(1<<i)^(i===j?0:1<<j))))));
let modular=0, admitted=0, networks=0, nonempty=0, rankchecks=0, hidden=0;
for(let q=1;q<=4;q++)for(let r=0;r<3;r++){
 const C=Array.from({length:1<<q},(_,i)=>i).filter(x=>pop(x)%3===r);
 for(let m=1;m<(1<<C.length);m++){const B=C.filter((_,j)=>m&(1<<j));if(mat(B)!==dm(B))throw Error("modular equivalence");modular++;admitted+=+mat(B);}
}
for(let trial=0;trial<800;trial++){
 const q=3+rand(3), sizes=Array.from({length:q},()=>1+rand(3)), P=sizes.reduce((a,b)=>a+b,0); if(P>14)continue;
 let offset=0;const atoms=sizes.map(s=>{const parts=Array.from({length:s},()=>rand(2));const cap=[0,1].map(j=>rand(parts.filter(t=>t===j).length+1));const B=Array.from({length:1<<s},(_,i)=>i).filter(x=>cap.every((r,j)=>bits(x).filter(i=>parts[i]===j).length===r));const A={s,offset,B,r:pop(B[0])};offset+=s;return A;});
 const R=atoms.reduce((a,b)=>a+b.r,0), all=Array.from({length:P},(_,i)=>i);
 for(let i=P-1;i>0;i--){const j=rand(i+1);[all[i],all[j]]=[all[j],all[i]];}
 const m=rand(Math.floor(P/2)+1), pairs=Array.from({length:m},(_,i)=>[all[2*i],all[2*i+1]]), ext=all.slice(2*m);
 const valid=x=>atoms.every(a=>a.B.includes((x>>a.offset)&((1<<a.s)-1)));
 const ind=x=>atoms.every(a=>a.B.some(b=>(((x>>a.offset)&((1<<a.s)-1))&~b)===0));
 const boundary=new Set();
 for(let x=0;x<(1<<P);x++)if(valid(x)&&pairs.every(([i,j])=>!!(x&(1<<i))!==!!(x&(1<<j))))boundary.add(ext.reduce((z,e,i)=>z|(((x>>e)&1)<<i),0));
 const groups=[...pairs,...ext.map(e=>[e])];
 // independent representative rank, independently computed using all independent port subsets
 const reps=new Set();
 for(let x=0;x<(1<<P);x++)if(ind(x)&&pairs.every(([i,j])=>!((x&(1<<i))&&(x&(1<<j)))))reps.add(groups.reduce((z,g,i)=>z|(g.some(e=>x&(1<<e))?1<<i:0),0));
 const I=(1<<m)-1; const rank=x=>{let best=0;for(const a of reps)best=Math.max(best,pop(a&x));return best;};
 const feasible=rank(I)===m&&rank((1<<groups.length)-1)===R;
 if(feasible!==!!boundary.size)throw Error("feasibility");
 if(feasible){nonempty++;if(!mat([...boundary]))throw Error("closure");for(let X=0;X<(1<<ext.length);X++){const want=Math.max(...[...boundary].map(b=>pop(b&X)));if(rank(I|(X<<m))-m!==want)throw Error("rank formula");rankchecks++;}}
 networks++;
}
for(let n=4;n<=8;n++)for(let k=2;k<=n-2;k++){
 const U=Array.from({length:1<<n},(_,i)=>i).filter(x=>pop(x)===k);
 for(let i=0;i<U.length;i++)for(let j=i+1;j<U.length;j++)if(pop(U[i]^U[j])===2){const S=U[i]&U[j],a=U[i]&~S,b=U[j]&~S,s=S&-S,free=((1<<n)-1)&~(S|a|b),c=free&-free,x=S|c,y=(S^s)|a|b;const B=new Set(U.filter(z=>z!==U[i]&&z!==U[j]));if(!B.has(x)||!B.has(y)||bits(y&~x).some(t=>B.has((x^c)|(1<<t))))throw Error("hidden adjacent");hidden++;}
}
return {modular,admitted,networks,nonempty,rankchecks,hidden};
}
console.log(JSON.stringify(checker(), null, 2));
