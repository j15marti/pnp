a=[0x8421,0x6aca,0x37ce,0xe8e1];b=[0x05b0,0x435c,0xccc6,0x279d]
c=[0xe815,0x7dd0,0x070a,0x1614];d=[0xa6ac,0x8a20,0x9c82,0x5b5e]
bit=lambda w,k:(w>>k)&1
bad=0
for x in range(4):
 for y in range(4):
  for u in range(4):
   for v in range(4):
    s=0
    for i in range(4): s^=bit(a[i],4*x+y)&bit(b[i],4*u+v)
    for j in range(4): s^=bit(c[j],4*x+u)&bit(d[j],4*y+v)
    bad+= s!=int(x==v and y==u)
print("bad",bad,"of 256")
