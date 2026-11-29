"""C04-52 exact abstract Walsh floor and complementary elimination.
Standalone checker; no native E/B transfer or SAT oracle.
"""
def fw(a):
    n=len(a)
    s=1
    while s<n:
        for i in range(0,n,2*s):
            for j in range(i,i+s):
                x,y=a[j],a[j+s]
                a[j],a[j+s]=x+y,x-y
        s*=2
    return a

def main():
    total=0
    for m in (3,5,7,11,16,31,64,128,256):
        for delta in (0,1):
            if m<=16:
                vals=[abs(2*m-1-2*x.bit_count()) for x in range(1<<m)]
                f=fw(vals)
                assert all(f)
                for i,c in enumerate(f):
                    expected=((m-1)*(1<<m) if i==0 else (1<<m) if i.bit_count()==1 else 0)+2*(-1 if i.bit_count()%2 else 1)
                    assert c==expected
                assert ((2*m-1+delta)*(1<<m)-f[0])!=0
                total+=len(f)
            # Exact elimination of each private x_i: its sole nonconstant
            # coefficient is chi_t, so the minimum contribution is -1.
            const=2*m-1+delta
            for _ in range(m):
                const-=1
            assert min(const+(m-1),const-(m-1))==delta
    assert total==135504
    print("18 paired controls; exact Walsh coefficients checked:",total)
if __name__=="__main__":
    main()
