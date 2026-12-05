function checker(){
 let seed=0x7f4a7c15;function rnd(n){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n}
 const pc=x=>{let n=0;while(x){x&=x-1;n++}return n};
 const choose=(n,k)=>{let v=1;for(let i=1;i<=k;i++)v=v*(n-i+1)/i;return Math.round(v)};
 let checks={fibers:0,subset:0,union:0,quantified:0,product:0};
 function ok(b,k){if(!b)throw Error(k);checks[k]++}
 function merge(v,c,mask,D,L){let y=0,j=0,k=0,b=(1<<L)-1;for(let i=0;i<D;i++)y|=(((mask>>i)&1)?((v>>(L*j++))&b):((c>>(L*k++))&b))<<(L*i);return y}
 for(let D of [2,3])for(let L of [5,6])for(let B of [1,2,4]){
 let total=1<<(D*L), bad=new Uint8Array(total);
 for(let mask=1;mask<(1<<D);mask++){
  let j=pc(mask), r=Math.max(0,j*L-Math.ceil(Math.log2(B))-Math.ceil(Math.log2(choose(D,j)))-Math.ceil(Math.log2(2*D)));
  if(!r)continue;
  let nc=1<<((D-j)*L), nv=1<<(j*L), E=(1<<r)-1, sub=0;
  for(let c=0;c<nc;c++){
   let hit=new Set();
   for(let a=0;a<E;a++){
    let size=rnd(B+3), list=new Set();for(let q=0;q<size;q++)list.add(rnd(nv));
    if(list.size<=B)for(let v of list)hit.add(v)
   }
   ok(hit.size<=Math.min(nv,E*B),"fibers");
   sub+=hit.size;
   for(let v of hit)bad[merge(v,c,mask,D,L)]=1
  }
  ok(sub<=nc*E*B && sub*2*D*choose(D,j)<=total,"subset")
 }
 let nbad=bad.reduce((a,b)=>a+b,0);ok(nbad<=total/2,"union");
 }
 for(let t=0;t<1000;t++){
  let M=Array.from({length:4},()=>Array.from({length:2},()=>Array.from({length:2},()=>rnd(2))));
  let acc=M.map(x=>x.some(row=>row.every(Boolean)));
  for(let B=1;B<=3;B++){
   let big=false;
   for(let mask=1;mask<16;mask++)if(pc(mask)==B+1){
    let ids=[0,1,2,3].filter(i=>(mask>>i)&1);
    for(let ws=0;ws<(1<<ids.length);ws++){
     let all=true;for(let us=0;us<(1<<ids.length);us++)if(!ids.every((v,i)=>M[v][(ws>>i)&1][(us>>i)&1])){all=false;break}
     if(all)big=true
    }
   }
   ok(big===acc.filter(Boolean).length>B,"quantified")
  }
  let lists=Array.from({length:3},()=>Array.from({length:4},(_,i)=>i).filter(()=>rnd(2)));
  let tuples=new Set();for(let a of lists[0])for(let b of lists[1])for(let c of lists[2])tuples.add(`${a},${b},${c}`);
  ok(tuples.size===lists.reduce((a,b)=>a*b.length,1),"product")
 }
 return checks
}
console.log(JSON.stringify(checker()));
