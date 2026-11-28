// Independently replay scoped consequences by reverse-order full fused-table GAC. Runner pinned in evidence.
function check(C,prefix,guard,targets,cap=650000) {
 let n=C.ids.length, ix=new Map(C.ids.map((v,i)=>[v,i])), F=[], M=new Map(),events=0;const tick=()=>{if(events>=cap)throw Error("CAP");events++};
 const add=(v,a)=>{let k=v.join(":");if(M.has(k)){let t=F[M.get(k)];t.a=t.a.filter(w=>a.includes(w))}else{M.set(k,F.length);F.push({v,a})}};
 for(let t of C.F)add(t.v,t.a.slice());
 for(let p of prefix){let z=p.map(([v,b])=>[ix.get(v),b]).sort((a,b)=>a[0]-b[0]);add(z.map(x=>x[0]),[0,1,2,3].filter(w=>w!==z[0][1]+2*z[1][1]))}
 if(guard){let [u,v,b]=guard;add([ix.get(u),ix.get(v)].sort((a,b)=>a-b),[0,1,2,3].filter(w=>((w&1)^(w>>1))===b))}
 function gac(pins){let D=Array(n).fill(3);for(let [v,b] of pins){let i=ix.get(v);D[i]&=1<<b;if(!D[i])return null}
 for(;;){let changes=0;for(let t of F.slice().reverse()){let s=Array(t.v.length).fill(0),hit=false;for(let w of t.a){tick();if(!t.v.every((v,j)=>{tick();return D[v]&(1<<((w>>j)&1))}))continue;hit=true;for(let j=0;j<t.v.length;j++)s[j]|=1<<((w>>j)&1)}if(!hit)return null;for(let j=0;j<t.v.length;j++){let v=t.v[j],a=D[v]&s[j];if(a!==D[v]){D[v]=a;changes++}}}if(!changes)return D}
 }
 let root=gac([]),out=[];for(let [vs,b] of targets){let no=true;for(let w=0;w<2**vs.length;w++){let p=0;for(let j=0;j<vs.length;j++)p^=(w>>j)&1;if(p===b)continue;if(gac(vs.map((v,j)=>[v,(w>>j)&1])))no=false}out.push({vs,b,verified:no})}
 return {events,root:root===null?"NO":C.ids.flatMap((v,i)=>root[i]===3?[]:[[v,root[i]===2?1:0]]),targets:out};
}
module.exports={check};
