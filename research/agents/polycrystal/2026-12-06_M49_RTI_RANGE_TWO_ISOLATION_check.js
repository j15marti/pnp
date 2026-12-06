function checker(){
 const out={subsets:0,game_pairs:0,rare_controls:0,hash_families:0,hash_maps:0,hash_isolation_controls:0,pairwise_controls:0,zero_gate_maps:0,antichain_maps:0,nonconstant_antichain:0,free_not_controls:0,hit_controls:0};
 const assert=(c)=>{if(!c)throw Error("failed")};
 const pop=x=>{let s=0;while(x){x&=x-1;s++}return s};
 const enc=(x,n)=>(x<<n)|((1<<n)-1-x);
 for(let n=1;n<=3;n++){
  let d=1<<n, D=1<<(n+2); // actual feasible word is tag, n-bit x, and zero pad
  for(let S=0;S<(1<<d);S++){
   let F=new Set([0]);for(let x=0;x<d;x++)if((S>>x)&1)F.add(2*(d+x));
   let w=Math.max(...F), B=a=>F.has(a)?a:0;
   let R=(a,b)=>!F.has(b)|| (F.has(a)&&a>b); // all feasible tie masks zero
   let errors=0;for(let a=0;a<D;a++){assert(!R(a,B(a)));assert(B(B(a))===B(a));if(R(a,0))errors++;out.game_pairs++}
   assert(new Set(Array.from({length:D},(_,a)=>B(a))).size===1+pop(S));assert(errors===pop(S));out.subsets++;
   if(pop(S)<=1){assert(errors<=1);assert(w===0||F.has(w));out.rare_controls++}
  }
  for(let m=1;m<=n+1;m++){
   const hist=new Array(1<<d).fill(0), rowMask=(1<<(n+1))-1, count=2**((n+1)*m);
   for(let v=0;v<count;v++){let Z=0;for(let x=0;x<d;x++){let ok=true;for(let j=0;j<m;j++){let row=(v>>((n+1)*j))&rowMask;if((pop((row&(d-1))&x)^((row>>n)&1))&1){ok=false;break}}if(ok)Z|=1<<x}hist[Z]++;}
   out.hash_families++;out.hash_maps+=count;
   for(let x=0;x<d;x++)for(let y=x+1;y<d;y++){let both=0;for(let Z=0;Z<hist.length;Z++)if((Z&(1<<x))&&(Z&(1<<y)))both+=hist[Z];assert(both*(2**(2*m))===count);out.pairwise_controls++}
   for(let S=1;S<(1<<d);S++){let M=pop(S);if(m!==Math.ceil(Math.log2(M))+1)continue;let one=0;for(let Z=0;Z<hist.length;Z++)if(pop(Z&S)===1)one+=hist[Z];assert(one*16>=3*count);out.hash_isolation_controls++}
  }
 }
 for(let n=1;n<=2;n++){let w=2*n, choices=w+2, count=choices**w;for(let v=0;v<count;v++){let sel=[],a=v;for(let j=0;j<w;j++){sel.push(a%choices);a=Math.floor(a/choices)}let image=new Set;for(let x=0;x<(1<<w);x++){let y=0;for(let j=0;j<w;j++){let t=sel[j],b=t===0?0:t===1?1:(x>>(t-2))&1;y|=b<<j}image.add(y)}out.zero_gate_maps++;if([...image].every(y=>((y>>n)^(y&((1<<n)-1)))===((1<<n)-1))){out.antichain_maps++;if(image.size!==1)out.nonconstant_antichain++;assert(image.size===1)}}}
 for(let x=0;x<4;x++){let t=x>>1,y=enc(t,1);assert(y===1||y===2);assert(enc(y>>1,1)===y);out.free_not_controls++}
 for(let M=1;M<=25;M++)for(let s=0;s<=5;s++)for(let q=0;q<=M;q++){let C=2**s, k=Math.floor(M/C), rem=M%C;let hit=(C-rem)*Math.min(q,k)+rem*Math.min(q,k+1);assert(hit<=Math.min(M,C*q));assert(hit===Math.min(M,C*q));out.hit_controls++}
 return out;
}
console.log(JSON.stringify(checker(),null,2));
