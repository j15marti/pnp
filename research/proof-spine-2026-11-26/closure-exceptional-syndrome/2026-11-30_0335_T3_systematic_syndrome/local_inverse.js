function run(){
 const A=(b,m)=>{if(!b)throw Error(m)},bit=i=>1n<<BigInt(i),has=(x,i)=>!!(x&bit(i)),pc=x=>{let k=0;while(x){x&=x-1n;k++}return k},par=x=>pc(x)%2,mask=c=>c.reduce((a,l)=>a^bit(Math.abs(l)-1),0n);
 const block=[[5,1,-6],[-4,6,3],[-5,-3,-2],[6,4,-2],[-6,3,2],[5,2,-1],[-3,-4,-1],[4,1,-5]],S=(p,a,b,c)=>[[p[0],-a,b],[p[1],-b,c],[p[2],a,-c],[a,b,c],[-a,-b,-c]],U=[[1,2,2],[1,-2,-2],[-1,3,3],[-1,-3,-3]].flatMap((p,i)=>S(p,4+3*i,5+3*i,6+3*i)),V=U.map(c=>c.slice());V[0][0]=-1;V[10][0]=1;
 let checks=0,products=0,evals=0,sets=0,words=0,acquisitionXors=0;
 function strict(F,n){let d=Array.from({length:n},()=>[0,0]),K=new Set();for(let c of F){A(c.length===3&&new Set(c.map(Math.abs)).size===3,"proper");let k=c.slice().sort((a,b)=>a-b).join(",");A(!K.has(k),"unique");K.add(k);for(let l of c)d[Math.abs(l)-1][+(l<0)]++}A(d.every(x=>x[0]===2&&x[1]===2),"balanced")}
 function basis(rows){let B=new Map();for(let [x,y] of rows){while(x){let p=x.toString(2).length-1;if(!B.has(p)){B.set(p,[x,y]);break}let [a,b]=B.get(p);x^=a;y^=b;acquisitionXors++}}return B}
 function recover(B,x){let y=0n;while(x){let p=x.toString(2).length-1;if(!B.has(p))return null;let [a,b]=B.get(p);x^=a;y^=b;acquisitionXors++}return y}
 function chart(F,n){let M=F.map(mask),B=basis(M.map((x,i)=>[x,bit(i)])),J=Array.from({length:n},(_,i)=>i).filter(i=>!B.has(i)),gauge=J.reduce((a,i)=>a|bit(i),0n),keep=((1n<<BigInt(n))-1n)^gauge;
 let inc=Array.from({length:n},()=>[]);for(let i=0;i<F.length;i++)for(let l of F[i])inc[Math.abs(l)-1].push(i);
 let H=Array(n).fill(0n),Rmax=0;
 for(let v=0;v<n;v++)if(!has(gauge,v)){let vars=new Set([v]),rows=new Set(),z=null;for(let R=0;R<=4;R++){for(let x of vars)for(let i of inc[x])rows.add(i);let C=basis([...rows].sort((a,b)=>a-b).map(i=>[M[i]&keep,bit(i)]));z=recover(C,bit(v));if(z!==null){Rmax=Math.max(Rmax,R);break}let next=new Set(vars);for(let i of rows)for(let l of F[i])next.add(Math.abs(l)-1);vars=next}A(z!==null,"local inverse failed");H[v]=z;
 let r=0n;for(let i=0;i<M.length;i++)if(has(z,i))r^=M[i];A((r&keep)===bit(v),"inverse certificate")}
 let cols=Array(M.length).fill(0n);for(let v=0;v<n;v++)for(let j=0;j<M.length;j++)if(has(H[v],j))cols[j]|=bit(v);
 let dep=F.map((c,i)=>{let z=bit(i);for(let l of c)z|=H[Math.abs(l)-1];return Array.from({length:M.length},(_,j)=>j).filter(j=>has(z,j))}),adj=Array.from({length:M.length},()=>new Set()),touch=Array.from({length:M.length},()=>[]);for(let i=0;i<dep.length;i++)for(let v of dep[i]){touch[v].push(i);for(let w of dep[i])if(v!==w)adj[v].add(w)}
 let b=F.reduce((a,c,i)=>a|((c.filter(l=>l<0).length%2===0)?bit(i):0n),0n);
 function lift(s,g){let u=0n;for(let j=0;j<J.length;j++)if(g&(1<<j))u|=bit(J[j]);let y=s^b;for(let i=0;i<M.length;i++)if(par(M[i]&u))y^=bit(i);let x=u;for(let v=0;v<n;v++)if(par(H[v]&y))x^=bit(v);return x}
 return {J,H,cols,adj,touch,lift,Rmax,q:Math.max(...H.map(pc)),B:Math.max(...cols.map(pc)),degree:Math.max(...adj.map(x=>x.size))}
 }
 function score(F,i,x,s){let t=F[i].reduce((a,l)=>a+(+(has(x,Math.abs(l)-1)!==(l<0))),0);evals++;return [+(t===0),+((t%2===0)!==has(s,i))]}
 const key=(j,e,w)=>[j,e,w].join(","),parse=k=>k.split(",").map(Number),add=(M,k,v)=>{let z=(M.get(k)||0n)+v;if(z)M.set(k,z);else M.delete(k)};
 function mul(A,B,s){let C=new Map();for(let [ka,a] of A){let [i,e,w]=parse(ka);for(let [kb,b] of B){let [j,f,u]=parse(kb);if(i+j<=s){add(C,key(i+j,e+f,w+u),a*b);products++}}}return C}
 function Hfrom(Z,s){let H=new Map();for(let j=1;j<=s;j++){let q=new Map();for(let [k,a] of Z)if(parse(k)[0]===j)add(q,k,BigInt(j)*a);for(let [k,a] of mul(H,Z,s))if(parse(k)[0]===j)add(q,k,-a);for(let [k,a] of q)add(H,k,a)}return H}
 function Zfrom(H,s){let Z=new Map([[key(0,0,0),1n]]);for(let j=1;j<=s;j++)for(let [k,a] of mul(H,Z,s))if(parse(k)[0]===j){A(a%BigInt(j)===0n,"divide");add(Z,k,a/BigInt(j))}return Z}
 function subsets(T,fn){for(let i=0;i<2**T.length;i++)fn(T.filter((_,j)=>i&(1<<j)),pc(BigInt(i)))}
 function layers(adj,s){let out=[],cur=adj.map((_,i)=>[i]);for(let j=1;j<=s;j++){out.push(...cur);let next=new Map();if(j<s)for(let T of cur)for(let i of T)for(let v of adj[i])if(!T.includes(v)){let S=[...T,v].sort((a,b)=>a-b);next.set(S.join(","),S)}cur=[...next.values()]}return out}
 function count(F,C,s){let ans=new Map(),bank=layers(C.adj,s);sets+=bank.length;for(let g=0;g<2**C.J.length;g++){let a=C.lift(0n,g),base=F.map((_,i)=>score(F,i,a,0n)),e0=base.reduce((q,b)=>q+b[0],0),w0=base.reduce((q,b)=>q+b[1],0),H=new Map();
 function local(S){let y=0n,x=a,rows=new Set();for(let i of S){y|=bit(i);x^=C.cols[i];for(let j of C.touch[i])rows.add(j)}let e=0,w=0;for(let j of rows){let q=score(F,j,x,y);e+=q[0]-base[j][0];w+=q[1]-base[j][1]}return [e,w]}
 for(let T of bank)subsets(T,(U,z)=>{let Z=new Map();subsets(U,(S,k)=>{let [e,w]=local(S);add(Z,key(k,e,w),1n)});for(let [k,v] of Hfrom(Z,s))add(H,k,(T.length-z)%2?-v:v)});
 for(let [k,v] of Zfrom(H,s)){let [j,e,w]=parse(k);A(v>=0n,"nonnegative");if(w+w0===0)add(ans,[e+e0,j].join(","),v)}
 }return ans}
 function direct(F,C,s){let ans=new Map();for(let g=0;g<2**C.J.length;g++){let a=C.lift(0n,g);function rec(y,x,j,k){let e=0,w=0;for(let i=0;i<F.length;i++){let b=score(F,i,x,y);e+=b[0];w+=b[1]}if(w===0)add(ans,[e,k].join(","),1n);if(k<s)for(let i=j;i<F.length;i++)rec(y|bit(i),x^C.cols[i],i+1,k+1)}rec(0n,a,0,0)}return ans}
 function brute(F,n,s){let ans=new Map();for(let j=0;j<2**n;j++){words++;let x=BigInt(j),e=0,t=0;for(let c of F){let o=c.reduce((a,l)=>a+(+(has(x,Math.abs(l)-1)!==(l<0))),0);e+=+(o===0);t+=+(o%2===0)}if(t<=s)add(ans,[e,t].join(","),1n)}return ans}
 function compare(A1,B){for(let k of new Set([...A1.keys(),...B.keys()])){checks++;A((A1.get(k)||0n)===(B.get(k)||0n),"hist")}}
 function shift(F,i){return F.map(c=>c.map(l=>Math.sign(l)*(Math.abs(l)+i)))}
 // Original block rows 0..5 may not be a basis; acquire any basis before connecting spare rows.
 let b0=basis(block.map((c,i)=>[mask(c),bit(i)])),used=0n;for(let [_,q] of b0.values())used|=q;let spare=Array.from({length:8},(_,i)=>i).filter(i=>!has(used,i));A(spare.length===2,"spare");
 function chain(g){let F=Array.from({length:g},(_,i)=>shift(block,6*i)).flat();for(let i=0;i<g-1;i++){let a=F[8*i+spare[0]],b=F[8*(i+1)+spare[1]],p;for(let j=0;j<3;j++)for(let k=0;k<3;k++)if(Math.sign(a[j])===Math.sign(b[k]))p=[j,k];A(p,"sign");let [j,k]=p;[a[j],b[k]]=[b[k],a[j]]}return F}
 let rows=[];function check(F,n,s,label,full){strict(F,n);let C=chart(F,n),X=count(F,C,s),D=direct(F,C,s);compare(X,D);if(full)compare(X,brute(F,n,s));rows.push({label,n,m:F.length,s,d:C.J.length,q:C.q,B:C.B,R:C.Rmax,degree:C.degree,hist:[...X].map(([k,v])=>[k,v.toString()])})}
 for(let [F,l] of [[U,"BKS-NO"],[V,"BKS-YES"]])check(F,15,2,l,true);
 for(let g of [1,2,4,8,16,32]){let F=chain(g);check(F,g*6,2,"connected-planted",g<=2);
 if(g<=8)for(let [seed,l] of [[U,"NO+chain"],[V,"YES+chain"]])check([...shift(seed,0),...shift(F,15)],15+g*6,2,l,false);
 }
 return {rows,spare,checks,products,evals,sets,words,acquisitionXors};
}
console.log(JSON.stringify(run(),null,2));
