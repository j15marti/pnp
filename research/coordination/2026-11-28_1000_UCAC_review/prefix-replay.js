function replay(y,z,cert){
 const {H,roots,find,n}=y,base=z.certificate.rows.map(f=>({v:f.v,a:f.a}));let total=0,limit=1800000;
 const tick=()=>{if(++total>limit)throw Error("CAP")};
 if(base.some(f=>f.a.some(w=>!f.a.includes(w^((1<<f.v.length)-1)))))throw Error("complement");
 const gauge=JSON.parse(cert.internal_guard.artifact)[0],gp=find(gauge[0]),g=[roots.get(gp[0]),gauge[1]^gp[1]];
 const L=cert.proof.prefix.map(q=>q.clause);
 function decode(l){const [r,s]=find(Math.abs(l)-1),v=roots.get(r);if(!H.includes(v))throw Error("non-high port");return[v,Number(l>0)^s]}
 function factor(c){let lits=c.map(decode),v=[...new Set(lits.map(x=>x[0]))],a=[];for(let w=0;w<2**v.length;w++)if(lits.some(([x,b])=>((w>>v.indexOf(x))&1)===b))a.push(w);return{v,a}}
 function gac(F,pins){let A=Array(n).fill(-1);for(let [i,b] of pins){if(A[i]>=0&&A[i]!==b)return null;A[i]=b}let ch=true;while(ch){ch=false;for(let f of F){let s=Array(f.v.length).fill(0),ct=0;for(let w of f.a){tick();if(f.v.some((v,i)=>A[v]>=0&&A[v]!==((w>>i)&1)))continue;ct++;for(let i=0;i<f.v.length;i++)s[i]|=1<<((w>>i)&1)}if(!ct)return null;for(let i=0;i<f.v.length;i++)if(A[f.v[i]]<0&&(s[i]===1||s[i]===2)){A[f.v[i]]=s[i]===1?0:1;ch=true}}}return A}
 function parityCheck(F){let E=new Map();for(let f of F){if(f.v.length!==2)continue;let [a,b]=f.v;if(a>b){[a,b]=[b,a]}let k=a+","+b,mask=E.get(k)??15;let fm=0;for(let w of f.a)fm|=1<<(f.v[0]===a?w:((w>>1)|((w&1)<<1)));E.set(k,mask&fm)}for(let [k,v] of E)if(v===0)return {pair:k,reason:"empty conjunction of exact binary supports"};return null}
 function arm(omit){let F=base.slice(),accepted=[],rejected=[],first=null,before=total;for(let i=0;i<L.length;i++){if(i===omit)continue;let p=[g,...L[i].map(l=>decode(-l))];if(gac(F,p)!==null){rejected.push(i+1);continue}F.push(factor(L[i]));accepted.push(i+1);let con=parityCheck(F);if(con){first={prefix:i+1,...con};break}}return {omit:omit<0?null:omit+1,accepted,rejected,first,visits:total-before}}
 return {full:arm(-1),omitFirst:arm(0),omitLast:arm(L.length-1),total,limit,gauge:g,decoded:L.map(c=>c.map(decode)),rootRows:base.length,sourceProjectionWords:z.summary.words};
}
module.exports=replay;
