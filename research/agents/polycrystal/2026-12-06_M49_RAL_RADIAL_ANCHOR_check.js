function check(){
 let checks={plane:0,anchors:0,decoder:0,coeff:0,fullLine:0,counts:0};
 function ok(x,k){if(!x)throw Error("failed "+k);checks[k]++}
 let seed=17039; function rnd(m){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%m}
 function parity(x){let r=0;while(x){r^=x&1;x>>>=1}return r}
 for(const [b,mod,n] of [[2,7,2],[3,11,2],[3,11,3],[4,19,4],[5,37,5]]){
 const q=1<<b,K=1<<n;
 function mul(x,y){let z=0;while(y){if(y&1)z^=x;y>>>=1;x<<=1;if(x&q)x^=mod}return z}
 function pow(x,t){let z=1;while(t){if(t&1)z=mul(z,x);x=mul(x,x);t>>>=1}return z}
 function inv(x){if(!x)throw Error("zero inverse");return pow(x,q-2)}
 const alpha=2,ia=inv(alpha),ib=inv(alpha^1);
 const mask=Array.from({length:q},(_,i)=>i).find(i=>parity(i&ia)&&parity(i&ib));
 let beta=[],span=[0];for(let v=1;v<q&&beta.length<n-1;v++)if(!parity(v&mask)&&!span.includes(v)){beta.push(v);span=span.concat(span.map(x=>x^v))}
 function E(A,B){return (A===0&&B!==0)?(inv(B)&1):(A!==0&&(B===0||A===B))?(inv(A)&1):0}
 const plane=Array.from({length:q*q},(_,i)=>E(i%q,Math.floor(i/q)));
 for(let c=0;c<q;c++)for(let slope=0;slope<q;slope++){let s=0;for(let t=0;t<q;t++)s^=plane[t+q*(c^mul(slope,t))];ok(s===0,"plane")}
 for(let c=0;c<q;c++){let s=0;for(let t=0;t<q;t++)s^=plane[c+q*t];ok(s===0,"plane")}
 const vec=d=>Array.from({length:n},(_,i)=>(d>>i)&1);
 function projection(d,x){let j=0;while(!(d&(1<<j)))j++;let B=0,k=0;for(let i=0;i<n;i++)if(i!==j)B^=mul(beta[k++],x[i]^((d&(1<<i))?x[j]:0));return [x[j]^mul(alpha,B),B]}
 function ray(A,B){return A===0?B:(B===0||A===B)?A:0}
 function D(d,x){if(d){let [A,B]=projection(d,x);return E(A,B)}let z=1;for(let v of x)z=mul(z,1^v);return z&1}
 for(let d=0;d<K;d++)for(let v=0;v<K;v++)ok(D(d,vec(v))===Number(d===v),"anchors");
 function decode(x){let out=[];for(let j=0;j<n;j++){if(!x[j])continue;let B0=0,k=0,vars=[];for(let i=0;i<n;i++)if(i!==j){let v=beta[k++];B0^=mul(v,x[i]);if(i>j)vars.push([i,v])}
 // Binary Gaussian elimination with a coefficient mask.
 let basis=Array(b).fill(null);
 for(const [i,v0] of vars){let v=v0,d=1<<i;for(let k=b-1;k>=0;k--)if(v&(1<<k)){if(basis[k]){v^=basis[k][0];d^=basis[k][1]}else{basis[k]=[v,d];break}}}
 function solve(v){let d=0;for(let k=b-1;k>=0;k--)if(v&(1<<k)){if(!basis[k])return undefined;v^=basis[k][0];d^=basis[k][1]}return d}
 for(const B of [0,mul(x[j],ia),mul(x[j],ib)]){let d=solve(mul(B^B0,inv(x[j])));if(d!==undefined)out.push(d|(1<<j))}
 }return out.sort((a,b)=>a-b)}
 let directions=q**n,exhaustive=directions<=512,iterations=exhaustive?directions-1:180;
 let counts=Array(K).fill(0);
 for(let t=0;t<iterations;t++){
 let x;if(exhaustive){let v=t+1;x=Array.from({length:n},()=>{let a=v%q;v=Math.floor(v/q);return a})}else{x=Array.from({length:n},()=>rnd(q));if(!x.some(Boolean))x[0]=1}
 let actual=decode(x),brute=[];for(let d=1;d<K;d++){let [A,B]=projection(d,x);if(ray(A,B)){brute.push(d);counts[d]++}}
 ok(actual.join(",")===brute.join(",")&&actual.length<=3*n,"decoder");
 let f=Array.from({length:K},()=>rnd(2)),C=0;for(const d of actual){let [A,B]=projection(d,x);if(f[d])C^=inv(ray(A,B))}
 let sum=0;for(let s=1;s<q;s++){let z=x.map(v=>mul(s,v)),direct=0;for(let d=0;d<K;d++)if(f[d])direct^=D(d,z);let compact=(mul(C,inv(s))&1)^(f[0]&D(0,z));ok(direct===compact,"coeff");sum^=compact}
 ok(sum===f[0],"fullLine")
 }
 if(exhaustive)for(let d=1;d<K;d++)ok(counts[d]===3*(q-1)*q**(n-2),"counts");
 // Independent arbitrary-anchor line parity of the actual extension.
 for(let z=0;z<40;z++){let a=Array.from({length:n},()=>rnd(q)),x=Array.from({length:n},()=>rnd(q)),d=rnd(K),s=0;for(let t=0;t<q;t++)s^=D(d,a.map((v,i)=>v^mul(t,x[i])));ok(s===0,"fullLine")}
 }
 return checks
}
console.log(check());
