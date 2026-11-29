function syndrome(R,K,quotient,cap=300000,bitcap=20000000){
 let F=R.factors,occ=new Map(),N=0,checks=0,xors=0,trans=0,prep=0,periodTests=0,peak=0,step=0;
 for(let i=0;i<F.length;i++)F[i].v.forEach((v,j)=>{if(!occ.has(v))occ.set(v,[]);occ.get(v).push([i,j])});
 let columns=F.map(f=>f.v.map(()=>0n));
 for(let L of occ.values())for(let j=1;j<L.length;j++){let b=1n<<BigInt(N++),[a,p]=L[0],[c,q]=L[j];columns[a][p]^=b;columns[c][q]^=b}
 function insert(B,x){while(x){let k=x.toString(2).length-1;checks++;if(B[k]===undefined){B[k]=x;return true}x^=B[k];xors++}return false}
 function member(B,x){while(x){let k=x.toString(2).length-1;checks++;if(B[k]===undefined)return false;x^=B[k];xors++}return true}
 const table=F.map((f,i)=>{let M=new Map();for(let a=0;a<f.c.length;a++){prep++;if(f.c[a]>=K)continue;let s=0n;for(let j=0;j<f.v.length;j++)if((a>>j)&1){s^=columns[i][j];xors++}if(!M.has(s)||M.get(s)>f.c[a])M.set(s,f.c[a])}return M});
 if(table.some(m=>!m.size))return {status:"BOUND",lower:K,trans,checks,xors,periodTests,prep,rank:0,peak,step,N};
 let basis=[],periods=0,localPeriods=[];
 if(quotient)for(let M of table){let a=M.keys().next().value,L=[];for(let b of M.keys()){let p=a^b; if(p===0n)continue;let ok=true;for(let [s,c] of M){periodTests++;if(M.get(s^p)!==c){ok=false;break}}if(ok){periods++;L.push(p.toString(16));insert(basis,p)}}localPeriods.push(L)}
 let piv=[];for(let k=basis.length-1;k>=0;k--)if(basis[k]!==undefined)piv.push([1n<<BigInt(k),basis[k]]);
 function normal(x){for(let [b,v] of piv){checks++;if(x&b){x^=v;xors++}}return x}
 let A=R.order[0].map(i=>{let M=new Map();for(let [s,c] of table[i]){let t=normal(s);if(!M.has(t)||M.get(t)>c)M.set(t,c)}return [...M]});
 // affine offset of each factor; remaining affine span is a necessary constraint.
 let target=0n;for(let rows of A){let b=rows[0][0];target^=b;for(let r of rows)r[0]^=b}
 let suffix=Array(A.length+1);suffix[A.length]=[];for(let i=A.length-1;i>=0;i--){let B=suffix[i+1].slice();for(let [s] of A[i])insert(B,s);suffix[i]=B}
 let D=new Map([[target,0]]);peak=1;
 for(let i=0;i<A.length;i++){let next=new Map();for(let [s,c] of D){for(let [t,e] of A[i]){if(++trans>cap||checks+xors>bitcap)return {status:"UNKNOWN",trans,checks,xors,periodTests,prep,rank:piv.length,periods,peak,step,N,words:A.reduce((n,x)=>n+x.length,0)};let val=c+e;if(val>=K)continue;let z=s^t;xors++;if(!member(suffix[i+1],z))continue;if(!next.has(z)||next.get(z)>val)next.set(z,val)}}D=next;peak=Math.max(peak,D.size);step=i+1;if(!D.size)return {status:"BOUND",lower:K,trans,checks,xors,periodTests,prep,rank:piv.length,periods,peak,step,N,words:A.reduce((n,x)=>n+x.length,0)}}
 return {status:"BOUND",lower:D.get(0n)??K,trans,checks,xors,periodTests,prep,rank:piv.length,periods,peak,step,N,words:A.reduce((n,x)=>n+x.length,0)};
}
const fs=require("node:fs");for(let x of JSON.parse(fs.readFileSync(process.argv[2],"utf8"))){let arms=[];for(let K of [2,4])for(let q of [false,true])arms.push({K,quotient:q,...syndrome(x.result,K,q)});console.log(JSON.stringify({id:x.id,hash:x.hash,N:x.N,arms}));}
