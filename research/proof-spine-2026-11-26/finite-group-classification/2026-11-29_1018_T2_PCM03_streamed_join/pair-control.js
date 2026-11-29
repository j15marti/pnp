function check(k,unsat){let raw=0,good=0;for(let i=0;i<=k;i++)for(let j=0;j<=k;j++){raw++;let ok=!(i>0&&j>0);if(unsat)ok=ok&&i===1&&j===1;if(ok)good++}if(raw!==(k+1)**2||good!==(unsat?0:2*k+1))throw Error("count");return {k,unsat,raw,good}}
const results=[4,8,16,24,32,64,128,256].flatMap(k=>[false,true].map(u=>check(k,u)));
console.log(JSON.stringify(results));
