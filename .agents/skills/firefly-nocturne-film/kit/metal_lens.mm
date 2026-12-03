// Five additive render targets with floating-point colour; called from Python via ctypes.
#import <Foundation/Foundation.h>
#import <Metal/Metal.h>
#include <cstdio>
#include <cstring>
#include <vector>

static NSString *const source = @R"MSL(
#include <metal_stdlib>
using namespace metal;
struct Layer { float width,height,scale,divisor,sigma,gain; uint index; };
struct Fragment { float4 pos [[position]]; float2 xy; float2 travel [[flat]]; float3 rgb [[flat]]; };
vertex Fragment pointVertex(uint vertexIndex [[vertex_id]], uint i [[instance_id]],
    device const float *points [[buffer(0)]], device const float *last [[buffer(1)]],
    constant Layer &l [[buffer(2)]]) {
    const uint j=7*i;
    float f=clamp(points[j+3],0.f,4.f);
    uint a=(uint)floor(f),b=min(a+1,4u);
    float t=fract(f);
    float weight=(l.index==a ? 1-t:0)+(l.index==b ? t:0);
    weight+=.16f*((l.index==min(a+2,4u) ? 1-t:0)+(l.index==min(b+2,4u) ? t:0));
    float2 now=float2(points[j],points[j+1]),old=float2(last[j],last[j+1]);
    float2 motion=(now-old)*(.5f*l.scale/l.divisor);
    if(length(now-old)>260)motion=0;
    float ss=max(.47f,l.sigma*l.scale/l.divisor);
    float2 extent=ceil(abs(motion)*.5f+3.15f*ss);
    const float2 corners[6]={float2(-1,-1),float2(1,-1),float2(-1,1),float2(-1,1),float2(1,-1),float2(1,1)};
    float2 offset=corners[vertexIndex]*extent;
    float2 pos=(now*l.scale+.5f)/l.divisor+offset;
    Fragment out;
    out.pos=(weight*points[j+2]<.0001f)?float4(-3,-3,0,1):float4(pos/float2(l.width,l.height)*float2(2,-2)+float2(-1,1),0,1);
    out.xy=offset/ss;
    out.travel=motion/ss;
    out.rgb=float3(points[j+4],points[j+5],points[j+6])*points[j+2]*weight*l.gain*l.scale*l.scale/(6.283185f*ss*ss*l.divisor*l.divisor);
    return out;
}
fragment half4 deposit(Fragment in [[stage_in]]) {
    uint n=clamp((uint)ceil(length(in.travel)*.72f),1u,16u);
    float sum=0;
    for(uint k=0;k<n;k++){
        float2 delta=in.xy+in.travel*((k+.5f)/n-.5f);
        sum+=fast::exp(-.5f*dot(delta,delta));
    }
    return half4(half3(in.rgb*(sum/n)),0);
}
kernel void finish(texture2d<float,access::sample> a [[texture(0)]],texture2d<float,access::sample> b [[texture(1)]],
    texture2d<float,access::sample> c [[texture(2)]],texture2d<float,access::sample> d [[texture(3)]],
    texture2d<float,access::sample> e [[texture(4)]],device uchar *out [[buffer(0)]],uint2 p [[thread_position_in_grid]]) {
    uint width=a.get_width(),height=a.get_height();if(p.x>=width || p.y>=height)return;
    constexpr sampler s(coord::normalized,address::clamp_to_edge,filter::linear);
    float2 uv=(float2(p)+.5f)/float2(width,height);
    float3 field=a.sample(s,uv).rgb+b.sample(s,uv).rgb+c.sample(s,uv).rgb+d.sample(s,uv).rgb+e.sample(s,uv).rgb;
    float3 bg=mix(float3(.00017,.00032,.00049),float3(.00030,.00059,.00040),uv.y);
    float3 l=pow(1-fast::exp(-(11*field+bg)),float3(1/2.2f));
    uint index=(p.y*width+p.x)*3;
    out[index]=uchar(clamp(l.r*255+.5f,0.f,255.f));out[index+1]=uchar(clamp(l.g*255+.5f,0.f,255.f));out[index+2]=uchar(clamp(l.b*255+.5f,0.f,255.f));
}
)MSL";
struct Layer {float w,h,s,div,sigma,gain;unsigned index;};
struct Lens {
    id<MTLDevice> device; id<MTLCommandQueue> queue; id<MTLRenderPipelineState> splat;
    id<MTLComputePipelineState> tone; id<MTLTexture> planes[5];
    id<MTLBuffer> pos,last,output; size_t capacity;unsigned w,h; Layer layers[5];
};
extern "C" Lens* lens_create(unsigned w,unsigned h) { @autoreleasepool {
    Lens *l=new Lens{};l->w=w;l->h=h;l->device=MTLCreateSystemDefaultDevice();if(!l->device){delete l;return nullptr;}
    NSError *err=nil;id<MTLLibrary> lib=[l->device newLibraryWithSource:source options:nil error:&err];
    if(!lib){fprintf(stderr,"%s\n",err.localizedDescription.UTF8String);delete l;return nullptr;}
    auto desc=[[MTLRenderPipelineDescriptor alloc] init];
    desc.vertexFunction=[lib newFunctionWithName:@"pointVertex"];desc.fragmentFunction=[lib newFunctionWithName:@"deposit"];
    auto attachment=desc.colorAttachments[0];attachment.pixelFormat=MTLPixelFormatRGBA16Float;
    attachment.blendingEnabled=YES;attachment.sourceRGBBlendFactor=MTLBlendFactorOne;attachment.destinationRGBBlendFactor=MTLBlendFactorOne;
    l->splat=[l->device newRenderPipelineStateWithDescriptor:desc error:&err];l->tone=[l->device newComputePipelineStateWithFunction:[lib newFunctionWithName:@"finish"] error:&err];
    if(!l->splat||!l->tone){fprintf(stderr,"%s\n",err.localizedDescription.UTF8String);delete l;return nullptr;}
    l->queue=[l->device newCommandQueue];
    const unsigned div[]={1,2,2,4,8};const float sigma[]={1,2.1,4.8,10.5,23},gain[]={1,1.55,2.7,5.2,10};
    for(unsigned i=0;i<5;i++){
        unsigned dw=(w+div[i]-1)/div[i],dh=(h+div[i]-1)/div[i];
        auto td=[MTLTextureDescriptor texture2DDescriptorWithPixelFormat:MTLPixelFormatRGBA16Float width:dw height:dh mipmapped:NO];
        td.usage=MTLTextureUsageRenderTarget|MTLTextureUsageShaderRead;td.storageMode=MTLStorageModePrivate;
        l->planes[i]=[l->device newTextureWithDescriptor:td];l->layers[i]={(float)dw,(float)dh,w/1920.f,(float)div[i],sigma[i],gain[i],i};
    }
    l->output=[l->device newBufferWithLength:(size_t)w*h*3 options:MTLResourceStorageModeShared];
    return l;
}}
extern "C" int lens_draw(Lens *l,const float *pos,const float *last,unsigned count,unsigned char *out){ @autoreleasepool {
    size_t bytes=(size_t)count*7*sizeof(float);
    if(bytes>l->capacity){l->pos=[l->device newBufferWithLength:bytes options:MTLResourceStorageModeShared];l->last=[l->device newBufferWithLength:bytes options:MTLResourceStorageModeShared];l->capacity=bytes;}
    memcpy(l->pos.contents,pos,bytes);memcpy(l->last.contents,last,bytes);
    auto command=[l->queue commandBuffer];
    for(unsigned i=0;i<5;i++){
        auto rp=[MTLRenderPassDescriptor renderPassDescriptor];rp.colorAttachments[0].texture=l->planes[i];
        rp.colorAttachments[0].loadAction=MTLLoadActionClear;rp.colorAttachments[0].storeAction=MTLStoreActionStore;
        auto enc=[command renderCommandEncoderWithDescriptor:rp];[enc setRenderPipelineState:l->splat];
        [enc setVertexBuffer:l->pos offset:0 atIndex:0];[enc setVertexBuffer:l->last offset:0 atIndex:1];
        [enc setVertexBytes:&l->layers[i] length:sizeof(Layer) atIndex:2];
        [enc drawPrimitives:MTLPrimitiveTypeTriangle vertexStart:0 vertexCount:6 instanceCount:count];[enc endEncoding];
    }
    auto enc=[command computeCommandEncoder];[enc setComputePipelineState:l->tone];
    for(unsigned i=0;i<5;i++)[enc setTexture:l->planes[i] atIndex:i];[enc setBuffer:l->output offset:0 atIndex:0];
    [enc dispatchThreads:MTLSizeMake(l->w,l->h,1) threadsPerThreadgroup:MTLSizeMake(16,16,1)];[enc endEncoding];
    [command commit];[command waitUntilCompleted];if(command.status==MTLCommandBufferStatusError){fprintf(stderr,"%s\n",command.error.localizedDescription.UTF8String);return 1;}
    memcpy(out,l->output.contents,(size_t)l->w*l->h*3);return 0;
}}
extern "C" void lens_destroy(Lens *l){delete l;}
