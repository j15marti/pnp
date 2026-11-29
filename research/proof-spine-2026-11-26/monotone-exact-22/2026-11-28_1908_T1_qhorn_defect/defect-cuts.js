const M=require('./modules.js');
function cut(F,g){let m=new Map(),b=0;for(let i of g)for(let l of F[i-1]){let v=Math.abs(l);m.set(v,(m.get(v)||0)+(l>0?1:-1));b+=+(l<0)}return {g,terms:[...m].filter(([v,c])=>c),rhs:g.length+1-b}}
function cutsFromPairs(F){let R=F.map(c=>[c.reduce((a,l)=>a^(1n<<BigInt(Math.abs(l)-1)),0n),1^(c.filter(l=>l<0).length%2)]),bins=new Map(),out=new Map(),work=0;
for(let i=0;i<R.length;i++)for(let j=i+1;j<R.length;j++){let a=R[i][0]^R[j][0],b=R[i][1]^R[j][1],k=a.toString();if(!bins.has(k))bins.set(k,[[],[]]);let z=bins.get(k);for(let [u,v] of z[1-b]){work++;let g=[...new Set([i+1,j+1,u+1,v+1])].sort((a,b)=>a-b);if(g.length===4)out.set(g.join(","),g)}z[b].push([i,j]);work++}
return {groups:[...out.values()],work}}
function closure(F,C,guard){let A=guard.slice(),work=0,admissions=[];for(;;){let U=M.unit(F,A);work+=U.visits;if(U.conflict)return {conflict:true,work,admissions};let a=new Map(U.A),changed=false;for(let c of C){let mx=0,unknown=[];for(let [v,k] of c.terms){work++;if(a.has(v))mx+=k*Number(a.get(v));else{mx+=Math.max(0,k);unknown.push([v,k])}}if(mx<c.rhs)return {conflict:true,work,admissions,cut:c.g};for(let [v,k] of unknown){if(mx-Math.abs(k)<c.rhs){let l=k>0?v:-v;if(a.has(v)&&a.get(v)!==(l>0))return {conflict:true,work,admissions};if(!a.has(v)){a.set(v,l>0);A.push(l);admissions.push({l,g:c.g});changed=true}}}}if(!changed)return {conflict:false,work,admissions}}
}
module.exports={cut,cutsFromPairs,closure};
