// HVA-1: exact finite tests, Node.js, no dependencies.
function run(){
  function pop(a){let k=0;for(;a;a&=a-1)k++;return k;}
  function helly(R,U){let h=0;const J=R.length;
    const intersections=Array(1<<J).fill(0n);intersections[0]=U;
    for(let mask=1;mask<(1<<J);mask++){let b=mask&-mask;intersections[mask]=intersections[mask^b]&R[31-Math.clz32(b)];}
    for(let mask=1;mask<(1<<J);mask++)if(intersections[mask]===0n){let minimal=true;
      for(let t=mask;t;t&=t-1)if(intersections[mask^(t&-t)]===0n){minimal=false;break;}
      if(minimal)h=Math.max(h,pop(mask));}
    return h;
  }
  function family(nx,ny,D,phi){let n=nx+ny+D,J=2*nx+D+1;let R=Array(J).fill(0n),U=0n;
    for(let a=0;a<(1<<n);a++){let bit=1n<<BigInt(a);U|=bit;
      const x=a&((1<<nx)-1),y=(a>>nx)&((1<<ny)-1),z=a>>(nx+ny);
      for(let i=0;i<nx;i++)R[2*i+((x>>i)&1)]|=bit;
      for(let i=0;i<D;i++)if(!((z>>i)&1))R[2*nx+i]|=bit;
      if(z||!((phi>>(x*(1<<ny)+y))&1))R[J-1]|=bit;
    }return {R,U,n};}
  function trueQ(nx,ny,phi){for(let x=0;x<(1<<nx);x++){let good=true;for(let y=0;y<(1<<ny);y++)if(!((phi>>(x*(1<<ny)+y))&1)){good=false;break;}if(good)return x;}return -1;}
  function cell(n,mask,value){let U=0n;for(let a=0;a<(1<<n);a++)if((a&mask)===value)U|=1n<<BigInt(a);return U;}
  const out={gapCases:0,positiveCases:0,negativeCases:0,guardCells:0,sharpCells:0,discrepancies:0};
  function check(ok,msg){if(!ok){out.discrepancies++;throw Error(msg);}}
  for(const [nx,ny] of [[1,1],[1,2],[2,1]])for(let phi=0;phi<(1<<(1<<(nx+ny)));phi++)for(let D=2;D<=4;D++){
    let {R,U}=family(nx,ny,D,phi),q=trueQ(nx,ny,phi),H=helly(R,U);out.gapCases++;
    if(q>=0){out.positiveCases++;check(H>=D+1,"gap positive");}
    else{out.negativeCases++;check(H===2,"gap negative");}
  }
  for(let phi=0;phi<16;phi++)for(let D=2;D<=4;D++){
    let {R,n}=family(1,1,D,phi),x=trueQ(1,1,phi);if(x<0)continue;
    let a=x; // y=0,z=0, all cells containing this assignment
    for(let mask=0;mask<(1<<n);mask++){let H=helly(R,cell(n,mask,a&mask));let dZ=pop(mask>>2);out.guardCells++;check(H>=D-dZ+1,"coordinate guard bound");}
  }
  for(let D=1;D<=6;D++){
    let R=Array(D+1).fill(0n),U=0n;for(let a=0;a<(1<<D);a++){let b=1n<<BigInt(a);U|=b;for(let i=0;i<D;i++)if(!((a>>i)&1))R[i]|=b;if(a)R[D]|=b;}
    for(let mask=0;mask<(1<<D);mask++){
      let maxH=0;for(let val=mask;;val=(val-1)&mask){let H=helly(R,cell(D,mask,val));maxH=Math.max(maxH,H);out.sharpCells++;if(!val)break;}
      check(maxH===D-pop(mask)+1,"sharp coordinate formula");
    }
  }
  return out;
}
console.log(JSON.stringify(run(),null,2));
