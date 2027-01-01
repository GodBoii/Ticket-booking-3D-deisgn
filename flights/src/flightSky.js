import * as T from "three";

// The cloud bank wraps the horizon. A separate, world-anchored cloud layer
// below it lets the camera look down along the wing and through the cutaway.
export function flightSky(scene, photograph, refresh) {
  const below = new T.TextureLoader().load("/materials/clouds.webp", refresh);
  below.colorSpace = T.SRGBColorSpace;
  below.wrapS = below.wrapT = T.MirroredRepeatWrapping;
  below.anisotropy = 8;
  const material = new T.ShaderMaterial({
    uniforms: {
      sky: { value: photograph },
      below: { value: below },
      drift: { value: 0 },
    },
    side: T.BackSide,
    depthWrite: false,
    vertexShader: `
      varying vec3 ray;
      void main(){
        ray=position;
        gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
      }`,
    fragmentShader: `
      uniform sampler2D sky,below; uniform float drift;
      varying vec3 ray;
      vec3 photo(vec2 p){
        return texture2D(sky,vec2(.004,.505)+p*vec2(.492,.49)).rgb;
      }
      void main(){
        vec3 v=normalize(ray);
        float x=fract(atan(v.z,v.x)*.31831+.72+drift*.22);
        float y=.492+asin(v.y)*.72;
        float band=clamp(y,.006,.99);
        vec3 horizon=mix(photo(vec2(.88+.108*x,band)),photo(vec2(.008+x*.872,band)),smoothstep(0.,.11,x));
        vec3 c=mix(horizon,vec3(.014,.071,.232),smoothstep(.81,1.23,y));
        if(v.y<-.18){
          vec2 p=(cameraPosition.xz-v.xz*265./v.y)*vec2(.00104,.00156);
          vec2 uv=mat2(.86,-.51,.51,.86)*p+vec2(.46,.53+drift);
          vec3 deck=texture2D(below,uv).rgb;
          c=mix(c,deck,smoothstep(.18,.48,-v.y));
        }
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`,
  });
  const dome = new T.Mesh(new T.SphereGeometry(540, 48, 28), material);
  dome.frustumCulled = false;
  dome.renderOrder = -10;
  scene.add(dome);
  return {
    update(seconds) {
      material.uniforms.drift.value = seconds * 0.0036;
    },
    dispose() {
      dome.removeFromParent();
      dome.geometry.dispose();
      below.dispose();
      material.dispose();
    },
  };
}
