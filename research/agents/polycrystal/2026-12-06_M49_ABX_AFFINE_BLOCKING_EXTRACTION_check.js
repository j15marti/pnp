function main(){
 let state=314159265;function rand(m){state=(Math.imul(state,1664525)+1013904223)>>>0;return (state>>>8)%m}
 const ok=(v,msg)=>{if(!v)throw Error(msg)};
 function parity(x){let p=0;while(x){p^=1;x&=x-1}return p}
 function weight(x){let w=0;while(x){w++;x&=x-1}return w}
 function add(rows,eq){let a=rows.slice();for(let i=a.length-1;i>=1;i--)if(eq&(1<<i)){if(a[i])eq^=a[i];else{a[i]=eq;return a}}return eq?null:a}
 function expr(mask,v){let s=0;for(let i=0;i<v.length;i++)if(mask&(1<<i))s^=v[i];return s}
 function evaluate(n,gates,outputs,x){let v=[1,...Array.from({length:n},(_,i)=>(x>>i)&1)];for(const [a,b] of gates)v.push(expr(a,v)&expr(b,v));return outputs.reduce((y,o)=>2*y+expr(o,v),0)}
 function symbolic(n,gates,outputs){let leaves=[];for(let b=0;b<(1<<gates.length);b++){
  let rows=Array(n+1).fill(0),v=Array.from({length:n+1},(_,i)=>1<<i);
  for(let j=0;j<gates.length;j++){let [a,h]=gates[j],left=expr(a,v),right=expr(h,v),bit=(b>>j)&1;rows=add(rows,left^bit);if(!rows)break;v.push(bit?right:0)}
  if(!rows)continue;let out=outputs.map(o=>expr(o,v)),r=rows.slice(),max=0;
  for(const o of out){let yes=add(r,o^1);if(yes){max=2*max+1;r=yes}else{max*=2;r=add(r,o);ok(r,"greedy no branch")}}
  leaves.push({rows,out,max})
 }return leaves}
 let checks={circuits:0,leaves:0,inputChecks:0,fiberChecks:0,tightFlatControls:0,affineSaddleControls:0,bankCandidates:0},banks=[];
 for(let n=1;n<=7;n++)for(let g=0;g<=5;g++)for(let rep=0;rep<24;rep++){
  let gates=Array.from({length:g},(_,j)=>[rand(1<<(n+j+1)),rand(1<<(n+j+1))]),outs=Array.from({length:1+rand(5)},()=>rand(1<<(n+g+1)));
  let leaves=symbolic(n,gates,outs),freq=new Map();checks.circuits++;checks.leaves+=leaves.length;
  for(let x=0;x<(1<<n);x++){let v=1|(x<<1),l=leaves.filter(l=>l.rows.every(a=>!parity(a&v)));ok(l.length===1,"partition");let y=evaluate(n,gates,outs,x);ok(l[0].out.reduce((z,a)=>2*z+parity(a&v),0)===y,"eval");freq.set(y,(freq.get(y)||0)+1);checks.inputChecks++}
  ok(Math.max(...leaves.map(l=>l.max))===Math.max(...freq.keys()),"max");
  let c=Math.min(n,g+Math.floor(Math.log2(freq.size)));
  for(const f of freq.values()){ok(f>=2**(n-c),"range mass");checks.fiberChecks++}
 }
 for(let n=1;n<=4;n++)for(let c=1;c<=n;c++){
  let flats=new Map();function enumerate(rows,normal,start){if(normal.length===c){for(let b=0;b<(1<<c);b++){let f=0;for(let x=0;x<(1<<n);x++)if(normal.every((a,j)=>parity(a&x)===((b>>j)&1)))f|=1<<x;flats.set(f,{normal:normal.slice(),b})}return}for(let a=start;a<(1<<n);a++){let next=add(rows,a<<1);if(next&&next.filter(Boolean).length>normal.length)enumerate(next,[...normal,a],a+1)}}enumerate(Array(n+1).fill(0),[],1);
  for(const [mask,{normal,b}] of flats)for(let g=0;g<c;g++){
   let forms=normal.map((a,j)=>(a<<1)^(((b>>j)&1)^1));let gates=[],left=forms[0];for(let j=1;j<=g;j++){gates.push([left,forms[j]]);left=1<<(n+j)}
   let outs=[left,...forms.slice(g+1)],actual=0;for(let x=0;x<(1<<n);x++)if(evaluate(n,gates,outs,x)===(1<<(c-g))-1)actual|=1<<x;ok(actual===mask,"converse");checks.tightFlatControls++;
  }
  let full=(1<<(1<<n))-1,best=1<<n,witness=full;for(let h=0;h<=full;h++){checks.bankCandidates++;let w=weight(h);if(w>=best)continue;if([...flats.keys()].every(f=>f&h)){best=w;witness=h}}
  ok(best>=(2**c-1)*(n-c+1)+1,"published bound");banks.push({n,c,flats:flats.size,best,witness:Array.from({length:1<<n},(_,x)=>x).filter(x=>witness&(1<<x))});
 }
 for(let mask=1;mask<256;mask++){let D=Array.from({length:8},(_,i)=>i).filter(x=>mask&(1<<x));if(D.length<2)continue;let w=D.at(-1),v=D.at(-2),bit=(w^v)&-(w^v);const B=a=>(a&bit)===(w&bit)?w:v;for(let a=0;a<8;a++){ok(D.includes(B(a))&&(!D.includes(a)||B(a)>=a)&&B(B(a))===B(a),"affine saddle");checks.affineSaddleControls++}}
 return {checks,banks};
}
console.log(JSON.stringify(main(), null, 2));
