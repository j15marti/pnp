function check(){
let ncheck=0, fam=0, stages=0, partial=0, transforms=0;const ck=(b)=>{ncheck++;if(!b)throw Error("assert "+ncheck)};
const masks=Array.from({length:16},(_,i)=>i);
for(let s=1;s<256;s++)for(let f=0;f<16;f++){fam++;let V=masks.slice(0,8).filter(c=>(s>>c)&1),k=0;const N=V.length;while(V.length){let x=-1;for(let i=0;i<4;i++){let agree=V.filter(c=>((c^f)>>i&1)===0).length;if(2*agree<=V.length){x=i;break}}if(x<0){for(let i=0;i<4;i++)ck(2*V.filter(c=>((c^f)>>i&1)===0).length>V.length);break}let old=V.length;V=V.filter(c=>((c^f)>>x&1)===0);k++;stages++;ck(2*V.length<=old);ck(k<=Math.floor(Math.log2(N))+1)}}
function tree(p){if(p.every(v=>v[1]===p[0][1]))return {v:p[0][1],size:0};for(let j=0;j<3;j++){let a=p.filter(v=>!(v[0]>>j&1)),b=p.filter(v=>v[0]>>j&1);if(a.length&&b.length){let A=tree(a),B=tree(b);return {j,A,B,size:4+A.size+B.size}}}throw Error("no split")}
function evalT(t,x){return "v" in t?t.v:evalT(x>>t.j&1?t.B:t.A,x)}
for(let code=1;code<3**8;code++){let v=code,p=[];for(let i=0;i<8;i++){let a=v%3;v=Math.floor(v/3);if(a)p.push([i,a-1])}let t=tree(p);partial++;ck(t.size<=4*(p.length-1));for(const [x,y] of p)ck(evalT(t,x)===y)}
let C=new Set([0,255]);let xs=[170,204,240];for(const x of xs){C.add(x);C.add(255^x);for(const y of xs){C.add(x&y);C.add(x|y);C.add(x^y)}}let b=Math.ceil(Math.log2(C.size)),r=b+1,pat=new Set([...C].map(c=>c&((1<<r)-1)));ck(r<=8);ck(pat.size<=2**b);let bad=[];for(let y=0;y<2**r;y++)if(!pat.has(y))bad.push(y);ck(bad.length>=2**(r-1));for(let y of bad)for(let suffix=0;suffix<2**(8-r);suffix++){let f=y|(suffix<<r);ck([...C].every(c=>((c^f)&((1<<r)-1))!==0))}
for(let f=0;f<16;f++)for(let c=0;c<16;c++)for(let x=0;x<4;x++){let T=(z)=>z^1;let pull=(v)=>[0,1,2,3].reduce((a,z)=>a|(((v>>T(z))&1)<<z),0);ck(((f^c)>>x&1)===((pull(f)^pull(c))>>T(x)&1));transforms++}
return {assertions:ncheck,finite_families:fam,halving_steps:stages,partial_tables:partial,coordinate_controls:transforms,one_gate_functions:C.size,restriction_width:r,bad_restrictions:bad.length}
}
console.log(JSON.stringify(check()));
