import * as T from "three";

// The cloud bank wraps the horizon. A separate, world-anchored cloud layer
// below it lets the camera look down along the wing and through the cutaway.
export function flightSky(scene, photograph) {
  const material = new T.ShaderMaterial({
    uniforms: { sky: { value: photograph } },
    side: T.BackSide,
    depthWrite: false,
    vertexShader: `
      varying vec3 ray;
      void main(){
        ray=position;
        gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
      }`,
    fragmentShader: `
      uniform sampler2D sky;
      varying vec3 ray;
      vec3 photo(vec2 p){
        return texture2D(sky,vec2(.004,.505)+p*vec2(.492,.49)).rgb;
      }
      // Overlap neighbouring patches with independent offsets to avoid a
      // mirrored seam under the aircraft when circling the fuselage.
      vec3 patchCloud(vec2 pos,vec2 cell){
        vec2 offset=fract(sin(vec2(dot(cell,vec2(13.27,61.5)),dot(cell,vec2(72.1,14.8))))*3175.42);
        vec2 uv=(pos-cell+1.)*.5;
        return photo(uv*vec2(.72,.256)+offset*vec2(.26,.049));
      }
      vec3 cloudBank(vec2 p){
        vec2 tile=floor(p);
        vec2 f=smoothstep(.08,.92,fract(p));
        return mix(mix(patchCloud(p,tile),patchCloud(p,tile+vec2(1.,0.)),f.x),
                   mix(patchCloud(p,tile+vec2(0.,1.)),patchCloud(p,tile+1.),f.x),f.y);
      }
      void main(){
        vec3 v=normalize(ray);
        float x=fract(atan(v.z,v.x)*.31831+.72);
        float y=.492+asin(v.y)*.72;
        float band=clamp(y,.006,.99);
        vec3 horizon=mix(photo(vec2(.88+.108*x,band)),photo(vec2(.008+x*.872,band)),smoothstep(0.,.11,x));
        vec3 c=mix(horizon,vec3(.014,.071,.232),smoothstep(.81,1.23,y));
        if(v.y<-.26){
          vec2 p=(cameraPosition.xz-v.xz*135./v.y)*.0049;
          vec3 deck=cloudBank(vec2(p.x+p.y*.29,p.y*1.76-p.x*.48)+vec2(.24,.57));
          c=mix(c,deck,smoothstep(.26,.53,-v.y));
        }
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`,
  });
  const dome = new T.Mesh(new T.SphereGeometry(540, 48, 28), material);
  dome.frustumCulled = false;
  dome.renderOrder = -10;
  scene.add(dome);
  return () => {
    dome.removeFromParent();
    dome.geometry.dispose();
    material.dispose();
  };
}
