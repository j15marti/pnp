function run(){
 const assert=(b,m)=>{if(!b)throw Error(m)}, bit=i=>1n<<BigInt(i), has=(x,i)=>!!(x&bit(i)), pc=x=>{let q=0;while(x){x&=x-1n;q++}return q}, mask=c=>c.reduce((z,l)=>z^bit(Math.abs(l)-1),0n);
 let rng=192837;function rand(n){rng=(Math.imul(rng,1664525)+1013904223)>>>0;return rng%n}function shuffle(a){for(let i=a.length-1;i;i--){let j=rand(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
 function strict(F,n){let p=Array(n).fill(0),q=p.slice(),seen=new Set();for(const c of F){assert(c.length===3&&new Set(c.map(Math.abs)).size===3,"arity");let k=c.slice().sort((a,b)=>a-b).join(",");assert(!seen.has(k),"duplicate");seen.add(k);for(let l of c)(l>0?p:q)[Math.abs(l)-1]++}assert(p.every((x,i)=>x===2&&q[i]===2)&&F.length*3===4*n,"balance")}
 function gen(n){for(let tries=0;tries<200000;tries++){let a=shuffle(Array.from({length:n},(_,i)=>[i+1,i+1,-i-1,-i-1]).flat()),F=[];for(let i=0;i<a.length;i+=3)F.push(a.slice(i,i+3));if(F.every(c=>new Set(c.map(Math.abs)).size===3)&&new Set(F.map(c=>c.slice().sort((a,b)=>a-b).join(","))).size===F.length)return F}throw Error("gen")}
 function chart(F,n){let rows=[],idx=[],piv=[];for(let i=0;i<F.length;i++){let z=mask(F[i]);for(let j=0;j<rows.length;j++)if(has(z,piv[j]))z^=rows[j];if(z){let p=0;while(!has(z,p))p++;rows.push(z);piv.push(p);idx.push(i)}}let f=idx.length,free=Array.from({length:n},(_,i)=>i).filter(i=>!piv.includes(i));let M=idx.map((j,i)=>[mask(F[j]),bit(i)]),p=[];
 for(let k=0,j=0;k<n&&j<f;k++){let h=M.findIndex((a,i)=>i>=j&&has(a[0],k));if(h<0)continue;[M[j],M[h]]=[M[h],M[j]];for(let i=0;i<f;i++)if(i!==j&&has(M[i][0],k)){M[i][0]^=M[j][0];M[i][1]^=M[j][1]}p.push(k);j++}free=Array.from({length:n},(_,i)=>i).filter(i=>!p.includes(i));let dirs=Array.from({length:f},(_,i)=>M.reduce((a,row,j)=>has(row[1],i)?a|bit(p[j]):a,0n)),ker=free.map(k=>M.reduce((a,row,j)=>has(row[0],k)?a|bit(p[j]):a,bit(k))),base=0n;
 for(let i=0;i<f;i++)if((F[idx[i]].filter(l=>l<0).length%2)===0)base^=dirs[i];
 for(let j=0;j<f;j++)for(let i=0;i<f;i++)assert(pc(mask(F[idx[i]])&dirs[j])%2===+(i===j),"inverse");
 for(let z of ker)for(let c of F)assert(pc(mask(c)&z)%2===0,"kernel");
 const touch=F.map(c=>{let a=0n;for(let l of c)a|=bit(Math.abs(l)-1);return a}),dep=touch.map(a=>dirs.map((v,i)=>a&v?i:-1).filter(i=>i>=0)),adj=Array.from({length:f},()=>new Set());for(let q of dep)for(let i of q)for(let j of q)if(i!==j)adj[i].add(j);
 return {f,d:n-f,idx,dirs,ker,base,adj,B:Math.max(0,...dirs.map(pc)),degree:Math.max(0,...adj.map(q=>q.size))}
 }
 let visits=0,products=0,supports=0,bruteWords=0,comparisons=0;
 function score(F,x){let e=0,t=0;for(let c of F){let z=c.reduce((a,l)=>a+(+(has(x,Math.abs(l)-1)!==(l<0))),0);e+=+(z===0);t+=+(z%2===0);visits++}return [e,t]}
 const key=(j,e,t)=>[j,e,t].join(","),parse=k=>k.split(",").map(Number),add=(M,k,v)=>{let z=(M.get(k)||0n)+v;if(z)M.set(k,z);else M.delete(k)};
 function mul(A,B,s){let C=new Map();for(let [ka,a] of A){let [i,e,t]=parse(ka);for(let [kb,b] of B){let [j,f,u]=parse(kb);if(i+j<=s){add(C,key(i+j,e+f,t+u),a*b);products++}}}return C}
 function Hfrom(Z,s){let H=new Map();for(let j=1;j<=s;j++){let q=new Map();for(let [k,a] of Z){if(parse(k)[0]===j)add(q,k,BigInt(j)*a)}let P=mul(H,Z,s);for(let [k,a] of P)if(parse(k)[0]===j)add(q,k,-a);for(let [k,a] of q)add(H,k,a)}return H}
 function Zfrom(H,s){let Z=new Map([[key(0,0,0),1n]]);for(let j=1;j<=s;j++){let P=mul(H,Z,s);for(let [k,a] of P)if(parse(k)[0]===j){assert(a%BigInt(j)===0n,"division");add(Z,k,a/BigInt(j))}}return Z}
 function submasks(T,fn){for(let i=0;i<2**T.length;i++)fn(T.filter((_,j)=>i&(1<<j)),pc(BigInt(i)))}
 function layers(adj,s){let out=[],cur=adj.map((_,i)=>[i]);for(let j=1;j<=s;j++){out.push(...cur);let next=new Map();if(j<s)for(let T of cur)for(let i of T)for(let v of adj[i])if(!T.includes(v)){let S=[...T,v].sort((a,b)=>a-b);next.set(S.join(","),S)}cur=[...next.values()]}return out}
 function local(F,C,s,guard=[]){let ans=new Map(),bank=layers(C.adj,s);supports+=bank.length;for(let g=0;g<2**C.d;g++){let a=C.base;for(let j=0;j<C.d;j++)if(g&(1<<j))a^=C.ker[j];let [e0,t0]=score(F,a),H=new Map();for(let T of bank){submasks(T,(U,z)=>{let Z=new Map();submasks(U,(S,k)=>{let x=a;for(let i of S)x^=C.dirs[i];let [e,t]=score(F,x);add(Z,key(k,e-e0,t-t0),1n)});let h=Hfrom(Z,s);for(let [k,v] of h)add(H,k,((T.length-z)%2?-v:v))})}let Z=Zfrom(H,s);for(let [k,v] of Z){let [j,e,t]=parse(k);assert(v>=0n,"positive");if(t+t0<=s)add(ans,[e+e0,t+t0].join(","),v)}}return ans}
 function direct(F,C,s){let ans=new Map();for(let g=0;g<2**C.d;g++){let a=C.base;for(let j=0;j<C.d;j++)if(g&(1<<j))a^=C.ker[j];function rec(x,j,k){let [e,t]=score(F,x);if(t<=s)add(ans,[e,t].join(","),1n);if(k<s)for(let i=j;i<C.f;i++)rec(x^C.dirs[i],i+1,k+1)}rec(a,0,0)}return ans}
 function brute(F,n,s){let A=new Map();for(let i=0;i<2**n;i++){bruteWords++;let [e,t]=score(F,BigInt(i));if(t<=s)add(A,[e,t].join(","),1n)}return A}
 function compare(A,B){for(let k of new Set([...A.keys(),...B.keys()])){comparisons++;assert((A.get(k)||0n)===(B.get(k)||0n),"histogram "+k)}}
 const S=(p,a,b,c)=>[[p[0],-a,b],[p[1],-b,c],[p[2],a,-c],[a,b,c],[-a,-b,-c]],U=[[1,2,2],[1,-2,-2],[-1,3,3],[-1,-3,-3]].flatMap((p,i)=>S(p,4+3*i,5+3*i,6+3*i)),V=U.map(c=>c.slice());V[0][0]=-1;V[10][0]=1;
 let rows=[];function check(F,n,s,label,full){strict(F,n);let C=chart(F,n),A=local(F,C,s),D=direct(F,C,s);compare(A,D);if(full)compare(A,brute(F,n,s));rows.push({label,n,m:F.length,s,d:C.d,B:C.B,degree:C.degree,hist:[...A].map(([k,v])=>[k,v.toString()])});return C}
 for(let n of [6,9,12])for(let i=0;i<3;i++)check(gen(n),n,2,"random",true);
 for(let [F,l] of [[U,"BKS-NO"],[V,"BKS-YES"]]){let C=check(F,15,3,l,true);let b=brute(F,15,20);assert([...b].some(([k,v])=>k.startsWith("0,")&&v>0n)===(l==="BKS-YES"),"seed label")}
 let block,C;for(let i=0;i<2000;i++){block=gen(6);C=chart(block,6);if(C.d===0&&score(block,0n)[1]===0)break}assert(C.d===0&&score(block,0n)[1]===0,"block");
 function copy(F,s){return F.map(c=>c.map(l=>Math.sign(l)*(Math.abs(l)+s)))}
 for(let g of [1,2,4,8,16]){let F=Array.from({length:g},(_,i)=>copy(block,6*i)).flat();let spare=Array.from({length:8},(_,i)=>i).filter(i=>!C.idx.includes(i));for(let i=0;i<g-1;i++){let a=F[8*i+spare[0]],b=F[8*(i+1)+spare[1]],pair;for(let j=0;j<3;j++)for(let k=0;k<3;k++)if(Math.sign(a[j])===Math.sign(b[k]))pair=[j,k];assert(pair,"seam sign");let [j,k]=pair;[a[j],b[k]]=[b[k],a[j]]}
 check(F,6*g,2,"connected-planted",g<=2);
 for(let [seed,l] of [[U,"NO+blocks"],[V,"YES+blocks"]])check([...copy(seed,0),...copy(F,15)],15+6*g,2,l,false)
 }
 return {rows,block,visits,products,supports,bruteWords,comparisons}
}
console.log(JSON.stringify(run(),null,2));
