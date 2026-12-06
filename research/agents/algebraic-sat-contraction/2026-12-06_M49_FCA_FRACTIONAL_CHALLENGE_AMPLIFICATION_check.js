function check(){
 let counts={matrix:0,coverDual:0,leakPacking:0,rankGap:0,field:0,dummy:0,decode:0};
 function A(x,msg){if(!x)throw Error(msg)}
 function rank(rows){let a=rows.slice(),j=0;for(let bit=0;bit<16;bit++){let i=a.findIndex((x,k)=>k>=j&&((x>>bit)&1));if(i<0)continue;[a[i],a[j]]=[a[j],a[i]];for(let k=0;k<a.length;k++)if(k!==j&&((a[k]>>bit)&1))a[k]^=a[j];j++}return j}
 function pop(x){let n=0;while(x){x&=x-1;n++}return n}
 const weights=[];for(let a=0;a<=12;a++)for(let b=0;b<=12-a;b++)weights.push([a,b,12-a-b]);
 for(let m=0;m<512;m++){let rows=[m&7,(m>>3)&7,(m>>6)&7],cols=[0,1,2].map(j=>rows.reduce((z,r,i)=>z|(((r>>j)&1)<<i),0));
 let score=(mask,w)=>w.reduce((a,x,j)=>a+(((mask>>j)&1)?x:0),0);
 let lo=Math.max(...weights.map(w=>Math.min(...rows.map(r=>score(r,w)))));
 let hi=13,dual=null;for(let w of weights){let z=Math.max(...cols.map(c=>score(c,w)));if(z<hi){hi=z;dual=w}}
 A(lo===hi,"minimax grid certificate");A((lo===0)===rows.includes(0),"root equivalence");counts.matrix++;
 if(rows.includes(0))continue;
 let tau=4;for(let c=1;c<8;c++)if(rows.every(r=>r&c))tau=Math.min(tau,pop(c));
 A(rank(rows)>=tau && tau*lo>=12,"rank and cover");
 for(let c=0;c<8;c++){let mass=rows.reduce((z,r,i)=>z+((r&c)?dual[i]:0),0);A(mass<=pop(c)*lo,"dual union");counts.coverDual++}
 for(let g=1;g<=4;g++)for(let q=1;q<=3;q++){
 let bankMasks=[0,1,2,3,4,5,6,7].filter(x=>pop(x)<=q);let reachable=new Set([0]);for(let i=0;i<g;i++)reachable=new Set([...reachable].flatMap(a=>bankMasks.map(b=>a|b)));
 let ok=[...reachable].some(c=>rows.every(r=>r&c));A(ok===(tau<=g*q),"packing");counts.leakPacking++;
 }
 }
 for(let k of [2,4,8])for(let sat of [0,1]){
 let rows=Array.from({length:k},(_,i)=>(1<<i)|(sat?(1<<k):0));A(rank(rows)===k,"constant rank");let v=sat?1:1/k;
 // Uniform over rows upper bounds every column, and uniform fallback or all-one column gives lower.
 let hi=Math.max(...Array.from({length:k+1},(_,j)=>rows.filter(r=>(r>>j)&1).length/k));A(Math.abs(hi-v)<1e-12,"gap");counts.rankGap++}
 const q=8;function mul(a,b){let c=0;while(b){if(b&1)c^=a;b>>=1;a<<=1;if(a&8)a^=11}return c}
 function inv(a){for(let b=1;b<q;b++)if(mul(a,b)===1)return b;throw Error("zero inverse")}
 function evalP(mask,z){let a=0;for(let b=0;b<(1<<z.length);b++)if((mask>>b)&1){let t=1;for(let i=0;i<z.length;i++)if((b>>i)&1)t=mul(t,z[i]);a^=t}return a}
 function vec(v,n){return Array.from({length:n},(_,i)=>(v>>(3*i))&7)}
 for(let m=0;m<256;m++){let nz=0;for(let z=0;z<512;z++)if(evalP(m,vec(z,3)))nz++;A(m===0?nz===0:nz>=320,"distance");A(evalP(m,[1,1,1])===(pop(m)&1),"parity");counts.field++}
 for(let m=0;m<16;m++){let d=m|(1<<4);for(let z=0;z<512;z++){let a=vec(z,3);A(evalP(d,a)===(evalP(m,a.slice(0,2))^a[2]),"dummy");counts.dummy++}}
 function interp(xs,ys,t){let ans=0;for(let i=0;i<xs.length;i++){let v=ys[i];for(let j=0;j<xs.length;j++)if(i!==j)v=mul(v,mul(t^xs[j],inv(xs[i]^xs[j])));ans^=v}return ans}
 let seed=1234567;function rand(n){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return (seed>>>12)%n}
 for(let trial=0;trial<512;trial++){let m=rand(16),x=vec(rand(64),2),r=vec(rand(64),2),ys=[];for(let t=1;t<8;t++)ys.push(evalP(m,x.map((a,i)=>a^mul(t,r[i]))));let i=rand(7),j=(i+1+rand(6))%7;ys[i]^=1+rand(7);ys[j]^=1+rand(7);
 let decoded=null;outer:for(let a=1;a<8;a++)for(let b=a+1;b<8;b++)for(let c=b+1;c<8;c++){let xs=[a,b,c],v=xs.map(t=>ys[t-1]),matches=0;for(let t=1;t<8;t++)if(interp(xs,v,t)===ys[t-1])matches++;if(matches>=5){decoded=interp(xs,v,0);break outer}}
 A(decoded===evalP(m,x),"line decode");counts.decode++}
 return counts
}
console.log(check());
