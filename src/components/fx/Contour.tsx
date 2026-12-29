import { ShaderCanvas } from './ShaderCanvas'

/**
 * 等高线背景：把噪声场切成等高带，只画带边界——像一张地形图。
 * 品牌橙细线 + 每四条加粗一次（计曲线），暖黑底色。
 * 线宽用有限差分求出的梯度归一化（不依赖 GL_OES_standard_derivatives，
 * 无头环境与老显卡上也能编译），无论等高带疏密都是均匀细线。
 * 特意避开封面的橙色极光与斜体页的光束。
 */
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

float fieldAt(vec2 q, float t) {
  return fbm(q * 1.25 + vec2(t, -t * 0.6));
}

void main() {
  vec2 p = (gl_FragCoord.xy - 0.5 * uResolution.xy) / uResolution.y;
  float t = uTime * 0.016;
  vec2 q = p + (uMouse - 0.5) * 0.05;

  float field = fieldAt(q, t);
  float bands = field * 16.0;

  // 有限差分求梯度 → 每像素跨过多少条等高带
  float e = 0.003;
  float gx = fieldAt(q + vec2(e, 0.0), t) - field;
  float gy = fieldAt(q + vec2(0.0, e), t) - field;
  float perPixel = length(vec2(gx, gy)) / e * 16.0 / uResolution.y;

  // 到最近一条等高线的像素距离
  float toLine = (0.5 - abs(fract(bands) - 0.5)) / max(perPixel, 0.0005);
  float line = 1.0 - smoothstep(0.0, 1.3, toLine);

  // 每四条加粗一次，充当计曲线
  float toMajor = (0.5 - abs(fract(bands * 0.25) - 0.5)) / max(perPixel * 0.25, 0.0005);
  float major = 1.0 - smoothstep(0.0, 2.2, toMajor);

  vec3 deep = vec3(0.043, 0.043, 0.045);
  vec3 brand = vec3(1.0, 0.322, 0.0);
  vec3 warm = vec3(0.16, 0.07, 0.02);

  vec3 col = deep + warm * field * 0.5;
  col += brand * line * 0.30;
  col += brand * major * 0.55;

  float glow = smoothstep(1.05, 0.0, length(p - vec2(0.72, -0.48)));
  col += brand * glow * glow * 0.08;

  col *= 1.0 - 0.82 * smoothstep(0.12, 1.15, length(p));
  gl_FragColor = vec4(col, 1.0);
}
`

export function Contour({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return <ShaderCanvas fragment={fragment} className={className} style={style} />
}
