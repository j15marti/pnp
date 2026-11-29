function check(){
 const pop=x=>x.toString(2).split("1").length-1;
 const R=[3,5,6,9,10,12], P=[[1,8],[8,4],[4,1]];
 let local=0,closures=0,words=0,terms=0;const gauges=[];
 function family(S,w){const set=new Set(S);let ok=[set.has(0),set.has((1<<w)-1),true,true,true,true];for(const a of S)for(const b of S){closures+=2;if(!set.has(a&b))ok[2]=false;if(!set.has(a|b))ok[3]=false;for(const c of S){closures+=2;if(!set.has((a&b)|(a&c)|(b&c)))ok[4]=false;if(!set.has(a^b^c))ok[5]=false;}}return ok}
 for(let m=0;m<16;m++)for(let v=0;v<16;v++)if((v&~m)===0){
  const S=R.filter(x=>(x&m)===v),free=[0,1,2,3].filter(i=>!(m>>i&1)),q=S.map(x=>free.reduce((a,j,i)=>a|((x>>j&1)<<i),0));
  local++;if(pop(m)<2){if(family(q,free.length).some(Boolean))throw Error("Schaefer obstruction");for(let g=0;g<1<<free.length;g++){const p=family(q.map(x=>x^g),free.length);if(p[2]||p[3])throw Error("renaming escape");}}
  if(pop(m)>=2&&S.length>2)throw Error("fiber");
 }
 for(let x=0;x<16;x++){const count=P.filter(([a,b])=>(x&a)===a&&!(x&b)).length;if(R.includes(x)&&count!==1)throw Error("local matching");}
 const results=[];
 for(let k=1;k<=4;k++){let counts=[0,0],valid=0,covered=0;for(let x=0;x<16**k;x++){words++;let ok=true,all=true,par=0;for(let j=0;j<k;j++){const b=(x>>(4*j))&15;ok&&=R.includes(b);all&&=P.some(([a,z])=>(b&a)===a&&!(b&z));par^=pop(b)%2;}if(ok){valid++;if(par===0)counts[0]++;if(par===1)counts[1]++;}if(!ok||all)covered++;}
 if(valid!==6**k||counts[0]!==6**k||counts[1]||covered!==16**k)throw Error("product");results.push({k,assignments:16**k,sat:counts[0],unsat:counts[1],lower:3**k,upper:3**k+8*k});
 }
 return {local,closures,words,results};
}
console.log(JSON.stringify(check(),null,2));
