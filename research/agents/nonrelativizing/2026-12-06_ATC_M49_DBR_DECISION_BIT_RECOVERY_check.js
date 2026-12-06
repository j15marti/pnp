function check(){
 let counts={ball:0,local:0,circuits:0,ips:0,adaptive:0};
 const assert=(b)=>{if(!b)throw Error("assertion failure")};
 function choose(n,k){let c=1n;for(let i=1;i<=k;i++)c=c*BigInt(n-i+1)/BigInt(i);return c}
 for(let n=8;n<=12;n++){let L=2**n,W=L/8;let ball=0n,c=1n;for(let k=0;k<=L/4;k++){if(k)c=c*BigInt(L-k+1)/BigInt(k);ball+=c}assert((1n<<BigInt(W+1))*ball<choose(L,L/2));counts.ball++}
 const evalGate=(op,x,y)=>op===0?x&y:op===1?x|y:1^x;
 for(let op=0;op<3;op++){let ar=op===2?2:3;for(let z=0;z<(1<<ar);z++){let x=z&1,y=op===2?0:(z>>1)&1,o=(z>>(ar-1))&1;let violations=0;for(let a=0;a<(1<<ar);a++){let ax=a&1,ay=op===2?0:(a>>1)&1,ao=(a>>(ar-1))&1;if(ao!==evalGate(op,ax,ay)&&a===z)violations++}assert(violations===(o^evalGate(op,x,y)));counts.local++}}
 // Each toy circuit has two fixed inputs and three gates. 0=AND, 1=OR, 2=NOT.
 // Check CNF-equivalent gate relations, unique extension, and the IPS recursion
 // using polynomial evaluations over GF(2) on every possible Boolean assignment.
 for(let a=0;a<4;a++)for(let b=0;b<9;b++)for(let c=0;c<16;c++)for(let op=0;op<27;op++){
  let ops=[op%3,Math.floor(op/3)%3,Math.floor(op/9)], pairs=[[a%2,Math.floor(a/2)],[b%3,Math.floor(b/3)],[c%4,Math.floor(c/4)]];
  for(let input=0;input<4;input++){
   let v=[input&1,(input>>1)&1];for(let j=0;j<3;j++)v.push(evalGate(ops[j],v[pairs[j][0]],v[pairs[j][1]]));
   let sat=[0,0];
   for(let z=0;z<32;z++){let x=Array.from({length:5},(_,j)=>(z>>j)&1);let gs=[x[0]^v[0],x[1]^v[1]];let rs=gs.slice();
    for(let j=0;j<3;j++){let [u,w]=pairs[j],g=x[j+2]^evalGate(ops[j],x[u],x[w]);gs.push(g);let rr=ops[j]===0?(rs[u]&x[w])^(v[u]&rs[w]):ops[j]===1?rs[u]^rs[w]^(rs[u]&x[w])^(v[u]&rs[w]):rs[u];rs.push(g^rr);assert(rs[j+2]===(x[j+2]^v[j+2]));counts.ips++}
    if(gs.every(g=>g===0))sat[x[4]]++;
    let wrong=1^v[4];assert(((x[4]^wrong)^rs[4])===1);counts.ips++;
   }
   assert(sat[v[4]]===1&&sat[1^v[4]]===0);counts.circuits++;
  }
 }
 // All 3-step adaptive event trees with probability either 1/4 or 1/2 at each node.
 for(let mask=0;mask<128;mask++){let mean=0,low=0;function walk(j,idx,k,pr){if(j===3){mean+=k*pr;if(k===0)low+=pr;return}let p=(mask>>idx)&1?.5:.25;walk(j+1,2*idx+1,k,pr*(1-p));walk(j+1,2*idx+2,k+1,pr*p)}walk(0,0,0,1);assert(mean>=.75&&low<=.75**3);counts.adaptive++}
 return counts;
}
console.log(JSON.stringify(check()));
