function check(){
 let seed=123456789;const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)};
 const parity=x=>{let p=0;while(x){p^=1;x&=x-1}return p};
 let checks=0;const ok=(v)=>{if(!v)throw Error("failed at "+checks);checks++};
 for(let rep=0;rep<400;rep++){
  let D=2+rand(4),M=1<<D,C=rand(3),V=1<<C,K=1+rand(2),B=1+0;
  const radius=rand(C+1);B=Array.from({length:V},(_,i)=>i).filter(i=>{let n=0;for(let j=0;j<C;j++)n+=(i>>j)&1;return n<=radius}).length;
  const H=Array.from({length:M},(_,i)=>i).filter(()=>rand(4)!==0);if(!H.length)H.push(0);
  const pi=H.length/M, lens=[1,2,3,3], Z=V*K*lens.length, ell=z=>lens[z%4];
  const map=H.map(()=>Array.from({length:V},()=>rand(Z)));
  const rows=[];
  for(let z=0;z<Z;z++){
   const ps=Array.from({length:M},()=>{let order=Array.from({length:M},(_,i)=>i);for(let i=M-1;i>0;i--){let j=rand(i+1);[order[i],order[j]]=[order[j],order[i]]}return {order:order.slice(0,rand(M+1)),g:rand(2),guess:rand(M)}});
   for(let hi=0;hi<H.length;hi++){
    let y=H[hi];const fin=Array.from({length:M},()=>rand(V));
    for(let u=0;u<V;u++)if(map[hi][u]===z){
     let rr=fin.filter(f=>{let n=0;for(let i=0;i<C;i++)n+=((f^u)>>i)&1;return n<=radius}).length/M;
     for(let a=0;a<M;a++){let p=ps[a],idx=p.order.indexOf(y),q=idx<0?p.order.length:idx+1, correct=idx>=0||p.g===parity(a&y),full=idx>=0||p.guess===y;
      rows.push({mass:1/(H.length*V*M),r:rr,ell:ell(z),q,correct,full});
     }
    }
   }
  }
  let t=0,mu=0,success=0,E=0;for(let r of rows){t+=r.mass*r.r;mu+=r.mass*(r.correct?1:-1);success+=r.mass*Number(r.full);E+=r.mass*(r.ell+Math.log2(1+r.q))}
  let H0=D-Math.log2(B*K/pi),rho=mu-(1-t),eta=success-(1-t);
  for(let x=0;x<=D+2;x+=.5){let f=0,g=0,exp=0;for(let r of rows){if(r.ell+Math.log2(1+r.q)<=x+1e-10){f+=r.mass*r.r*(r.correct?1:-1);g+=r.mass*r.r*Number(r.full)}else exp+=r.mass}
   let b=2**(x-H0);ok(f<=Math.sqrt(t*b)+2*b+1e-8);ok(g<=b+1e-8);ok(exp+1e-8>=rho-Math.sqrt(t*b)-2*b);ok(exp+1e-8>=eta-b);
  }
  ok(E+1e-8>=rho*Math.max(0,H0)-(2*Math.sqrt(t)+2)/Math.LN2);
  ok(E+1e-8>=eta*Math.max(0,H0)-1/Math.LN2);
 }
 // F4, bit encodings 0,1,alpha,alpha+1, alpha^2=alpha+1.
 function mul(a,b){let v=0;for(let i=0;i<2;i++)if((b>>i)&1)v^=a<<i;if(v&4)v^=7;return v}
 for(let D=1;D<=9;D++)for(let y=0;y<(1<<D);y++)for(let i=0;i<D;i++){
  let v=1;for(let j=0;j<D;j++){let x=i===j?1:2;v=mul(v,((y>>j)&1)?x:x^1)}
  ok((v!==0)===!!((y>>i)&1));
 }
 return checks;
}
console.log('passed',check());
