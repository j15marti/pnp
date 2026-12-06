/* ASC-M49-RBR finite semantic controls; not asymptotic proof. */
function check(){
  const counts={parity_and_identity:0,bias:0,rank:0,anf:0,selector:0};
  const assert=(v)=>{if(!v)throw Error("assertion failed")};
  const pop=x=>{let n=0;while(x){x&=x-1;n++}return n};
  const dot=(x,y)=>pop(x&y)&1;
  for(let m=1;m<=5;m++)for(let v=1;v<(1<<m);v++){
    let fails=0;
    for(let r=0;r<(1<<m);r++)for(let s=0;s<(1<<m);s++){
      let g=dot(r,v),h=dot(s,v),a=r^((1^g)?s:0),out=dot(a,v);
      assert(out===(g|h));fails+=1-out;counts.parity_and_identity++;
    }
    assert(fails===(1<<(2*m-2)));
  }
  const mul=(x,y)=>{let z=0;while(y){if(y&1)z^=x;y>>=1;x<<=1;if(x&16)x^=19}return z};
  for(let m=1;m<=4;m++)for(let v=1;v<(1<<m);v++){
    let zero=0;
    for(let r=0;r<16;r++)for(let t=0;t<16;t++){
      let p=1,val=0;
      for(let i=0;i<m;i++){if(v>>i&1)val^=p;p=mul(p,r)}
      zero+=1-(mul(t,val)&1);counts.bias++;
    }
    assert(zero*8<=5*256);
  }
  const rank=(mat)=>{let a=mat.slice(),r=0;for(let j=0;j<16;j++){let i=a.findIndex((v,k)=>k>=r&&(v>>j&1));if(i<0)continue;[a[r],a[i]]=[a[i],a[r]];for(let k=r+1;k<a.length;k++)if(a[k]>>j&1)a[k]^=a[r];r++}return r};
  let seed=28791;
  const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed>>>16};
  for(let rep=0;rep<200;rep++){
    let m=3,k=1+rep%3,fs=Array.from({length:m},()=>{let l=rnd(),r=rnd();return Array.from({length:16},(_,x)=>l>>x&1?r:0)}),hs=Array.from({length:k},()=>rnd()&7);
    let gs=hs.map(h=>Array.from({length:16},(_,x)=>fs.reduce((a,f,i)=>a^((h>>i&1)?f[x]:0),0)));
    for(let i=0;i<m;i++){
      let a=Array.from({length:16},(_,x)=>{let out=0,prod=65535;for(let j=0;j<k;j++){if(hs[j]>>i&1)out^=prod;prod&=65535^gs[j][x]}return out});
      assert(rank(a)<=k*Math.pow(m+1,k-1));counts.rank++;
    }
    let lib=Array.from({length:3},()=>Array.from({length:16},()=>rnd()));
    let choice=Array.from({length:16},()=>Array.from({length:16},()=>rnd()%3));
    let d=new Set(choice.map(JSON.stringify)).size;
    let out=choice.map((row,x)=>row.reduce((a,s,y)=>a|(((lib[s][x]>>y)&1)<<y),0));
    assert(rank(out)<=d*lib.reduce((a,f)=>a+rank(f),0));counts.selector++;
  }
  for(let f=1;f<65536;f++){
    let a=Array.from({length:16},(_,i)=>(f>>i)&1);
    for(let j=0;j<4;j++)for(let i=0;i<16;i++)if(i>>j&1)a[i]^=a[i^(1<<j)];
    let d=Math.max(...a.map((v,i)=>v?pop(i):0));
    assert(pop(f)>=(1<<(4-d)));
    assert(Array.from({length:16},(_,i)=>i).some(i=>pop(i)<=d&&(f>>i&1)));
    counts.anf++;
  }
  return counts;
}
console.log(check());
