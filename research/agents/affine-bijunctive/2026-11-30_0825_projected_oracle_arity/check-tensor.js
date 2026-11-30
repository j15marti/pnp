function experiment(){
 const A=(b,m)=>{if(!b)throw Error(m)};
 function make(L,r,d,mask,on){
 let n=L+d,F=[],ops=[],f=()=>++n,read=(l,x)=>x[Math.abs(l)]===+(l>0);
 function pin(word){let ids=[f(),f(),f()];for(let v=0;v<8;v++)if(v!==word)F.push(ids.map((i,j)=>(v>>j)&1?-i:i));ops.push(x=>ids.forEach((i,j)=>x[i]=(word>>j)&1));return ids}
 function gate(a,b,and){let w=pin(0)[0],c=f();if(and)F.push([a,-c,w],[b,-c,w],[-a,-b,c]);else F.push([-a,c,w],[-b,c,w],[a,b,-c]);ops.push(x=>x[c]=+(and?read(a,x)&&read(b,x):read(a,x)||read(b,x)));return c}
 function eq(a,neg){let w=pin(0)[0],b=f();if(neg)F.push([a,b,w],[-a,-b,w]);else F.push([-a,b,w],[a,-b,w]);ops.push(x=>x[b]=x[a]^+neg);return b}
 let s=Array.from({length:r+1},(_,j)=>pin(j===0?1:0)[0]);
 for(let i=1;i<=L;i++){let z=[];for(let j=0;j<=r;j++){let a=gate(s[j],-i,true);z.push(j?gate(a,gate(s[j-1],i,true),false):a)}s=z}
 let [q,w]=pin(0);F.push([s[r],q,w]);
 let z=eq(1,mask&1);for(let i=2;i<=L+d;i++)z=gate(z,eq(i,(mask>>(i-1))&1),false);
 let [p,b]=pin(1);F.push([-z,p,on?-b:b],[z,-p,on?b:-b]);
 function word(v){let x=Array(n+1).fill(0);for(let i=1;i<=L+d;i++)x[i]=(v>>(i-1))&1;for(let op of ops)op(x);return x}
 const E=x=>F.reduce((a,c)=>a+ +!c.some(l=>read(l,x)),0);
 let counts=Array.from({length:n+1},()=>[0,0]),first=Array(n+1).fill(-1),seen=new Set();
 F.forEach((c,i)=>{A(new Set(c.map(Math.abs)).size===3,"proper");let key=c.slice().sort((a,b)=>a-b).join(",");A(!seen.has(key),"unique");seen.add(key);for(let l of c){let u=Math.abs(l);counts[u][+(l>0)]++;if(first[u]<0)first[u]=i}});
 let rd=Array(F.length).fill(0),B=3*F.length,qs=[];
 for(let i=1;i<=n;i++){let [a,b]=counts[i],df=Math.abs(a-b);A(a+b>0,"used");rd[first[i]]+=df;B+=df;qs.push(8*Math.max(a,b))}
 for(let v of rd){let p=15+v;if(p%2){p+=3;B++}qs.push(2*p)}
 let tn=0;for(let q of qs){let h=Math.ceil(Math.log2(q)),M=2**h;tn+=q+(2*h-1)*M/2+4*(1.5*q+(2*h-1)*M)}
 let tm=4*tn/3,digits=0;for(let i=1;i<=tn;i++)digits+=String(i).length;
 let N=8*(`p cnf ${tn} ${tm}\n`.length+4*digits+2*tn+5*tm);
 return {n,F,word,E,counts,tn,tm,N,B,qs,first};
 }
 let rows=[],checks=0,guardChecks=0,variants=0;
 for(let [L,r,d] of [[2,0,1],[2,1,1],[3,1,2],[4,2,2],[5,2,3]]){
 let pop=x=>x.toString(2).replaceAll("0","").length,valid=Array.from({length:2**(L+d)},(_,i)=>i).filter(x=>pop(x%(2**L))===r);
 let base=make(L,r,d,0,false),md=JSON.stringify([base.counts,base.tn,base.N,base.B]),count=0;
 for(let v=0;v<2**(L+d);v++){A((base.E(base.word(v))===0)===valid.includes(v),"base");checks++;count+=+(base.E(base.word(v))===0)}
 for(let a of valid){let G=make(L,r,d,a,true);A(JSON.stringify([G.counts,G.tn,G.N,G.B])===md,"metadata");variants++;
  for(let v=0;v<2**(L+d);v++){A((G.E(G.word(v))===0)===(valid.includes(v)&&v!==a),"star");checks++}
  let g=a%(2**L),b=valid.filter(v=>(v&g)===g).length,h=valid.filter(v=>(v&g)===g&&v!==a).length;A(b===2**d&&h===b-1,"guard deletion");guardChecks++;
 }
 rows.push({L,r,d,sourceVars:base.n,sourceClauses:base.F.length,targetVarsAnalytic:base.tn,targetClausesAnalytic:base.tm,NAnalytic:base.N,B:base.B,base:count,deletion:count-1,maxOccurrence:Math.max(...base.counts.map(x=>x[0]+x[1]))})
 }
 return {rows,checks,guardChecks,variants};
}
console.log(JSON.stringify(experiment(),null,2));
