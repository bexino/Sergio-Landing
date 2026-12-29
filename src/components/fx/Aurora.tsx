import { ShaderCanvas } from './ShaderCanvas'

/** 极光背景：域扭曲 fbm + 四层流动光幕，品牌橙为主、少量冷紫点缀。 */
const fragment = `
precision highp float;
uniform float uTime;
uniform vec2 uResolution;
uniform vec2 uMouse;
varying vec2 vUv;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = mat2(1.6, 1.2, -1.2, 1.6) * p;
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 p = (gl_FragCoord.xy - 0.5 * uResolution.xy) / uResolution.y;
  float t = uTime * 0.05;
  p += (uMouse - 0.5) * 0.28;

  vec2 q = vec2(fbm(p * 1.2 + vec2(0.0, t)), fbm(p * 1.2 + vec2(5.2, -t)));
  vec2 r = vec2(
    fbm(p * 1.8 + 2.5 * q + vec2(1.7, 9.2) + 0.10 * t),
    fbm(p * 1.8 + 2.5 * q + vec2(8.3, 2.8) - 0.08 * t)
  );
  float f = fbm(p * 1.4 + 2.2 * r);

  float curtain = 0.0;
  for (int i = 0; i < 4; i++) {
    float fi = float(i);
    float y = 0.18 + 0.13 * fi + 0.09 * sin(p.x * (1.3 + fi * 0.45) + uTime * 0.11 + fi * 1.9);
    float band = smoothstep(0.30, 0.0, abs(p.y - y + 0.42));
    curtain += band * (0.3 + 0.7 * f);
  }

  vec3 deep = vec3(0.047, 0.047, 0.047);
  vec3 brand = vec3(1.0, 0.322, 0.0);
  vec3 hot = vec3(1.0, 0.70, 0.36);
  vec3 cool = vec3(0.43, 0.36, 1.0);

  vec3 col = deep;
  col += brand * pow(curtain * 0.42, 1.25) * 0.9;
  col += hot * pow(max(f - 0.52, 0.0) * 1.5, 2.0) * 0.35;
  col += cool * smoothstep(0.45, 0.95, r.x) * 0.18 * (0.4 + 0.6 * curtain);

  col *= 1.0 - 0.75 * smoothstep(0.25, 1.15, length(p));
  gl_FragColor = vec4(col, 1.0);
}
`

export function Aurora({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return <ShaderCanvas fragment={fragment} className={className} style={style} />
}
