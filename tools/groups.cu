extern "C" __global__ void groups(const unsigned* transitions,const int* cfg,unsigned* out) {
    int i=blockIdx.x*blockDim.x+threadIdx.x;
    int length=cfg[1],goal=cfg[3];
    if(i*32>=cfg[0]) return;
    unsigned first=0xffffffffu,hits=0;
    for(int code=32*i;code<32*i+32 && code<cfg[0];++code){
        bool works=true;
        // Replay independently after deleting each symbol, including none.
        for(int skip=-1;skip<length&&works;skip++){
            int p=cfg[2];
            for(int j=0;j<length;++j){
                if(j==skip)continue;
                int d=(code>>(2*(length-1-j)))&3;
                p=transitions[p*4+d];
            }
            works=p==goal;
        }
        if(works){
            if(hits==0)first=code;
            ++hits;
        }
    }
    out[2*i]=first;
    out[2*i+1]=hits;
}
