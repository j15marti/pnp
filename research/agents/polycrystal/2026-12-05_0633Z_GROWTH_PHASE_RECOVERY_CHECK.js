// Run with node; no external dependencies.
function check(){
 const A=(x)=>{if(!x)throw Error("check failed")};
 let n=0,tuples=0,queries=0,hostile=0,seed=20261205;
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed};
 const maj=(x,B,m)=>Number(B.reduce((s,j,i)=>s+(((x>>j)^(m>>i))&1),0)*2>B.length);
 const canonical=(B,m)=>{let p=B.map((v,i)=>[v,(m>>i)&1]).sort((a,b)=>a[0]-b[0]);return [p.map(z=>z[0]),p.reduce((s,z,i)=>s+((z[1]^p[0][1])<<i),0)]};
 const sort=(a)=>a.sort((x,y)=>x[0][0]-y[0][0]);
 function recover(f,w){
   let R=Array.from({length:w},(_,i)=>i),C=f(0),out=[],count=1,seen=new Set([0]);
   function ask(x){count++;seen.add(x);return f(x)}
   while(R.length){
     let y=0,b=ask(0),i=-1;
     for(let j of R){let z=y^(1<<j),v=ask(z);if(v!==b){i=j;break}y=z;b=v}
     A(i>=0);let B=[i],m=0;
     for(let j of R)if(j!==i){let a=ask(y^(1<<j)),d=ask(y^(1<<i)^(1<<j));if(a===d){let pol=((y>>i)^(y>>j)^Number(a===b))&1;m|=pol<<B.length;B.push(j)}}
     out.push(canonical(B,m));R=R.filter(j=>!B.includes(j));
   }
   return {C,out:sort(out),count,seen}
 }
 for(let w of [3,5,7,9]){
   for(let t=0;t<80;t++){
     let sizes=w===9?[3,3,3]:w===7?[3,3,1]:[w];
     let p=Array.from({length:w},(_,i)=>i);
     for(let i=w-1;i>0;i--){let j=rand()%(i+1);[p[i],p[j]]=[p[j],p[i]]}
     let at=0,B=sizes.map(s=>{let a=p.slice(at,at+s);at+=s;return a}),M=sizes.map(s=>rand()&((1<<s)-1)),c=rand()&1;
     const f=x=>B.reduce((v,b,i)=>v^maj(x,b,M[i]),c);
     const r=recover(f,w);A(JSON.stringify(r.out)===JSON.stringify(sort(B.map((b,i)=>canonical(b,M[i])))));queries+=r.count;n++;
     const model=x=>r.out.reduce((v,[b,m])=>v^maj(x,b,m)^maj(0,b,m),r.C);
     for(let x=0;x<(1<<w);x++){A(f(x)===model(x));tuples++}
     let spike=Array.from({length:1<<w},(_,i)=>i).find(i=>!r.seen.has(i));
     if(spike!==undefined){let s=recover(x=>f(x)^Number(x===spike),w);A(s.count===r.count&&JSON.stringify(s.out)===JSON.stringify(r.out)&&s.C===r.C);hostile++}
   }
 }
 let tables=0;
 for(let t=0;t<256;t++){
   let f=x=>(t>>x)&1,p=[1,2,4];
   while(true){
     let x=Array.from({length:8},(_,i)=>i).find(x=>f(x)!==p.reduce((s,b)=>s^f(x&b)^f(0),f(0)));
     if(x===undefined)break;
     let j=0,pre=0;
     for(;j<p.length;j++){let u=x&p[j];if((f(pre^u)^f(pre))!==(f(u)^f(0)))break;pre^=u}
     A(j<p.length);let i=0,z=0,u=x&p[j];
     for(;i<j;i++){let zz=z^(x&p[i]);if(f(z)^f(z^u)^f(zz)^f(zz^u))break;z=zz}
     A(i<j);p[i]|=p[j];p.splice(j,1)
   }
   // independent pair derivatives, then connected components.
   let q=[1,2,4];for(let i=0;i<3;i++)for(let j=i+1;j<3;j++){
     if(Array.from({length:8},(_,x)=>f(x)^f(x^(1<<i))^f(x^(1<<j))^f(x^(1<<i)^(1<<j))).some(Boolean)){
       let a=q.findIndex(b=>b&(1<<i)),b=q.findIndex(b=>b&(1<<j));if(a!==b){q[a]|=q[b];q.splice(b,1)}
     }
   }
   A(JSON.stringify(p.sort((a,b)=>a-b))===JSON.stringify(q.sort((a,b)=>a-b)));tables++;
 }
 return {functions:n,tuples,queries,hostile,tables}
}
console.log(check());
