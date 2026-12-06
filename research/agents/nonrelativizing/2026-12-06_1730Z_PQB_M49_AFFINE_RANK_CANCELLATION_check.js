function checker(){
"use strict";
let seed=0x9e3779b9;
function rng(){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed>>>0}
function parity(v){let p=0;while(v){p^=1;v&=v-1}return p}
function val(form,x,m){return parity(form&(x|(1<<m)))}
function rankUnique(forms,m){
  const basis=Array(m).fill(0);let rank=0;
  for(let f of forms){
    let row=(f&((1<<m)-1))|((1^((f>>>m)&1))<<m);
    for(let j=m-1;j>=0;j--)if((row>>>j)&1){
      if(basis[j])row^=basis[j];else{basis[j]=row;rank++;row=0;break;}
    }
    if(row===(1<<m))return 0;
  }
  return Number(rank===m);
}
function linearRank(forms,m){
  let basis=Array(m).fill(0),r=0;
  for(let row0 of forms){
    let row=row0&((1<<m)-1);
    for(let j=m-1;j>=0;j--)if((row>>>j)&1){
      if(basis[j])row^=basis[j];else{basis[j]=row;r++;break;}
    }
  }
  return r;
}
function active(n,gates,out,masks){
  let g=gates.length,m=n+g, arr=[];
  for(let S=0;S<(1<<g);S++){
    let forms=[out,...masks];
    for(let i=0;i<g;i++)if((S>>>i)&1)forms.push((1<<m)|(1<<(n+i)));else forms.push(...gates[i]);
    if(rankUnique(forms,m))arr.push(S);
  }
  return arr;
}
function direct(n,gates,out,masks){
  let p=0,m=n+gates.length;
  for(let x=0;x<(1<<n);x++){
    let u=x;
    for(let i=0;i<gates.length;i++)if(val(gates[i][0],u,m)&&val(gates[i][1],u,m))u|=1<<(n+i);
    if(val(out,u,m)&&masks.every(f=>val(f,u,m)))p^=1;
  }
  return p;
}
function check(c,msg){if(!c)throw Error(msg)}
let counts={circuits:0,branch_checks:0,negative_slack:0,determinant_boundary:0,pairing_sets:0,pairing_points:0,moment_ranks:0,dense_controls:0,rank_refinement:0,rank_boundary:0};
for(let n=1;n<=5;n++)for(let g=0;g<=6;g++)for(let t=0;t<=3;t++)for(let rep=0;rep<20;rep++){
  let m=n+g;
  function form(k){return (rng()&((1<<k)-1))|((rng()&1)<<m)}
  let gates=Array.from({length:g},(_,i)=>[form(n+i),form(n+i)]);
  let out=form(m),masks=Array.from({length:t},()=>form(m));
  let A=active(n,gates,out,masks), p=direct(n,gates,out,masks), slack=g+1+t-n;
  check((A.length&1)===p,"parity expansion");
  for(let s of A)check(parity(s)>=0 && s.toString(2).replace(/0/g,"").length<=slack,"slack exclusion");
  if(slack<0){check(A.length===0,"negative slack");counts.negative_slack++}
  if(slack===0){
    check(p===Number(linearRank([...gates.flat(),out,...masks],m)===m),"boundary determinant");
    counts.determinant_boundary++;
  }
  let effective=g+linearRank([out,...masks],m)-n;
  for(let s of A)check(s.toString(2).replace(/0/g,"").length<=effective,"effective rank slack exclusion");
  if(effective<0)check(A.length===0,"effective negative slack");
  if(effective===0){check(A.every(s=>s===0),"effective boundary");counts.rank_boundary++}
  counts.rank_refinement++;counts.circuits++;counts.branch_checks+=1<<g;
}
function mate(A,s,m){
  if(!A.has(s))return s;
  function odd(base,size){let p=0;for(let u=base;u<base+size;u++)p^=Number(A.has(u));return p}
  for(let h=0;h<m;h++){
    let sibling=((s>>h)<<h)^(1<<h);
    if(odd(sibling,1<<h)){
      let b=sibling;
      for(let d=h-1;d>=0;d--)if(!odd(b,1<<d))b+=1<<d;
      return b;
    }
  }
  return s;
}
for(let bits=0;bits<256;bits++){
  let A=new Set(Array.from({length:8},(_,i)=>i).filter(i=>(bits>>i)&1));
  let fixed=0;
  for(let s of A){let y=mate(A,s,3);check(A.has(y)&&mate(A,y,3)===s,"mate involution");fixed+=Number(y===s);counts.pairing_points++}
  check(fixed===(A.size&1),"fixed parity");counts.pairing_sets++;
}
function rankBig(rows){let b=new Map(),r=0;for(let row0 of rows){let x=row0;while(x){let k=x.toString(2).length-1;if(b.has(k))x^=b.get(k);else{b.set(k,x);r++;break}}}return r}
function weight(x){let c=0;while(x){c++;x&=x-1}return c}
for(let n=1;n<=7;n++){
  let N=1<<n, mon=[],shell=Array(n+1).fill(0n);
  for(let x=0;x<N;x++)shell[weight(x)]|=1n<<BigInt(x);
  for(let s=0;s<N;s++){let row=0n;for(let x=0;x<N;x++)if((x&s)===s)row|=1n<<BigInt(x);mon.push(row)}
  for(let t=0;t<=n;t++){
    let rows=mon.filter((_,s)=>weight(s)<=t);
    check(rankBig(rows)===rows.length,"monomial rank");
    check(rankBig([...rows,...shell])===rows.length+n-t,"combined shell rank");
    counts.moment_ranks+=2;
  }
}
for(let n=1;n<=6;n++){
  let g=2*n-1,m=n+g,gates=[];
  for(let i=0;i<n;i++)gates.push([1<<i,1<<i]);
  let out=(1<<0)|(1<<n);
  for(let i=1;i<n;i++){gates.push([out,(1<<i)|(1<<(n+i))]);out=1<<(n+gates.length-1)}
  let A=active(n,gates,out,[]);
  check(A.length===1<<n && direct(n,gates,out,[])===0,"dense cancelling control");
  counts.dense_controls++;
}
return counts;
}
console.log(JSON.stringify(checker(),null,2));
