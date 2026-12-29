import { ShaderCanvas } from './ShaderCanvas'

/** 光束背景：自画面上方发散的锥形光柱，角度随时间缓慢摆动。 */
const fragment = `
precision highp float;
uniform float uTime;
uniform vec2 uResolution;
uniform vec2 uMouse;
varying vec2 vUv;

void main() {
  vec2 uv = vUv;
  vec2 origin = vec2(0.5 + (uMouse.x - 0.5) * 0.3, 1.18);
  vec2 d = uv - origin;
  float ang = atan(d.x, -d.y);
  float dist = length(d);

  float rays = 0.5 + 0.5 * sin(ang * 22.0 + uTime * 0.22);
  rays *= 0.55 + 0.45 * sin(ang * 9.0 - uTime * 0.16 + 1.3);
  rays *= 0.65 + 0.35 * sin(ang * 41.0 + uTime * 0.37);

  float fall = smoothstep(1.45, 0.05, dist);
  float glow = smoothstep(0.95, 0.0, dist);

  vec3 deep = vec3(0.047, 0.047, 0.047);
  vec3 brand = vec3(1.0, 0.322, 0.0);
  vec3 hot = vec3(1.0, 0.78, 0.48);

  vec3 col = deep;
  col += brand * rays * fall * 0.5;
  col += hot * pow(glow, 3.0) * 0.3;

  gl_FragColor = vec4(col, 1.0);
}
`

export function LightRays({
  className,
  style,
}: {
  className?: string
  style?: React.CSSProperties
}) {
  return <ShaderCanvas fragment={fragment} className={className} style={style} />
}
