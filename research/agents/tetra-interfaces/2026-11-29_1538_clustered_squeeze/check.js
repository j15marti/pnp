function check(){
 const pop=x=>{let n=0;while(x){x&=x-1;n++}return n};
 function graph(k){let E=[];for(let i=0;i<k;i++)for(let j=0;j<k;j++){let u=i*k+j;E.push([u,i*k+(j+1)%k],[u,((i+1)%k)*k+j])}return E}
 const E=graph(3),n=9; let cuts=0,balanced=0,material=0,assignments=0;
 for(let S=1;S<(1<<n)-1;S++){
  let cs=[],rel=[],internal=Array.from({length:n},()=>[]),local=Array.from({length:n},()=>[]),active=i=>S>>i&1;
  E.forEach(([a,b],i)=>{if(active(a)||active(b)){let j=rel.length;rel.push(i);if(active(a))local[a].push(j);if(active(b))local[b].push(j);if(active(a)&&active(b)){internal[a].push(b);internal[b].push(a)}else cs.push(j)}});
  let seen=new Set(),c=0;
  for(let v=0;v<n;v++)if(active(v)&&!seen.has(v)){c++;let q=[v];seen.add(v);for(let i=0;i<q.length;i++)for(let w of internal[q[i]])if(!seen.has(w)){seen.add(w);q.push(w)}}
  if(cs.length<4*c)throw Error("edge connectivity");cuts++;
  if(pop(S)>=3&&pop(S)<=6){if(cs.length<2)throw Error("balance");balanced++}
  if(pop(S)>3)continue;
  for(let label of [0,1]){
   let R=new Set();
   for(let w=0;w<1<<rel.length;w++){assignments++;let ok=true;for(let v=0;v<n;v++)if(active(v)&&local[v].reduce((p,j)=>p^(w>>j&1),0)!==(v===0?label:0)){ok=false;break}if(ok)R.add(cs.reduce((p,j,i)=>p|((w>>j&1)<<i),0))}
   if(R.size!==2**(cs.length-c))throw Error("projection count");material++;
  }
 }
 return {cuts,balanced,material,assignments}
}
console.log(JSON.stringify(check()));
