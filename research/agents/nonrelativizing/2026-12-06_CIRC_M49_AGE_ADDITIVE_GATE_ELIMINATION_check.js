const result=(function(){
  const cnt={affinePolicies:0,formulaAffineCases:0,fallback:0,quadraticSelectors:0,gateEliminations:0,replayChecks:0,rankSubspaces:0};
  const ok=(v,k)=>{if(!v)throw Error(k);cnt[k]++};
  const parity=x=>{let p=0;while(x){x&=x-1;p^=1}return p};
  const corner=(c,u,v)=>((u&v)^((c>>0)&1)^(((c>>1)&1)&u)^(((c>>2)&1)&v))===1;
  const aff=(mask,x)=>parity(mask&((x<<1)|1));
  for(let a=0;a<16;a++)for(let b=0;b<16;b++){
    let valid=true;for(let c=0;c<8;c++)valid&&=corner(c,aff(a,c),aff(b,c));
    ok(!valid,"affinePolicies");
  }
  for(let c=0;c<8;c++){const c0=c&1,c1=(c>>1)&1,c2=(c>>2)&1;ok(corner(c,1^c2,1^c0^c1^(c1&c2)),"quadraticSelectors")}
  const R=(phi,t,i,z,w)=>!t?w===0:((w&1)?((w>>2)&1)===z:(((w>>2)&1)===0&&((phi>>(((w>>1)&1)*2+i))&1)===1));
  for(let phi=0;phi<16;phi++){
    const yes=[0,1].some(a=>[0,1].every(i=>(phi>>(a*2+i))&1));
    let any=false;
    for(let w=0;w<8;w++){
      let valid=true;for(let t=0;t<2;t++)for(let i=0;i<2;i++)for(let z=0;z<2;z++)valid&&=R(phi,t,i,z,t*w);
      any||=valid;ok(!valid||yes,"formulaAffineCases");
    }
    if(any!==yes)throw Error("affine equivalence");
    for(let t=0;t<2;t++)for(let i=0;i<2;i++)for(let z=0;z<2;z++)ok(R(phi,t,i,z,t|(t*z<<2)),"fallback");
  }
  const bit=j=>1n<<BigInt(j);
  const pbig=x=>{let p=0;while(x){x&=x-1n;p^=1}return p};
  function val(C,x){let v=1n|(BigInt(x)<<1n);for(let j=0;j<C.g.length;j++){let [a,b]=C.g[j];if(pbig(a&v)&pbig(b&v))v|=bit(C.N+j+1)}return {v,o:C.o.map(a=>pbig(a&v))}}
  function elim(C,act){
    let idx=-1,op=0n;
    for(let j=0;j<C.g.length;j++){for(const a of C.g[j])if(a&act){idx=j;op=a;break}if(idx>=0)break}
    if(idx<0)throw Error("no active gate");
    const p=(op&act)&-(op&act), rem=op^p, kill=bit(C.N+idx+1);
    const sub=a=>((a&p)?(a^p^rem):a)&~kill;
    const next={N:C.N,g:C.g.map((ab,j)=>j===idx?[0n,0n]:ab.map(sub)),o:C.o.map(sub)};
    return {next,p,rem,idx};
  }
  for(let table=0;table<16;table++)for(let k=1;k<=3;k++)for(let extra=0;extra<2;extra++){
    const N=2+3*k,C={N,g:[],o:[]};
    const x=bit(1),y=bit(2);
    const gate=(a,b)=>{C.g.push([a,b]);return bit(N+C.g.length)};
    const an0=table&1,anx=an0^((table>>1)&1),any=an0^((table>>2)&1),anxy=parity(table);
    let w=BigInt(an0)^(anx?x:0n)^(any?y:0n);
    if(extra)gate(bit(3)^bit(3+3*(k-1))^x,bit(4)^y);
    if(anxy)w^=gate(x,y);C.o.push(w);
    for(let j=0;j<k;j++){let a=bit(3+3*j),b=bit(4+3*j),c=bit(5+3*j);let g=gate(b,c);C.o.push(1n^c,1n^a^b^g)}
    let cur=C,active=((1n<<BigInt(N+1))-1n)&~7n;
    for(let step=0;step<k;step++){
      const {next,p,rem,idx}=elim(cur,active);active&=~p;ok(idx>=0,"gateEliminations");
      for(let a=0;a<(1<<N);a++){
        const input=BigInt(a)<<1n;if((input&p)!==0n)continue;
        const nv=val(next,a);const pivot=pbig(rem&nv.v);const oldX=a|Number(p>>1n)*pivot;
        const ov=val(cur,oldX);
        ok(nv.o.every((v,i)=>v===ov.o[i]),"replayChecks");
      }
      cur=next;
    }
    for(let a=0;a<4;a++)ok(val(cur,a).o[0]===((table>>a)&1),"replayChecks");
  }
  const B=(a,b)=>(((a&1)&((b>>1)&1))^(((a>>1)&1)&(b&1))^(((a>>2)&1)&((b>>3)&1))^(((a>>3)&1)&((b>>2)&1)));
  const spans=new Set(["0"]);for(let i=1;i<16;i++)for(const s of [...spans]){const v=s.split(",").map(Number);spans.add([...new Set([...v,...v.map(x=>x^i)])].sort((a,b)=>a-b).join(","))}
  for(const s of spans){const v=s.split(",").map(Number);if(v.every(a=>v.every(b=>!B(a,b))))ok(v.length<=4,"rankSubspaces");}
  return cnt;
})();
console.log(JSON.stringify(result));
