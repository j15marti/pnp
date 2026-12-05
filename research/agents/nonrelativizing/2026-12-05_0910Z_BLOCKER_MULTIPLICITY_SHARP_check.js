// BMF sharp chain and Tseitin matching checks. Node.js.
const checkSharp = function checkSharp(){
 function check(x,msg){if(!x)throw Error(msg)}
 function assignments(n){return Array.from({length:2**n},(_,i)=>i)}
 function support(t,n){return Array.from({length:n},(_,j)=>j).filter(j=>t.some((v,i)=>v!==t[i^(1<<j)]))}
 function conflict(F,H,a){let vals=new Map(H.map((j,k)=>[j,(a>>k)&1])),units=new Set();for(let c of F){let residual=[],sat=false;for(let l of c){let j=Math.abs(l)-1;if(vals.has(j)){if(vals.get(j)===(l>0?1:0)){sat=true;break}}else residual.push(l)}if(sat)continue;if(!residual.length)return true;if(residual.length===1){if(units.has(-residual[0]))return true;units.add(residual[0])}}return false}
 function clauseTrue(c,x){return c.some(l=>((x>>(Math.abs(l)-1))&1)===(l>0?1:0))}
 let chainSets=0,chainRestrictions=0,chainAssignments=0,graphSets=0,graphRestrictions=0,graphs=0;
 for(let n=1;n<=9;n++){let F=[[1],...Array.from({length:n-1},(_,j)=>[-(j+1),j+2]),[-n]];
 for(let mask of assignments(n)){let H=Array.from({length:n},(_,j)=>j).filter(j=>mask>>j&1),expected=Array.from({length:n-1},(_,j)=>j).every(j=>H.includes(j)||H.includes(j+1));let actual=true;for(let a of assignments(H.length)){actual=conflict(F,H,a)&&actual;chainRestrictions++}check(expected===actual,"chain backdoor");chainSets++}
 let selected=[0,...Array.from({length:Math.floor(n/2)},(_,i)=>2*i+2),n+1];let guards=[];for(let t=0;t<selected.length-1;t++){let a=selected[t],b=selected[t+1];let prefix=(x)=>selected.slice(1,t+1).every(j=>x>>(j-1)&1)&&(b===n+1||!(x>>(b-1)&1));if(b-a===1)guards.push({c:a,g:prefix});else{let j=a+1;guards.push({c:a,g:x=>prefix(x)&&!(x>>(j-1)&1)},{c:j,g:x=>prefix(x)&&Boolean(x>>(j-1)&1)})}}
 let truth=guards.map(g=>assignments(n).map(x=>Number(g.g(x))));for(let x of assignments(n)){check(truth.reduce((s,g)=>s+g[x],0)===1,"chain partition");guards.forEach((g,i)=>check(!truth[i][x]||!clauseTrue(F[g.c],x),"chain source"));chainAssignments++}
 let ss=truth.map(g=>support(g,n)),h=Array.from({length:n},(_,j)=>j).filter(j=>ss.filter(s=>s.includes(j)).length>=3);check(h.length===Math.floor(n/2),"tight chain incidence")}
 for(let v=2;v<=4;v++){let all=[];for(let i=0;i<v;i++)for(let j=i+1;j<v;j++)all.push([i,j]);for(let mask of assignments(all.length)){let es=all.filter((_,i)=>mask>>i&1),reach=new Set([0]);for(let step=0;step<v;step++)for(let [u,w] of es){if(reach.has(u)||reach.has(w)){reach.add(u);reach.add(w)}}if(reach.size!==v)continue;let F=[];for(let u=0;u<v;u++){let ids=es.map((e,j)=>e.includes(u)?j:-1).filter(j=>j>=0);for(let a of assignments(ids.length)){let parity=ids.reduce((s,_,k)=>s^((a>>k)&1),0);if(parity!==Number(u===0))F.push(ids.map((j,k)=>a>>k&1?-(j+1):j+1))}}
 for(let hm of assignments(es.length)){let H=es.map((_,j)=>j).filter(j=>hm>>j&1),d=Array(v).fill(0);es.forEach(([u,w],j)=>{if(!H.includes(j)){d[u]++;d[w]++}});let expected=d.every(x=>x<=1),actual=true;for(let a of assignments(H.length)){actual=conflict(F,H,a)&&actual;graphRestrictions++}check(actual===expected,"Tseitin matching characterization");graphSets++}graphs++}}
 return {chainSets,chainRestrictions,chainAssignments,graphs,graphSets,graphRestrictions,failures:0}
};
console.log(JSON.stringify(checkSharp(),null,2));
