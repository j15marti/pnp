'use strict';
function check(){
  const count={guard:0,composition:0,replication:0};
  const evalLit=(l,b)=>l>0?((b>>(l-1))&1)!==0:((b>>(-l-1))&1)===0;
  const sat=(c,b)=>c.some(l=>evalLit(l,b));
  const guarded=(c,s,z)=>[[-z,s],[-z,-c[0]],[-s,c[0],z],[-z,c[1],c[2]]];
  function assert(x,k){if(!x)throw Error(k);count[k]++;}
  const lits=[-3,-2,-1,1,2,3],clauses=[];
  for(const a of lits)for(const b of lits)for(const c of lits)clauses.push([a,b,c]);
  for(const c of clauses)for(let x=0;x<8;x++){
    for(let s=0;s<2;s++){
      let valid=[];
      for(let z=0;z<2;z++){
        const b=x+(s<<3)+(z<<4);
        if(guarded(c,4,5).every(cl=>sat(cl,b)))valid.push(z);
      }
      const expected=s?(sat(c,x)?[Number(!evalLit(c[0],x))]:[]):[0];
      assert(JSON.stringify(valid)===JSON.stringify(expected),"guard");
    }
    assert(guarded(c,4,5).every(cl=>sat(cl,0)),"guard");
  }
  const small=clauses.filter(c=>c.every(l=>Math.abs(l)<=2));
  for(const a of small)for(const b of small){
    const f=[a,b],H=[[3],...guarded(a,3,4),...guarded(b,3,5)];
    let original=0,lifted=0;
    for(let x=0;x<4;x++)if(f.every(c=>sat(c,x)))original++;
    for(let x=0;x<32;x++)if(H.every(c=>sat(c,x)))lifted++;
    assert(original===lifted,"composition");
    assert(H.filter(c=>!sat(c,0)).length===1,"composition");
  }
  // Exact slice inequality for copy half (N=4, copies=2, other half=8).
  for(let mask=0;mask<65536;mask++){
    let e0=0,e1=0,total=0;
    for(let j=0;j<16;j++)if(mask&(1<<j)){total++;if(j<4)e0++;else if(j<8)e1++;}
    assert(2*Math.min(e0,e1)<=total,"replication");
    if(total<=1)assert(Math.min(e0,e1)===0,"replication");
  }
  return count;
}
console.log(JSON.stringify(check()));
