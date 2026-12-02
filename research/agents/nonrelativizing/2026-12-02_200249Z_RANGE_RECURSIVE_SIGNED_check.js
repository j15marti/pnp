// Recursive signed-margin regression. Run: node recursive_check.js
function dec(v,b,r){const a=[];for(let i=0;i<r;i++){a.push(v%b);v=Math.floor(v/b);}return a;}
let cases=0,min=Infinity;
for(const t of [1,2]){const Y=2**(1+t),M=2;for(let j=0;j<Y**M;j++){const C=dec(j,Y,M),mult=Array(Y).fill(0);C.forEach(y=>mult[y]++);for(let i=0;i<2**Y;i++){const d=dec(i,2,Y).map((a,y)=>mult[y]===0?(a?4:3):(a?4:-4)); // d/4; valid >=3/4
const numerator=d.reduce((s,v,y)=>s+(1-mult[y])*v,0); // E Z = numerator/(8Y)
if(numerator<Y)throw Error("margin <1/8");min=Math.min(min,numerator/(8*Y));cases++;}}}
const R=267,upper=Math.exp(-R/128);if(upper>1/8)throw Error("amplification");
console.log(JSON.stringify({cases,min,R,upper,discrepancies:0}));
