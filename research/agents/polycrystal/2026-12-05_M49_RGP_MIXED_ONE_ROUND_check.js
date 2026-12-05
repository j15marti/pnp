function check(){
  let matrices=0,yes=0,no=0,middle=0,listChecks=0,cnfChecks=0,flattenChecks=0;
  const det=a=>a.length===1?a[0][0]:a[0].reduce((s,v,i)=>s+(i%2?-1:1)*v*det(a.slice(1).map(r=>r.filter((_,j)=>i!==j))),0);
  function value(A){
    let best=[0,1];
    const eqs=Array.from({length:3},(_,i)=>[...Array.from({length:3},(_,j)=>+(i===j)),0]);
    for(let j=0;j<3;j++)eqs.push([A[0][j],A[1][j],A[2][j],-1]);
    for(let i=0;i<6;i++)for(let j=i+1;j<6;j++)for(let k=j+1;k<6;k++){
      const M=[[1,1,1,0],eqs[i],eqs[j],eqs[k]];
      let d=det(M);if(!d)continue;
      const p=[0,1,2,3].map(c=>det(M.map((row,r)=>row.map((v,h)=>h===c?+(r===0):v))));
      if(d<0){d=-d;for(let c=0;c<4;c++)p[c]=-p[c];}
      if(p.slice(0,3).some(v=>v<0))continue;
      if([0,1,2].some(b=>p[0]*A[0][b]+p[1]*A[1][b]+p[2]*A[2][b]<p[3]))continue;
      if(p[3]*best[1]>best[0]*d)best=[p[3],d];
    }
    return best;
  }
  for(let bits=0;bits<512;bits++){
    const A=Array.from({length:3},(_,i)=>Array.from({length:3},(_,j)=>(bits>>(3*i+j))&1));
    const [a,b]=value(A);let max=0;
    const L=24;
    for(let i=0;i<=L;i++)for(let j=0;j<=L-i;j++){
      let k=L-i-j, v=Math.min(...[0,1,2].map(c=>i*A[0][c]+j*A[1][c]+k*A[2][c]));
      max=Math.max(v,max);listChecks++;
    }
    if(max*b>a*L)throw Error("list exceeds minimax");
    if(3*a>=2*b){yes++;if(max<14)throw Error("missing high-margin list");}
    else if(3*a<=b){no++;if(max>8)throw Error("false high-margin list");}
    else middle++;
    matrices++;
  }
  const pop=x=>{let n=0;while(x){x&=x-1;n++;}return n;};
  // Majority in CNF: every subset of k-t+1 outcomes has a true outcome.
  for(let k=1;k<=9;k++)for(let t=1;t<=k;t++){
    const clauses=Array.from({length:(1<<k)-1},(_,i)=>i+1).filter(m=>pop(m)===k-t+1);
    for(let x=0;x<(1<<k);x++){if(clauses.every(m=>!!(m&x))!==(pop(x)>=t))throw Error("majority CNF");cnfChecks++;}
  }
  // Each of five outcomes is represented by a DNF of all accepting two-bit rows.
  // Flatten the majority CNF's ORs with the outcome DNFs and check pointwise.
  for(let x=0;x<16;x++)for(let seed=0;seed<256;seed++){
    const terms=Array.from({length:5},(_,i)=>{
      let a=i%4,b=(i+1+(seed&1))%4;
      if(a===b)b=(b+1)%4;
      let tab=(seed>>(i%5))&15;
      return Array.from({length:4},(_,j)=>j).filter(j=>(tab>>j)&1).map(j=>[a,b,j]);
    });
    const holds=t=>(((x>>t[0])&1)|(((x>>t[1])&1)<<1))===t[2];
    const clauses=Array.from({length:31},(_,i)=>i+1).filter(m=>pop(m)===3);
    const direct=terms.filter(ts=>ts.some(holds)).length>=3;
    const flat=clauses.every(m=>terms.filter((_,i)=>(m>>i)&1).flat().some(holds));
    if(direct!==flat)throw Error("flattened majority");flattenChecks++;
  }
  return {matrices,yes,no,middle,listChecks,cnfChecks,flattenChecks};
}
console.log(JSON.stringify(check(),null,2));
