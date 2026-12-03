const check = function check(){
  let relations=0, rows=0, repairs=0, safe=0, unsafe=0, gateChecks=0, gateOld=0, gateNew=0, equalityChecks=0, distanceChecks=0;
  const assert=(v,m)=>{if(!v)throw Error(m)};
  for(let mask=0;mask<65536;mask++){
    const R=(x,y)=>(mask>>(4*x+y))&1;
    let all=true;
    for(let x=0;x<4;x++){
      const old=(z,y)=>!z||!!R(x,y);
      const next=(z,y)=>z===1&&old(z,y);
      const target=[0,1,2,3].some(y=>next(1,y));
      const expected=[0,1,2,3].some(y=>R(x,y));
      assert(old(0,0)&&target===expected,"projection");
      all&&=target; rows++;
      if(target){
        const high=[0,1].some(y=>next(1,y))?0:1;
        const y=2*high+(next(1,2*high)?0:1);
        assert(next(1,y),"self reduction");
        for(let z=0;z<2;z++)for(let w=0;w<4;w++)if(old(z,w)){assert(next(1,y),"repair");repairs++;}
      }else{
        assert(![0,1,2,3].some(y=>next(1,y)),"no repair");
      }
    }
    if(all)safe++;else unsafe++;
    relations++;
  }
  // z=1 forces g=C(x1,x2), and z=0 admits a fixed all-zero old witness.
  for(let table=0;table<16;table++){
    const clauses=[];
    for(let x=0;x<4;x++){
      const g=1-((table>>x)&1);
      const vals=[x&1,(x>>1)&1,g];
      const ls=vals.map((v,i)=>v?-(i+1):i+1);
      const u=5+x;
      clauses.push([-4,ls[0],u],[-u,ls[1],ls[2]]);
    }
    const sat=(a)=>clauses.every(cl=>cl.some(l=>a[Math.abs(l)]===+(l>0)));
    for(let x=0;x<4;x++){
      const a=[0,x&1,(x>>1)&1,0,0,0,0,0,0];
      assert(sat(a),"old fixed witness");gateOld++;
      let seen=0;
      for(let y=0;y<32;y++){
        a[3]=y&1;a[4]=1;for(let j=0;j<4;j++)a[5+j]=(y>>(j+1))&1;
        if(sat(a)){assert(a[3]===((table>>x)&1),"forced output");seen++;gateNew++;}
        gateChecks++;
      }
      assert(seen>0,"total");
    }
  }
  for(let m=2;m<=12;m++){
    const max=(1<<m)-1;
    const satisfying=[];
    for(let a=0;a<=max;a++){
      let eq=true;
      for(let i=1;i<m;i++)eq&&=((a>>i)&1)===(a&1);
      assert(eq===(a===0||a===max),"equality");
      if(eq)satisfying.push(a);
      equalityChecks++;
    }
    assert(satisfying.length===2,"two components");
    const popcount=x=>{let n=0;while(x){x&=x-1;n++;}return n};
    for(let r=1;r<m;r++){
      assert(popcount(satisfying[0]^satisfying[1])>r,"local repair impossible");distanceChecks++;
    }
  }
  assert(safe===15**4,"safe count");
  return {relations,rows,repairs,safe,unsafe,gateChecks,gateOld,gateNew,equalityChecks,distanceChecks,failures:0};
};
console.log(JSON.stringify(check(), null, 2));
