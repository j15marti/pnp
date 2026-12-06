const result = (function check(){
 const counts={period:0,exact:0,cube:0,restoration:0,capacity:0,bessel:0,decoders:0};const ok=(x,m)=>{if(!x)throw Error(m)};const parity=x=>{let y=0;while(x){y^=1;x&=x-1}return y};const mods=[0,3,7,11,19];
 function mul(x,y,b){let z=0;while(y){if(y&1)z^=x;y>>=1;x<<=1;if(x&(1<<b))x^=mods[b]}return z}
 function ip(a,r){return parity(a&r)}
 function rows(n,period){const basis=[],span=new Set([0]);for(let r=1;r<1<<n;r++){if(period.every(v=>!ip(v,r))&&!span.has(r)){basis.push(r);for(let w of [...span])span.add(w^r)}}return basis}
 function pi(a,R){return R.reduce((s,r,i)=>s|(ip(a,r)<<i),0)}
 function unpack(x,n,b){return Array.from({length:n},(_,i)=>(x>>(i*b))&((1<<b)-1))}
 function pack(x,b){return x.reduce((s,v,i)=>s|(v<<(i*b)),0)}
 function lmap(x,R){return R.map(r=>x.reduce((z,v,i)=>z^((r>>i&1)?v:0),0))}
 for(let n=1;n<=3;n++){const N=1<<n;
 for(let F=0;F<1<<N;F++){const f=a=>F>>a&1;const P=Array.from({length:N},(_,i)=>i).filter(v=>Array.from({length:N},(_,a)=>f(a)===f(a^v)).every(Boolean));const R=rows(n,P),d=R.length;ok(P.length*(1<<d)===N,"period");counts.period++;
 const g=Array(1<<d);for(let a=0;a<N;a++){const v=pi(a,R);ok(g[v]===undefined||g[v]===f(a),"quotient");g[v]=f(a)}
 for(let b=1;b<=3;b++){const q=1<<b,V=q**n,k=Math.min(d,b-1),s=d-k,L=(V-1)/(q-1);ok((1<<s)*V>=(1<<d)*(L+1),"capacity");if(s>0)ok((1<<(s-1))*V<(1<<d)*(L+1),"minimal capacity");counts.capacity++;
 for(let ix=0;ix<V;ix++){const x=unpack(ix,n,b),p=lmap(x,R);let t=0,y;
 for(let j=1;j<q;j++){if(p.slice(0,k).some(v=>mul(j,v,b)&1))continue;const yy=x.map(v=>mul(j,v,b));if(b>1&&ix!==0&&yy.every(v=>v<=1))continue;t=j;y=yy;break}
 ok(t!==0,"shift");const l=lmap(y,R).reduce((z,v,i)=>z|((v&1)<<i),0);ok((l&((1<<k)-1))===0,"mask");ok(l>>k<1<<s,"width");
 for(let a=0;a<N;a++){const z=y.map((v,i)=>v^(a>>i&1));const pz=lmap(z,R).reduce((w,v,i)=>w|((v&1)<<i),0);ok(g[pz^l]===f(a),"decode");counts.exact++;if(b>1){const h=z.every(v=>v<=1)?f(pack(z,1)):g[pz^l];ok(h===f(a),"cube agreement variant");counts.cube++}
 const inverse=Array.from({length:q-1},(_,i)=>i+1).find(j=>mul(t,j,b)===1);ok(z.every((v,i)=>mul(v^(a>>i&1),inverse,b)===x[i]),"restore");counts.restoration++}
 }}}}
 // Every sign decoder on the four-bit truth table of the 2-variable bent quadratic.
 for(let n of [2,4]){const N=1<<n,f=a=>{let z=0;for(let i=0;i<n;i+=2)z^=(a>>i&1)*(a>>(i+1)&1);return z};for(let h=0;h<1<<N;h++){let sum=0;for(let v=0;v<N;v++){let c=0;for(let a=0;a<N;a++)c+=1-2*((h>>(a^v)&1)^f(a));sum+=c*c}ok(sum===N*N,"Bessel equality");counts.bessel++}}
 // Exhaust every decoder on F4^2, optimize the selector over three shifts, n=2,s=0.
 let best=0,bestCube=0;const q=4,b=2,n=2,V=16,N=4;const f=a=>(a&1)*(a>>1&1);const bool=Array.from({length:N},(_,a)=>pack(unpack(a,n,1),b));const score=(H,y)=>bool.reduce((c,z,a)=>c+(((H>>(z^y))&1)===f(a)?1:0),0);
 for(let H=0;H<1<<V;H++){const scores=Array.from({length:V},(_,y)=>score(H,y));let sum=0;for(let ix=0;ix<V;ix++){const x=unpack(ix,n,b);sum+=Math.max(...[1,2,3].map(t=>scores[pack(x.map(v=>mul(t,v,b)),b)]))}const eta=2*sum-V*N;ok(eta*eta<=V*V*N*N*3/4||eta<0,"robust bound");best=Math.max(best,sum);if(bool.every((z,a)=>(H>>z&1)===f(a)))bestCube=Math.max(bestCube,sum);counts.decoders++}
 return {counts,optimalSmallExample:{all:best/(V*N),gridAgreement:bestCube/(V*N)},assertionFailures:0};
})();
console.log(JSON.stringify(result,null,2));
