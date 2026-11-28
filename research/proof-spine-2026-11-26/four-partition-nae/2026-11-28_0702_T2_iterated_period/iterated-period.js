function saturate(input,target,cap=10000000,mode="iterative"){
 const D=input.map(S=>[...new Set(S)]),B=[],steps=[],passes=[],count={pivot:0,member:0,lift:0};let events=0;
 function tick(key){count[key]++;if(++events>cap)throw Error("cap")}
 function reduce(x,k=B.length){for(let i=0;i<k;i++){tick("pivot");let [p,v]=B[i];if((x>>BigInt(p))&1n)x^=v}return x}
 function insert(x){x=reduce(x);if(!x)return false;B.push([x.toString(2).length-1,x]);return true}
 try{
 for(;;){let old=B.length;for(let i=0;i<D.length;i++){
 const S=[...new Set(D[i].map(x=>reduce(x)))],T=new Set(S),a=S[0];
 for(const x of S){let h=x^a;if(!h)continue;let ok=true;for(const y of S){tick("member");if(!T.has(y^h)){ok=false;break}}if(ok){
 // Multiple independent periods from same stage can be added: images of old periods remain periods.
 let z=reduce(h);if(z){steps.push({owner:i,h:z.toString(16)});insert(z)}
 }}
 }passes.push(B.length);if(old===B.length||mode==="one-pass")break;}
 const projected=D.map(S=>[...new Set(S.map(x=>reduce(x)))]),periodRank=B.length,active=projected.filter(S=>S.length>1).length,anchor=projected.reduce((a,S)=>a^S[0],0n),r=reduce(target)^anchor;
 let status="UNKNOWN",selection=null;
 if(!active){if(r)status="NO quotient";else{
 let chosen=D.map(S=>S[0]),sum=chosen.reduce((a,x)=>a^x,0n);
 for(let k=periodRank-1;k>=0;k--){let discrepancy=reduce(sum^target,k);if(!discrepancy)continue;let [p,h]=B[k];if(discrepancy!==h)throw Error("reverse invariant");let i=steps[k].owner,w=reduce(chosen[i],k)^h;let z=D[i].find(x=>{tick("lift");return reduce(x,k)===w});if(z===undefined)throw Error("missing lift");sum^=chosen[i]^z;chosen[i]=z;}
 if(sum!==target)throw Error("bad lift");selection=chosen.map(x=>x.toString(16));status="YES";
 }} else {for(const S of projected)for(const x of S)insert(x^S[0]);if(reduce(r))status="NO affine envelope";}
 return {status,periodRank,active,optionsBefore:D.reduce((a,S)=>a+S.length,0),optionsAfter:projected.reduce((a,S)=>a+S.length,0),events,count,passes,selection,steps};
 }catch(e){if(String(e)!=="Error: cap")throw e;return {status:"UNKNOWN cap",events,count,periodRank:steps.length,passes,steps}}
}

function mixed(q,yes){
 let rows=Array.from({length:2*q},()=>[]),bad=1n<<BigInt(q);
 for(let i=0;i<q;i++){let a=2*i,b=a+1,e=1n<<BigInt(i),p=i?e>>1n:0n;
 const add=(r,j,v)=>rows[r].push({j,v:v.toString(16)});
 add(a,a,0n);if(i)add(a,a,p);add(a,b,i?p^e:e);add(b,a,0n);add(b,b,0n);if(i+1<q)add(a,a+2,bad);
 }return {format:"MATCH-SYNDROME-v1",dimension:q+1,rows,target:(yes?(bad-1n):bad).toString(16)}
}

function matchSupport(F){
 const n=F.rows.length,adj=F.rows.map(r=>[...new Set(r.map(e=>e.j))]);let arcs=0,calls=0;
 function match(i0=-1,j0=-1){calls++;let M=new Int32Array(n).fill(-1);if(i0>=0)M[j0]=i0;function dfs(i,S){for(let j of adj[i]){arcs++;if(j===j0||S[j])continue;S[j]=1;if(M[j]<0||dfs(M[j],S)){M[j]=i;return true}}return false}for(let i=0;i<n;i++)if(i!==i0&&!dfs(i,new Uint8Array(n)))return false;return true}
 if(!match())return {status:"NO matching",arcs,calls};
 let supported=adj.map((a,i)=>new Set(a.filter(j=>match(i,j)))),removed=adj.reduce((s,a,i)=>s+a.length-supported[i].size,0);
 let rev=Array.from({length:n},()=>[]);supported.forEach((a,i)=>a.forEach(j=>rev[j].push(i)));
 let seen=new Set(),dict=[],owners=[],pairs=0;
 for(let i=0;i<n;i++)if(!seen.has(i)){let L=[i];seen.add(i);let R=new Set();for(let k=0;k<L.length;k++)for(let j of supported[L[k]]){R.add(j);for(let h of rev[j])if(!seen.has(h)){seen.add(h);L.push(h)}}if(L.length!==2||R.size!==2)return {status:"UNKNOWN component",removed,arcs,calls};
 let W=new Map();for(let [a,id] of F.rows[L[0]].map((e,k)=>[e,k]))for(let [b,jd] of F.rows[L[1]].map((e,k)=>[e,k])){pairs++;if(supported[L[0]].has(a.j)&&supported[L[1]].has(b.j)&&a.j!==b.j)W.set(BigInt("0x"+a.v)^BigInt("0x"+b.v),[[L[0],id],[L[1],jd]])}
 dict.push(W);owners.push(L);
 }return {status:"chart",dict,owners,removed,arcs,calls,pairs}
}

function verifySelection(F,sel){let L=new Set(),R=new Set(),x=0n;for(const [i,k] of sel){const e=F.rows[i]?.[k];if(!e||L.has(i)||R.has(e.j))return false;L.add(i);R.add(e.j);x^=BigInt("0x"+e.v)}return L.size===F.rows.length&&x===BigInt("0x"+F.target)}

function verifyNo(F){let q=F.rows.length/2,b=1n<<BigInt(q);if(BigInt("0x"+F.target)!==b)return false;for(let i=0;i<F.rows.length;i++)for(let e of F.rows[i]){if(e.j<0||e.j>=F.rows.length||Math.floor(e.j/2)<Math.floor(i/2))return false;if(Math.floor(e.j/2)===Math.floor(i/2)&&(BigInt("0x"+e.v)&b))return false}return true}

function brute(F){let n=F.rows.length,t=BigInt("0x"+F.target),visits=0;function go(i,S,x){if(i===n)return x===t;for(const e of F.rows[i]){visits++;if(!S.has(e.j)){let T=new Set(S);T.add(e.j);if(go(i+1,T,x^BigInt("0x"+e.v)))return true}}return false}return {yes:go(0,new Set(),0n),visits}}
module.exports={saturate,mixed,matchSupport,verifySelection,verifyNo,brute};
