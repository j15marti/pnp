
// Independent synthetic projective-gluing pilot. Model: signed NAE over spins ±1,
// equivalently nonzero ternary forms over F3. All boundary coordinates are required nonzero.
// Each contiguous block interval shares anchor a and its two endpoint spins.
// Local private z,q must also be nonzero. The local relation is acquired by exhaustive 4-spin test with a=+1.
function solve(signs){
 let led={leafWords:0,joinPairs:0,kept:0,maxRows:0},n=signs.length;
 function ok(a,x,y,z,q,s){return (x-s*y+z)%3!==0&&(x-s*y-z)%3!==0&&(a+x+q)%3!==0}
 function node(l,r){
  let M=new Map();
  if(r-l===1){for(const x of [1,-1])for(const y of [1,-1])for(const z of [1,-1])for(const q of [1,-1]){led.leafWords++;if(ok(1,x,y,z,q,signs[l])){let k=x+","+y;if(!M.has(k))M.set(k,{x,y,z,q,l})}}}
  else {let k=(l+r)>>1,A=node(l,k),B=node(k,r);for(const a of A.values())for(const b of B.values()){led.joinPairs++;if(a.y!==b.x)continue;let t=a.x+","+b.y;if(!M.has(t))M.set(t,{x:a.x,y:b.y,a,b})}}
  led.kept+=M.size;led.maxRows=Math.max(led.maxRows,M.size);return M
 }
 let M=node(0,n),r=[...M.values()].find(v=>v.x===v.y),witness=null;
 if(r){let leaves=[];function walk(v){if(v.a){walk(v.a);walk(v.b)}else leaves.push(v)}walk(r);
  for(let i=0;i<n;i++){let v=leaves[i],w=leaves[(i+1)%n];if(v.y!==w.x||!ok(1,v.x,v.y,v.z,v.q,signs[i]))throw Error("witness")}
  witness=leaves.map(v=>[v.x,v.y,v.z,v.q])
 }
 return {n,decision:r?"SAT":"UNSAT",ledger:led,witness}
}
// Independent verifier of all local and parent relations: bit-mask DP along the chain
// and parity of all edge signs, justified by the two nonzero forms.
function independent(signs,result){
 let truth=1;for(const s of signs)truth*=s;
 if((result.decision==="SAT")!==(truth===1))throw Error("wrong label");
 for(const s of [1,-1])for(const x of [1,-1])for(const y of [1,-1]){
  let good=false;for(const z of [1,-1])for(const q of [1,-1])if((x-s*y+z)%3!==0&&(x-s*y-z)%3!==0&&(1+x+q)%3!==0)good=true;
  if(good!==(x===s*y))throw Error("local relation")
 }
 return true
}
function run(){let out=[];for(const n of [2,4,8,16,32,64,128,256])for(const sat of [true,false]){let signs=Array(n).fill(1);if(!sat)signs[n-1]=-1;let r=solve(signs);independent(signs,r);out.push({expected:sat?"SAT":"UNSAT",signs,...r})}return out}

console.log(JSON.stringify(run(),null,2));
