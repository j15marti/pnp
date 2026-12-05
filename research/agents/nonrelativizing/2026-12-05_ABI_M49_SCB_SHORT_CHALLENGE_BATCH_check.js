function check(){
 let seed=91827, rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n;};
 let parity=x=>{let p=0;while(x){p^=1;x&=x-1;}return p;}, wt=x=>{let n=0;while(x){n++;x&=x-1;}return n;};
 let counts={orthogonality:0,ballParseval:0,protocolCorrelation:0,approximateBatch:0,sketchUnion:0,truncation:0,aggregate:0,nontrivial:0};
 function ok(x,msg){if(!x)throw Error(msg);}
 for(let d=1;d<=6;d++){
  let D=1<<d, poly=[0,3,7,11,19,37,67][d];
  function mul(a,b){let p=0;while(b){if(b&1)p^=a;b>>=1;a<<=1;if(a&D)a^=poly;}return p;}
  let prod=Array.from({length:D},(_,u)=>Array.from({length:D},(_,v)=>mul(u,v)));
  for(let a=1;a<D;a++)for(let u=0;u<D;u++)for(let v=0;v<D;v++){
    let z=0;for(let x=0;x<D;x++)z+=1-2*parity(a&(prod[u][x]^prod[v][x]));
    ok(z===(u===v?D:0),"orthogonality");counts.orthogonality++;
  }
  for(let k=1;k<=d;k++)for(let r=0;r<=k;r++){
   let M=1<<k,V=0,norm=0,l1=0;
   for(let z=0;z<M;z++)V+=wt(z)<=r?1:0;
   for(let h=0;h<M;h++){let a=0;for(let z=0;z<M;z++)if(wt(z)<=r)a+=1-2*parity(h&z);a/=M;norm+=a*a;if(h)l1+=Math.abs(a);}
   ok(Math.abs(norm-V/M)<1e-9&&l1<=Math.sqrt(V)+1e-9,"ball");counts.ballParseval++;
  }
  for(let trial=0;trial<65;trial++){
   let k=1+rnd(d),s=rnd(3),c=rnd(3),r=rnd(k+1),M=1<<k,K=1<<s,mask=M-1;
   let V=0;for(let x=0;x<M;x++)V+=wt(x)<=r?1:0;
   let labels=Array.from({length:D*D},()=>rnd(K));
   // Independent adaptive c-bit protocols for each coordinate and each guessed label.
   let trees=Array.from({length:K},()=>Array.from({length:k},()=>({
      nodes:Array.from({length:(1<<c)-1},()=>({side:rnd(2),table:Array.from({length:D},()=>rnd(2))})),
      out:Array.from({length:1<<c},()=>rnd(2))
   })));
   function pred(m,u,v){let z=0;for(let j=0;j<k;j++){
      let tr=trees[m][j],node=0;for(let t=0;t<c;t++){let n=tr.nodes[node];node=2*node+1+n.table[n.side?v:u];}
      z|=tr.out[node-((1<<c)-1)]<<j;
    }return z;}
   let actual=0,union=0,total=0,cap=Math.min(1,V/M+Math.sqrt(V)*2**((k*c-d)/2)),scores=Array(K).fill(0),cors=Array.from({length:K},()=>Array(M).fill(0));
   for(let u=0;u<D;u++)for(let v=0;v<D;v++){
    let truth=prod[u][v]&mask,m0=labels[u*D+v],any=false;
    for(let m=0;m<K;m++){
     let diff=pred(m,u,v)^truth,pass=wt(diff)<=r;
     if(pass){scores[m]++;any=true;if(m===m0)actual++;}
     for(let h=1;h<M;h++)cors[m][h]+=1-2*parity(h&diff);
    }
    if(any)union++;
    total+=D?1:0;
   }
   for(let m=0;m<K;m++){
    for(let h=1;h<M;h++){ok(Math.abs(cors[m][h])/total<=2**((k*c-d)/2)+1e-9,"corr");counts.protocolCorrelation++;}
    ok(scores[m]/total<=cap+1e-9,"batch");counts.approximateBatch++;
   }
   ok(actual<=union&&union/total<=Math.min(1,K*cap)+1e-9,"union");counts.sketchUnion++;
   if(K*cap<1)counts.nontrivial++;
   // Actual-cost truncation Markov algebra for uniformly sampled coordinates.
   // For this finite controller use the first k coordinates as the challenge universe.
   let fail=0,pass=0,bad=0,err=0;
   let budget=rnd(c+2);
   for(let u=0;u<D;u++)for(let v=0;v<D;v++){
     let m=labels[u*D+v],z=prod[u][v]&mask,g=pred(m,u,v),g2=c>budget?0:g;
     err+=wt(g^z);bad+=c>budget?k:0;fail+=wt(g2^z);pass+=wt(g2^z)<=r?1:0;
   }
   ok(fail<=err+bad,"truncate errors");
   if(r<k)ok(pass/total+fail/(total*(r+1))>=1-1e-9,"Markov");
   counts.truncation++;
   let js=Array.from({length:20},()=>rnd(d)),a=0;for(let j of js)a^=1<<j;
   for(let u=0;u<D;u++)for(let v=0;v<D;v++){let z=0;for(let j of js)z^=(prod[u][v]>>j)&1;ok(z===parity(a&prod[u][v]),"aggregate");counts.aggregate++;}
  }
 }
 return counts;
}
console.log(JSON.stringify(check(), null, 2));
