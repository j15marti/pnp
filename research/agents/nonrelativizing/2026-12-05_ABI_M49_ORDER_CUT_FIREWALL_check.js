function check(){
 const counts={sourcePairs:0,rankChecks:0,coordinateWitnesses:0,translationChecks:0,degreeChecks:0,cutRanks:0,offsetChecks:0,rectangleChecks:0,gameChecks:0};
 const ok=(v,m)=>{if(!v)throw Error(m)};
 const parity=x=>{let p=0;while(x){p^=1;x&=x-1;}return p};
 const mul=(u,v)=>{let p=0;for(let i=0;v;v>>>=1,i++)if(v&1)p^=u<<i;return p};
 const rank=(rows)=>{let a=[...rows],r=0;for(let j=0;j<30;j++){let t=a.findIndex((x,i)=>i>=r&&((x>>>j)&1));if(t<0)continue;[a[t],a[r]]=[a[r],a[t]];for(let i=r+1;i<a.length;i++)if((a[i]>>>j)&1)a[i]^=a[r];r++;}return r;};
 for(let d=2;d<=8;d++){
  const D=1<<d,m=2*d-1,mid=d-1,mask=D-1;
  const g=y=>parity(y)^((y>>>mid)&1)^Number(y===0);
  const rows=Array.from({length:d},(_,i)=>mask^(1<<(d-1-i)));
  const r=rank(rows);ok(r===d-(d%2),"rank");counts.rankChecks++;
  let ones=0,attainable=new Set();
  for(let u=0;u<D;u++)for(let v=0;v<D;v++){
    let y=mul(u,v),acc=0;for(let i=0;i<d;i++)acc^=((u>>>i)&1)*((v>>>(d-1-i))&1);
    let pred=(parity(u)&parity(v))^acc^Number(u===0||v===0);
    ok(g(y)===pred,"scan");ones+=pred;attainable.add(y);counts.sourcePairs++;
    if(d<=4){for(let i=0;i<m;i++){const ybit=(y>>>i)&1;let pos=g(y)===1;const R=(z,j,c)=>pos?Number(((z>>>j)&1)===((y>>>j)&1)&&i===0):Number(c!==ybit);
      if(pos){ok(Array.from({length:m},(_,j)=>R(y,j,0)).every(Boolean)===(i===0),"positive");if(i===0)for(let j=0;j<m;j++)ok(R(y^(1<<j),j,0)===0,"unique");}
      else for(let j=0;j<m;j++){ok(R(0,j,ybit)===0&&R(0,j,1-ybit)===1,"negative");}
      counts.gameChecks++;
    }}
  }
  ok(ones===(D*D-D*D/(2**r))/2+2*D-1,"bias");
  for(let i=0;i<m;i++){
   let a=0,b=1<<i;if(i!==mid){let j=i<m-1?i+1:i-1;a=1<<j;b=a^(1<<i);}
   ok(attainable.has(a)&&attainable.has(b)&&g(a)!==g(b),"sensitivity");counts.coordinateWitnesses++;
  }
  for(let h=1;h<D;h++){let seen=0;for(let x=0;x<D;x++){seen|=1<<(g(x)^g(x^h));counts.translationChecks++;}ok(seen===3,"period");}
  let top=0;for(let x=0;x<(1<<m);x++){top^=g(x);counts.degreeChecks++;}ok(top===1,"degree");
 }
 for(let d=4;d<=24;d++)for(let k=1;k<=Math.floor(d/4);k++){
  const A=[],B=[];for(let i=0;i<d;i++){(i>=k?A:B).push(i);(i<k?A:B).push(d+i);}
  const cross=(i,j,all)=>{if((i<d)===(j<d))return 0;let u=i<d?i:j,v=(i<d?j:i)-d;return Number(u+v===d-1)^Number(all)};
  const mat=all=>A.map(i=>B.reduce((m,j,l)=>m|(cross(i,j,all)<<l),0));
  ok(rank(mat(false))===d-2*k,"anti-diagonal cut");
  ok(rank(mat(true))>=d-2*k-2,"cross rank");counts.cutRanks++;
 }
 for(let d=8;d<=100;d++)for(let w=1;w<=8;w++)if(d%w===0)for(let p=1;p<=4;p++){
  let times=new Set();let n=0;for(let k=w;k<=d/4;k+=w)for(let j=0;j<p;j++){for(let z of [2*d*j+k,2*d*j+d+k]){ok(!times.has(z),"cut overlap");times.add(z);n++;}}
  ok(n===2*p*Math.floor(d/(4*w)),"cut multiplicity");counts.offsetChecks++;
 }
 // Exhaustive small rectangular bilinear correlation, with local row/column phase masks.
 for(let d=2;d<=3;d++){let D=1<<d,mask=D-1,rows=Array.from({length:d},(_,i)=>mask^(1<<(d-1-i))),r=rank(rows);
  const H=(u,v)=>{let b=0;for(let i=0;i<d;i++)if((u>>>i)&1)b^=parity(rows[i]&v);return b?-1:1;};
  for(let a=1;a<(1<<D);a++)for(let b=1;b<(1<<D);b++){let s=0,na=0,nb=0;for(let u=0;u<D;u++)if((a>>>u)&1){na++;for(let v=0;v<D;v++)if((b>>>v)&1)s+=H(u,v);}for(let v=0;v<D;v++)nb+=(b>>>v)&1;ok(s*s<=2**(2*d-r)*na*nb+1e-8,"rectangle");counts.rectangleChecks++;}
 }
 return counts;
}
console.log(JSON.stringify(check(), null, 2));
