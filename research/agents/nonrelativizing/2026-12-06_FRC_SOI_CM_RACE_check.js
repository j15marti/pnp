// FRC-SOI-CMR finite semantic controls; Node.js, no dependencies.
function main(){
 let seed=123456789;const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
 const assert=(b)=>{if(!b)throw Error("discrepancy")};
 let growth=0,windows=0,races=0,checks=0;
 function test(s){const C=s.reduce((a,b)=>a+b,0),S=Math.max(...s);assert(S*(S+1)/2<=C);growth++;
  for(let h=1;h<=s.length;h++){let cut=[0],sum=0;for(let i=0;i+h<=s.length;i+=h){let m=i;for(let j=i+1;j<i+h;j++)if(s[j]<s[m])m=j;sum+=s[m];cut.push(m+1)}cut.push(s.length);assert(h*sum<=C);assert(cut.every((v,i)=>!i||v-cut[i-1]<=2*h));windows++}
 }
 function gen(s,d){if(!d){test(s);return;}for(let v=Math.max(1,s.at(-1)-1);v<=s.at(-1)+1;v++)gen([...s,v],d-1)}
 for(let d=0;d<=8;d++)gen([1],d);
 function profile(){let s=[1];for(let i=0,n=1+rand(100);i<n;i++)s.push(Math.max(1,s.at(-1)+rand(3)-1));return s}
 for(let k=0;k<2000;k++){const arr=Array.from({length:1+rand(8)},profile), costs=arr.map(s=>s.reduce((a,b)=>a+b,0)),opt=Math.min(...costs);let total=0,done=false;
  for(let b=1;!done;b*=2)for(const s of arr){let c=0,i=0;while(i<s.length&&c+s[i]<=b)c+=s[i++];if(i===s.length){total+=c;done=true;break}
   const live=i?s[i-1]:1;const clear=live*(live+1)/2;assert(clear<=c+1);total+=c+clear+1}
  assert(total<=16*arr.length*(opt+1));races++;
 }
 // Toy deterministic memory trace: increment/decrement a addressed word, deleting zero.
 function stateEq(a,b){return a.length===b.length&&a.every((v,i)=>v===b[i])}
 function step(s,op){let a=s.slice();a[op%3]=(a[op%3]+(op<3?1:2))%3;return a}
 function valid(ops,bank,U){if(!bank.length||bank[0].t!==0||!stateEq(bank[0].s,[0,0,0]))return false;let last=0;for(let j=1;j<=bank.length;j++){let a=bank[j-1],next=j<bank.length?bank[j].t:ops.length;if(next<a.t||next-a.t>U||next>ops.length||j<bank.length&&next<=last)return false;let s=a.s.slice();for(let t=a.t;t<next;t++)s=step(s,ops[t]);if(j<bank.length&&!stateEq(s,bank[j].s))return false;if(j===bank.length&&!stateEq(s,[0,0,0]))return false;last=next}return true}
 for(let k=0;k<1500;k++){let ops=Array.from({length:1+rand(20)},()=>rand(6)),s=[0,0,0];for(const o of ops)s=step(s,o);for(let a=0;a<3;a++)for(let v=0;v<(3-s[a])%3;v++)ops.push(a);let trace=[[0,0,0]];for(const o of ops)trace.push(step(trace.at(-1),o));assert(stateEq(trace.at(-1),[0,0,0]));let h=1+rand(5),bank=[{t:0,s:trace[0]}];for(let i=h;i<ops.length;i+=h)bank.push({t:i,s:trace[i]});assert(valid(ops,bank,h));checks++;for(let i=0;i<bank.length;i++){let bad=bank.map(a=>({t:a.t,s:a.s.slice()}));bad[i].s[0]=(bad[i].s[0]+1)%3;assert(!valid(ops,bad,h));checks++}}
 return {growth_profiles:growth,checkpoint_window_controls:windows,race_controls:races,checkpoint_semantics_controls:checks,failures:0};
}
console.log(main());
