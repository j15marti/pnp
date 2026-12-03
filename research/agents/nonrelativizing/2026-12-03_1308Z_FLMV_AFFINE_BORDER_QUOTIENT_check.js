"use strict";
// Finite semantics regression, not a streamed resource benchmark.
function run() {
  let seed=0x9e3779b9;
  function rand(){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed>>>0;}
  const bit=(x,i)=>(x>>>i)&1;
  function parity(x){let b=0;while(x){b^=1;x&=x-1;}return b;}
  function rank(rows,n){const a=rows.slice();let r=0;for(let j=n-1;j>=0;j--){let p=a.findIndex((x,i)=>i>=r&&bit(x,j));if(p<0)continue;[a[r],a[p]]=[a[p],a[r]];for(let i=r+1;i<a.length;i++)if(bit(a[i],j))a[i]^=a[r];r++;}return r;}
  function affine(rows,rhs,owners){const n=owners.length,a=rows.map((x,i)=>x|(rhs[i]<<n)),piv=[];let r=0;for(let j=n-1;j>=0;j--){let p=a.findIndex((x,i)=>i>=r&&bit(x,j));if(p<0)continue;[a[r],a[p]]=[a[p],a[r]];for(let i=r+1;i<a.length;i++)if(bit(a[i],j))a[i]^=a[r];piv.push([j,a[r]]);r++;}
    if(a.slice(r).some(x=>bit(x,n))||piv.some(([j])=>owners[j]===0))return null;
    const free=owners.map((_,i)=>i).filter(i=>!piv.some(([j])=>i===j));
    const expand=f=>{let x=0;free.forEach((j,i)=>x|=bit(f,i)<<j);for(const [j,row] of piv.slice().reverse())x|=(bit(row,n)^parity((row&((1<<n)-1))&x))<<j;return x;};
    return {free,expand,r};
  }
  function observe(rows,x){return rows.reduce((a,row,i)=>a|(parity(row&x)<<i),0);}
  function game(owners,payoff){let leaves=0;function visit(i,x){if(i===owners.length){leaves++;return !!payoff(x);}const a=visit(i+1,x),b=visit(i+1,x|(1<<i));return owners[i]?a||b:a&&b;}return [visit(0,0),leaves];}
  function quotient(rows,n){const cols=Array.from({length:n},(_,i)=>observe(rows,1<<i));const keep=[];let d=0;for(let i=n-1;i>=0;i--){const nr=rank(keep.map(j=>cols[j]).concat(cols[i]),rows.length);if(nr>d){keep.push(i);d=nr;}}keep.reverse();return keep;}
  let tested=0,early=0,second=0,rankChecks=0,leaves=0,positive=0,pointChecks=0;
  for(let iter=0;iter<16000;iter++){
    const n=1+rand()%8,mask=(1<<n)-1;
    const groups=Array.from({length:n},(_,i)=>i%3),owners=Array.from({length:n},()=>iter%4===0?1:rand()%2);
    const H0=Array.from({length:rand()%6},()=>{const g=rand()%3;return (rand()&mask)&groups.reduce((a,x,i)=>a|((x===g?1:0)<<i),0);});
    const H1=Array.from({length:rand()%5},()=>rand()&mask), B=Array.from({length:rand()%5},()=>rand()&mask);
    const witness=rand()&mask;
    const c0=H0.map(x=>iter%3?parity(x&witness):rand()%2),c1=H1.map(x=>iter%3?parity(x&witness):rand()%2);
    const cb=c0.reduce((a,x,i)=>a|(x<<i),0),cc=c1.reduce((a,x,i)=>a|(x<<i),0);
    const table=Array.from({length:1<<B.length},()=>rand()%2);
    const orig=game(owners,x=>observe(H0,x)===cb&&observe(H1,x)===cc&&table[observe(B,x)])[0];
    const f=affine(H0,c0,owners);let out=false;
    const q=rank(H0.concat(H1,B),n)-rank(H0.concat(H1),n);
    if(!f){early++;}
    else{
      const M=H1.concat(B),base=observe(M,f.expand(0));
      const cols=f.free.map((_,j)=>observe(M,f.expand(1<<j))^base);
      const C=M.map((_,i)=>cols.reduce((a,x,j)=>a|(bit(x,i)<<j),0));
      const ell=rank(C,f.free.length),r1=rank(C.slice(0,H1.length),f.free.length);
      if(ell!==rank(H0.concat(M),n)-rank(H0,n)||ell-r1!==q)throw Error("rank");
      rankChecks++;
      for(let x=0;x<(1<<f.free.length);x++){if((observe(C,x)^base)!==observe(M,f.expand(x)))throw Error("point");pointChecks++;}
      const keep=quotient(C,f.free.length);
      if(keep.length!==ell)throw Error("quotient rank");
      const R=C.map(row=>keep.reduce((a,j,i)=>a|(bit(row,j)<<i),0));
      const own=keep.map(i=>owners[f.free[i]]);
      const b1=c1.map((x,i)=>x^bit(base,i));
      const g=affine(R.slice(0,H1.length),b1,own);
      if(!g){second++;}
      else{if(g.free.length!==q)throw Error("residual count");
        const result=game(g.free.map(i=>own[i]),x=>table[observe(R.slice(H1.length),g.expand(x))^(base>>>H1.length)]);
        out=result[0];leaves+=result[1];if(result[1]!==2**q)throw Error("leaves");
      }
    }
    if(orig!==out)throw Error("game "+iter);
    tested++;if(orig)positive++;
  }
  // Adversarial: arbitrary one-row separator joins all disjoint equality grains.
  // Existential last copies make every local equality causal; one global affine row
  // fixes one free parity; another independent observable leaves exactly one bit.
  for(let m=2;m<=10;m++){
    const H0=Array.from({length:m},(_,i)=>(1<<i)|(1<<(m+i)));
    const H1=[(1<<m)-1],B=[1];
    if(rank(H0.concat(H1,B),2*m)-rank(H0.concat(H1),2*m)!==1)throw Error("grain");
  }
  return {tested,early,second,rankChecks,pointChecks,leaves,positive,grainCases:9,discrepancies:0};
}
console.log(JSON.stringify(run(),null,2));
