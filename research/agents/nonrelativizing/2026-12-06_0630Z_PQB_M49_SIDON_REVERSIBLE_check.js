function verify(){
let ct={truthTables:0,inverseChecks:0,thresholdChecks:0,graphTriangularChecks:0};
function mul(a,b,n,p){let r=0;while(b){if(b&1)r^=a;b>>=1;a<<=1;if(a&(1<<n))a^=p;}return r;}
for(let n=0;n<=4;n++){
 let m=1<<n;for(let t=0;t<2**m;t++){
 let f=x=>(t>>>x)&1,yes=[],no=[];for(let x=0;x<m;x++)(f(x)?yes:no).push(x);
 let k=yes.length,sorted=yes.concat(no);
 let U=x=>{let b=f(x),r=0;for(let y=0;y<x;y++)r+=+(f(y)===b);return b?r:k+r;};
 for(let x=0;x<m;x++){let y=U(x);if(sorted[y]!==x||U(sorted[x])!==x)throw Error("inverse");ct.inverseChecks++;if(f(x)!==+(y<k))throw Error("threshold");ct.thresholdChecks++;}
 ct.truthTables++;
 }
}
for(const [n,p] of [[2,7],[3,11],[4,19],[5,37],[6,67],[7,131],[8,283]]){
 let m=1<<n;for(let x=0;x<m;x++){let q=mul(mul(x,x,n,p),x,n,p);for(let y=0;y<m;y++){let w=y^q;if((w^q)!==y||+(w===0)!==+(y===q)||+(w===0&&x!==0)!==+(y===q&&x!==0))throw Error("triangular");ct.graphTriangularChecks++;}}
}
return ct;
}
console.log(JSON.stringify(verify(),null,2));
