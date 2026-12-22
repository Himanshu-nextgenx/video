import { useFrame } from "@react-three/fiber";
import { useLayoutEffect, useMemo } from "react";
import * as T from "three";
import { ease, type Clock } from "./time";

// This callback overrides only the draw pass. No elapsed clock enters the pose.
export function Focus({ a }: { a: Clock }) {
  const pass = useMemo(() => {
    const target = new T.WebGLRenderTarget(1920, 1080, {
      depthTexture: new T.DepthTexture(1920, 1080),
      samples: 2,
    });
    const screen = new T.Scene(),
      cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const material = new T.ShaderMaterial({
      uniforms: {
        rgb: { value: target.texture },
        z: { value: target.depthTexture },
        focus: { value: 1 },
      },
      vertexShader:
        "varying vec2 xy; void main(){xy=uv;gl_Position=vec4(position.xy,0.,1.);}",
      fragmentShader: `varying vec2 xy;
 uniform sampler2D rgb,z;
 uniform float focus;
 void main(){
 float d=texture2D(z,xy).x;
 float inv=(1.-d)/.025+d/250.;
 float radius=min(10.,abs(inv-1./focus)*14.);
 vec3 acc=texture2D(rgb,xy).rgb;
 if(radius>.5){
 vec2 dir=vec2(.0,1.);
 for(int i=0;i<18;i++){
 dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
 vec2 at=xy+dir*sqrt((float(i)+.5)/18.)*radius/vec2(1920.,1080.);
 acc+=texture2D(rgb,at).rgb;
 }
 acc/=19.;
 }
 gl_FragColor=vec4(acc,1.);
 #include <colorspace_fragment>
 }`,
    });
    const plane = new T.PlaneGeometry(2, 2);
    screen.add(new T.Mesh(plane, material));
    return { target, screen, cam, material, plane };
  }, []);
  useLayoutEffect(
    () => () => {
      pass.target.dispose();
      pass.plane.dispose();
      pass.material.dispose();
    },
    [pass],
  );
  useFrame(({ gl, scene, camera }) => {
    const rack = ease((a.local - 16) / 67) * (1 - ease((a.local - 105) / 35));
    pass.material.uniforms.focus.value = 0.91 + 0.94 * rack;
    gl.setRenderTarget(pass.target);
    gl.render(scene, camera);
    gl.setRenderTarget(null);
    gl.render(pass.screen, pass.cam);
  }, 1);
  return null;
}
