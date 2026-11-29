"""Independent small exact chart check, not a replacement for native parent replay."""
import itertools,json,hashlib
P={372:([69632,4097,274877906945],[1,2,3,4,5,6,7]),392:([1536,274877906945,513],[0,2,3,4,5,6,7]),408:([40,274877906945,9],[0,1,2,4,5,6,7]),427:([8390656,274877906945,2049],[0,1,3,4,5,6,7]),489:([33556480,274877906945,2049],[0,1,3,4,5,6,7]),491:([2147483664,274877906945,17],[0,1,2,3,5,6,7]),534:([34359738370,274877906945,3],[0,1,3,4,5,6,7]),543:([65664,274877906945,129],[0,1,2,3,4,5,7])}
Q={556:([69632,4097,40,9],4),557:([69632,4097,8390656,2049],0),558:([69632,4097,33556480,2049],0),560:([69632,4097,34359738370,3],0),563:([1536,513,40,9],5),564:([1536,513,8390656,2049],1),565:([1536,513,33556480,2049],1),567:([1536,513,34359738370,3],1),568:([1536,513,65664,129],9),572:([40,9,2147483664,17],9),577:([8390656,2049,2147483664,17],8),581:([33556480,2049,2147483664,17],8),585:([2147483664,17,34359738370,3],2),586:([2147483664,17,65664,129],10)}
def tag(R,x):return sum(((r&x).bit_count()%2)<<j for j,r in enumerate(R))
def sha(x):return hashlib.sha256(json.dumps(x,sort_keys=True,separators=(',',':')).encode()).hexdigest()
outputs=[];checks=0;ids=list(P);v=38;h=1<<v
for k,(i,j) in enumerate(itertools.combinations_with_replacement(range(8),2),554):
 A,S=P[ids[i]];B,T=P[ids[j]];R,z=Q.get(k,([],None));U=[w for w in range(1<<len(R)) if w!=z];m=0
 for a in A+B+R:m|=a
 assert all(not r&h for r in R)
 I=[t for t in range(m.bit_length()) if m>>t&1 and t!=v]
 for a in itertools.product((0,1),repeat=len(I)):
  x=sum(b<<t for b,t in zip(a,I));expected=any(tag(A,x^b) in S and tag(B,x^b) in T for b in (0,h));assert expected==(tag(R,x) in U);checks+=1
 outputs.append(dict(pair=[i,j],id=k,rows=R,support=U))
record=dict(v=v,parents=ids,outputs=outputs,kind='pair')
assert sha(record)=='77ba68511f50beb1dffa32b61f8600b436515568df1c9be9f1320614ccc5147c'
print('exact chart checks',checks,'certificate',sha(record))
