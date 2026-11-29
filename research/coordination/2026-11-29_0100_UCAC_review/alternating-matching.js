function run(){
 const bit=i=>1n<<BigInt(i), parity=x=>{let p=0;while(x){x&=x-1n;p^=1}return p};
 function insert(B,x){while(x){let i=x.toString(2).length-1;if(B[i])x^=B[i];else{B[i]=x;return}}}
 function nullspace(B,n){let E=[];for(let i=0;i<n;i++)if(!B[i]){let q=bit(i);for(let j=0;j<n;j++)if(B[j]&&parity(B[j]&q))q^=bit(j);E.push(q)}return E}
 function regional(n,target){let B=[],matches=[],clauses=[];for(let g=0;g<2;g++){let P=[],point=bit(n+1)|(g?bit(n):0n);for(let j=0;j<n/2;j++){let a=(2*j+g)%n,b=(a+1)%n,s=j===0?target:0;P.push([a,b,s]);insert(B,bit(a)|bit(b));if(s)point|=bit(b);for(let t=0;t<2;t++)clauses.push([(g?-1:1)*(n+1),(t?-1:1)*(a+1),((t^s^1)?-1:1)*(b+1)])}insert(B,point);matches.push(P)}let E=nullspace(B,n+2),expected=(bit(n)-1n)|(target?bit(n+1):0n);if(E.length!==1||E[0]!==expected)throw Error("ring hull");return{E,clauses,matches}}
 let results=[];for(let n of [4,6,8,16,32,64,128,256]){let A=regional(n,0),B=regional(n,1),expected=bit(n)-1n;if((A.E[0]^B.E[0])!==bit(n+1))throw Error("contradiction");let satWitness=A.clauses.every(c=>c.some(l=>l<0)); // all-zero assignment: every clause should have a negative literal
 if(!satWitness)throw Error("sat witness");let brute=null;if(n<=8){let counts=[0,0],both=0;for(let x=0;x<2**n;x++){let q=BigInt(x);let valid=A.matches.map(M=>M.every(([a,b,s])=>Number(((q>>BigInt(a))^(q>>BigInt(b)))&1n)===s)),bad=B.matches.map(M=>M.every(([a,b,s])=>Number(((q>>BigInt(a))^(q>>BigInt(b)))&1n)===s));if(valid.some(Boolean)){counts[0]++;if(parity(q&expected)!==0)throw Error("A parity")}if(bad.some(Boolean)){counts[1]++;if(parity(q&expected)!==1)throw Error("B parity")}if(valid.some(Boolean)&&bad.some(Boolean))both++}if(both)throw Error("joint");brute={counts,both}}
 results.push({n,clausesPerRegion:A.clauses.length,guardLeavesPerRegion:2,affineRank:1,weight:n,evenEquation:A.E[0].toString(16),oddEquation:B.E[0].toString(16),joint:"UNSAT",evenRegionSAT:"verified all-zero",brute})}
 return results
}
console.log(JSON.stringify(run(),null,2));
