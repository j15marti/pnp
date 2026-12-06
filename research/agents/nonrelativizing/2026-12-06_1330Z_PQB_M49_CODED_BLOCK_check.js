function checker(){
  let counts={distance:0,lineDecode:0,lineDistribution:0,interpolation:0,uncodedAmbiguity:0};
  function ok(x){if(!x)throw Error("assertion failed");}
  let seed=194831;function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n);}
  function field(q,mod){
    let mt=Array.from({length:q},()=>Array(q).fill(0)),iv=Array(q).fill(0);
    for(let a=0;a<q;a++)for(let b=0;b<q;b++){let x=a,y=b,z=0;while(y){if(y&1)z^=x;y>>=1;x<<=1;if(x&q)x^=mod;}mt[a][b]=z;if(z===1)iv[a]=b;}
    for(let a=1;a<q;a++)ok(iv[a]!==0);
    return {q,mul:(a,b)=>mt[a][b],inv:a=>iv[a]};
  }
  function pe(f,p,x){let y=0;for(let j=p.length-1;j>=0;j--)y=f.mul(y,x)^p[j];return y;}
  function solve(f,A,n){let row=0,piv=[];for(let j=0;j<n&&row<A.length;j++){let k=row;while(k<A.length&&!A[k][j])k++;if(k===A.length)continue;[A[k],A[row]]=[A[row],A[k]];let z=f.inv(A[row][j]);for(let l=j;l<=n;l++)A[row][l]=f.mul(A[row][l],z);for(let k=0;k<A.length;k++)if(k!==row&&A[k][j]){let z=A[k][j];for(let l=j;l<=n;l++)A[k][l]^=f.mul(z,A[row][l]);}piv.push(j);row++;}
    for(let k=row;k<A.length;k++)if(A[k][n])return null;let x=Array(n).fill(0);for(let i=0;i<row;i++)x[piv[i]]=A[i][n];return x;}
  function bw(f,d,e,y){let n=d+2*e+1,A=[];for(let t=1;t<f.q;t++){let pow=[1];for(let k=1;k<=d+e;k++)pow.push(f.mul(pow[k-1],t));let a=pow.slice();for(let k=0;k<e;k++)a.push(f.mul(y[t],pow[k]));a.push(f.mul(y[t],pow[e]));A.push(a);}
    let x=solve(f,A,n);if(!x)return null;let N=x.slice(0,d+e+1),E=x.slice(d+e+1).concat([1]),P=Array(d+1).fill(0);
    for(let j=d;j>=0;j--){let c=N[j+e];P[j]=c;for(let k=0;k<=e;k++)N[j+k]^=f.mul(c,E[k]);}
    if(N.some(Boolean))return null;let errs=0;for(let t=1;t<f.q;t++)errs+=pe(f,P,t)!==y[t];return errs<=e?P:null;}
  function coords(i,q,m){let x=[];for(let j=0;j<m;j++){x.push(i%q);i=Math.floor(i/q);}return x;}
  function enc(x,q){let a=0;for(let j=x.length-1;j>=0;j--)a=a*q+x[j];return a;}
  function evalML(f,m,mask,z){let s=0;for(let a=0;a<2**m;a++)if(mask>>a&1){let w=1;for(let j=0;j<m;j++)w=f.mul(w,(a>>j&1)?z[j]:1^z[j]);s^=w;}return s;}
  function linepoint(f,z,v,t){return enc(z.map((a,j)=>a^f.mul(v[j],t)),f.q);}
  for(let [q,mod,m] of [[16,19,1],[32,37,2]]){
    let f=field(q,mod),Q=q**m,e=Math.floor((q-2-m)/2),K=Math.floor(3*Q/32),M=3;
    let pts=Array.from({length:Q},(_,i)=>coords(i,q,m)),tables=[];
    for(let mask=0;mask<2**(2**m);mask++)tables.push(pts.map(z=>evalML(f,m,mask,z)));
    for(let a=0;a<tables.length;a++)for(let b=0;b<a;b++){let diff=tables[a].reduce((s,v,i)=>s+(v!==tables[b][i]),0);ok(diff>=Q*(1-m/q));counts.distance++;}
    for(let trial=0;trial<200;trial++){let p=Array.from({length:m+1},()=>rnd(q)),y=Array.from({length:q},(_,i)=>pe(f,p,i));let set=new Set();let k=rnd(e+1);while(set.size<k)set.add(1+rnd(q-1));for(let t of set)y[t]^=1+rnd(q-1);let r=bw(f,m,e,y);ok(r!==null&&r.every((v,j)=>v===p[j]));counts.lineDecode++;}
    for(let trial=0;trial<12;trial++){
      let bad=Array.from({length:M},()=>new Set());let remaining=K;
      if(trial%3===0){while(bad[0].size<K)bad[0].add(rnd(Q));remaining=0;}
      else while(remaining){let c=rnd(M),z=rnd(Q);if(!bad[c].has(z)){bad[c].add(z);remaining--;}}
      let truth=tables[rnd(tables.length)];
      for(let a=0;a<2**m;a++){let z=Array.from({length:m},(_,j)=>a>>j&1),zidx=enc(z,q);let sum=0,fail=0;
        for(let c=0;c<M;c++)for(let v=1;v<Q;v++){let errors=0;for(let t=1;t<q;t++)errors+=bad[c].has(linepoint(f,z,pts[v],t));sum+=errors;if(errors>e)fail++;}
        let badAway=K-bad.reduce((s,b)=>s+b.has(zidx),0);ok(sum===(q-1)*badAway);ok(fail*4<=M*(Q-1));counts.lineDistribution++;
        for(let j=0;j<10;j++){let c=rnd(M),v=pts[1+rnd(Q-1)],y=Array(q).fill(0),errors=0;for(let t=1;t<q;t++){let i=linepoint(f,z,v,t);y[t]=truth[i];if(bad[c].has(i)){y[t]^=1;errors++;}}
          if(errors<=e){let p=bw(f,m,e,y);ok(p&&p[0]===truth[zidx]);counts.lineDecode++;}
          let good=[];for(let t=1;t<q;t++)if(!bad[c].has(linepoint(f,z,v,t)))good.push(t);
          if(good.length>=m+1){let val=0;for(let i=0;i<=m;i++){let w=1;for(let j=0;j<=m;j++)if(i!==j)w=f.mul(w,f.mul(good[j],f.inv(good[i]^good[j])));val^=f.mul(w,y[good[i]]);}ok(val===truth[zidx]);counts.interpolation++;}
        }
      }
    }
  }
  for(let B=1;B<=10;B++)for(let M=1;M<=12;M++){let a=Array(B*M).fill(0),b=a.slice();for(let c=0;c<M;c++)b[c*B]=1;ok(a.reduce((s,v,i)=>s+(v!==b[i]),0)===M);counts.uncodedAmbiguity++;}
  return counts;
}
console.log(JSON.stringify(checker()));
