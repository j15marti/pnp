function exercise(run,solve){
 let seed=91371;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);const shuffle=a=>{for(let i=a.length-1;i>0;i--){let j=Math.floor(rand()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
 const parse=s=>{let lines=s.trim().split("\n");let [n,m]=lines.shift().split(" ").slice(2).map(Number);return {n,m,F:lines.map(l=>l.trim().split(/\s+/).map(Number).slice(0,-1))}};
 const encode=(n,F)=>`p cnf ${n} ${F.length}\n`+F.map(c=>c.join(" ")+" 0\n").join("");
 function hist(F,all){let h=[0,0,0,0];for(let c of F){let t=c.filter(l=>(l>0)===all).length;h[t]++}return h}
 let data=[];run(o=>data.push(o));let rows=[];
 for(let d of data){let {n,m,F}=parse(d.target),h0=hist(F,false),h1=hist(F,true);if(h0.reduce((a,b,i)=>a+i*b,0)!==2*n||h1.reduce((a,b,i)=>a+i*b,0)!==2*n)throw Error("conservation");let p=[0,...shuffle(Array.from({length:n},(_,i)=>i+1))],flip=Array.from({length:n+1},()=>rand()<.5?-1:1);
 let G=shuffle(F.map(c=>shuffle(c.map(l=>Math.sign(l)*flip[Math.abs(l)]*p[Math.abs(l)]))));
 let z=solve(encode(n,G)),src=solve(d.source), {order,witness,...metrics}=z;
 if(z.witness){let original=p.slice(1).map((v,i)=>Number(z.witness[v-1])^(flip[i+1]<0));let E=F.reduce((a,c)=>a+ +!c.some(l=>Boolean(original[Math.abs(l)-1])===(l>0)),0);if(E!==z.energy)throw Error("inverse witness")}
 rows.push({id:d.id,n,m,h0,h1,sourceDecision:src.decision,sourceEnergy:src.energy,scrambled:metrics});
 }
 let tested=0;for(let k=0;k<200;k++){let n=3+Math.floor(rand()*6),m=1+Math.floor(rand()*24),F=Array.from({length:m},()=>shuffle(Array.from({length:n},(_,i)=>i+1)).slice(0,3).map(v=>rand()<.5?v:-v));let min=m;for(let x=0;x<2**n;x++){let E=F.reduce((a,c)=>a+ +!c.some(l=>Boolean(x&(1<<(Math.abs(l)-1)))===(l>0)),0);min=Math.min(min,E)}let z=solve(encode(n,F));if(z.energy!==min)throw Error("differential");tested++}
 return {rows,tested};
}
module.exports=exercise;
