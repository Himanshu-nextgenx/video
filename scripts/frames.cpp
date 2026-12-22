// Interpolate neighbouring review samples only inside the same editorial shot.
// This is a CPU review path. The Remotion master samples the scene every frame.
#include <cstdio>
#include <vector>
#include <cstdlib>
constexpr int length=960*540*3/2;
using buffer=std::vector<unsigned char>;
int main(int argc,char**argv){
 auto keys=fopen(argv[1],"r");int i,j,cut;
 buffer a(length),b(length),out(length);
 if(fread(a.data(),1,length,stdin)!=length)return 1;
 while(fscanf(keys,"%d%d%d",&i,&j,&cut)==3){
 if(j<atoi(argv[2])&&fread(b.data(),1,length,stdin)!=length)return 2;
 for(int k=0;k<j-i;k++){
 auto data=a.data();
 if(!cut&&k){
 unsigned short w=k*256/(j-i);
 for(int p=0;p<length;p++)out[p]=(a[p]*(256-w)+b[p]*w+128)>>8;
 data=out.data();
 }
 if(fwrite(data,1,length,stdout)!=length)return 3;
 }
 a.swap(b);
 }
}
