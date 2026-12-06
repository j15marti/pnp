function main(){
let tests=0;function ok(x){tests++;if(!x)throw Error("assert "+tests)}
for(let K=1;K<=5;K++)for(let A=1;A<=K;A++)for(let B=1;B<=K;B++){
let ex=false;for(let C=1;C<=K;C++)ex||=(A>B||A>C)&&(C>A||C>B);
ok(ex===(A>B));
}
let seed=123456789;function rnd(n){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return(seed>>>0)%n}
for(let rep=0;rep<250;rep++){
let T=1+rnd(5),s=1+rnd(5),D=2*(T+1),clauses=[],n=0;
function variable(){return n++}function edge(A,B){let C=variable();clauses.push([A,B,C],[C,A,B])}
let anchors=Array.from({length:T+D+1},variable);for(let i=1;i<anchors.length;i++)edge(anchors[i],anchors[i-1]);
let h=[],v=[];for(let t=0;t<=T;t++){h[t]=Array.from({length:s},()=>[variable(),variable()]);v[t]=[];for(let j=0;j<s;j++){
let term=t===0||rnd(4)===0;
if(term){let bit=rnd(2);v[t][j]=bit;let idx=t+D*bit-1;if(idx>=0)for(let a of h[t][j])edge(a,anchors[idx]);}
else{let p=rnd(s),q=rnd(s),or=rnd(2);v[t][j]=or?(v[t-1][p]|v[t-1][q]):(v[t-1][p]&v[t-1][q]);for(let a of h[t][j]){
let b=h[t-1][p][0],c=h[t-1][q][1];if(or){edge(a,b);edge(a,c)}else clauses.push([a,b,c]);
}}
}}
let tail=h[T][0][0];for(let i=0;i<D;i++){let next=variable();edge(next,tail);tail=next}
let vals=Array(n).fill(1);for(let i=0;i<=n;i++){let next=vals.slice();for(let [a,b,c] of clauses)next[a]=Math.max(next[a],1+Math.min(vals[b],vals[c]));if(next.every((x,j)=>x===vals[j]))break;vals=next;if(i===n)throw Error("no stabilization")}
for(let t=0;t<=T;t++)for(let j=0;j<s;j++)for(let a of h[t][j])ok(vals[a]===t+1+D*v[t][j]);
for(let [a,b,c] of clauses){ok(new Set([a,b,c]).size===3);ok(vals[a]>vals[b]||vals[a]>vals[c])}
ok(Math.max(...vals)===T+1+D+D*v[T][0]);ok(vals[tail]===Math.max(...vals));
}
for(let K=2;K<=128;K*=2){let M=3*K/2;let counts=Array(M-1).fill(0);for(let j=K/2;j<K;j++){let h=Array.from({length:M},(_,i)=>i<j?i+1:i-j+1);ok(Math.max(...h)<=K);let failures=0;for(let i=1;i<M;i++){let A=h[i],B=h[i-1],C=A;let a=A>B||A>C,b=C>A||C>B;ok(a===b);if(!a){failures++;counts[i-1]++}}ok(failures===1)}ok(Math.max(...counts)===1)}
return tests;
}
console.log('assertions passed:',main());
