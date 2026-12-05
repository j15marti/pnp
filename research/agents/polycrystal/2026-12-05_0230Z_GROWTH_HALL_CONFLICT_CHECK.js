// Independent finite regression, run with node.
function checker(){
  let seed=892341;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n;};
  let checks=0, hall=0;
  for(let n=3;n<=7;n++)for(let rep=0;rep<80;rep++){
    let s=Array.from({length:n},()=>rnd(2)?1:-1),cs=[];
    for(let a=0;a<n;a++){let z=[];for(let b=0;b<n;b++)if(a!==b)z.push(b);let b=z.splice(rnd(z.length),1)[0],c=z[rnd(z.length)];cs.push([a,b,c]);}
    const valid=v=>cs.every(([a,b,c])=>s[a]*(v[a]-v[b])>0||s[a]*(v[a]-v[c])>0);
    let ref=false;for(let mask=0;mask<3**n;mask++){let m=mask,v=[];for(let a=0;a<n;a++){v.push(1+m%3);m=Math.floor(m/3);}if(valid(v)){ref=true;break;}}
    let B=[],H=[];
    for(let [a,b,c] of cs){let o=[b,c].filter(z=>s[z]!==s[a]);if(o.length===0)B.push([a+1],[-b-1,-c-1]);else if(o.length===1)B.push([a+1,o[0]+1]);else H.push([a+1,b+1,c+1]);}
    const ix=l=>l>0?l-1:n-l-1;let R=Array.from({length:2*n},(_,i)=>Array.from({length:2*n},(_,j)=>i===j));
    for(let cl of B){let a=cl[0],b=cl[cl.length-1];R[ix(-a)][ix(b)]=R[ix(-b)][ix(a)]=true;}
    for(let k=0;k<2*n;k++)for(let i=0;i<2*n;i++)for(let j=0;j<2*n;j++)R[i][j]||=R[i][k]&&R[k][j];
    let ok=!s.some((_,i)=>R[ix(i+1)][ix(-i-1)]&&R[ix(-i-1)][ix(i+1)]);
    const choose=(i,S)=>i===H.length||H[i].some(l=>!R[ix(l)][ix(-l)]&&S.every(t=>!R[ix(l)][ix(-t)])&&choose(i+1,[...S,l]));
    let got=ok&&choose(0,[]);if(got!==ref)throw Error("numerical discrepancy");checks++;
  }
  for(let mask=0;mask<512;mask++){
    let rows=Array.from({length:3},(_,i)=>[0,1,2].filter(j=>(mask>>(3*i+j))&1));
    const mat=(i,used)=>i===3||rows[i].some(j=>!(used&(1<<j))&&mat(i+1,used|(1<<j)));
    let bad=false;for(let A=1;A<8;A++){let u=new Set(),k=0;for(let i=0;i<3;i++)if(A&(1<<i)){k++;rows[i].forEach(j=>u.add(j));}bad||=u.size<k;}
    if(mat(0,0)===bad)throw Error("Hall discrepancy");hall++;
  }
  return {numerical:checks,hall,discrepancies:0};
}
console.log(JSON.stringify(checker()));
