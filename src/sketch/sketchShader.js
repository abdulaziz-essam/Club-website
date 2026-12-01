/**
 * sketchShader — full-screen pass that turns a rendered 3D frame into a
 * chalk drawing on a dark board:
 *  - outlines from depth jumps (silhouettes) and colour jumps (details)
 *  - chalk hatching where the scene is lit, denser the brighter it is (uHatch)
 *  - a faint wash of the original colours so places stay recognisable
 *  - everything wobbles and "boils" a few times a second, like hand animation
 */

export const sketchVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`

export const sketchFragment = /* glsl */ `
  uniform sampler2D tColor;
  uniform sampler2D tDepth;
  uniform vec2 uResolution;
  uniform float uTime;
  uniform float uNear;
  uniform float uFar;
  uniform float uTransparent;  // 1 = leave the background see-through
  uniform float uTint;         // how much original colour shows through
  uniform float uLineWidth;
  uniform float uHatch;        // strength of the chalk hatching
  uniform float uDetail;       // strength of outlines from colour changes (textures, text)
  uniform vec3 uBoard;
  uniform vec3 uChalk;
  varying vec2 vUv;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
  }

  float rawDepth(vec2 uv) { return texture2D(tDepth, uv).x; }
  float logDepth(vec2 uv) {
    float z = rawDepth(uv) * 2.0 - 1.0;
    float d = (2.0 * uNear * uFar) / (uFar + uNear - z * (uFar - uNear));
    return log(d);
  }
  float luma(vec2 uv) {
    vec3 c = texture2D(tColor, uv).rgb;
    return sqrt(dot(c, vec3(0.299, 0.587, 0.114)));   // roughly perceptual
  }

  /* one family of hand-drawn hatch strokes, broken into dashes */
  float hatch(vec2 p, float angle, float spacing, float seed) {
    float s = sin(angle), c = cos(angle);
    vec2 q = vec2(c * p.x - s * p.y, s * p.x + c * p.y);
    q.x += noise(q * 0.015 + seed) * 6.0;                     // strokes bend a little
    float line = abs(fract(q.x / spacing) - 0.5) * spacing;   // px from stroke centre
    float stroke = 1.0 - smoothstep(0.35, 1.25, line);
    float dash = smoothstep(0.25, 0.45, noise(vec2(q.x / spacing * 3.1, q.y * 0.035) + seed));
    return stroke * dash;
  }

  void main() {
    float frame = floor(uTime * 6.0);                         // boil at 6 fps
    vec2 jitter = vec2(noise(vUv * vec2(11.0, 8.0) + frame * 1.7),
                       noise(vUv * vec2(8.0, 11.0) + frame * 2.3 + 19.0)) - 0.5;
    vec2 uv = vUv + jitter * 3.0 / uResolution;               // ~3px wobble
    vec2 px = uLineWidth / uResolution;

    /* Sobel on log-depth and on brightness */
    float d[9]; float l[9];
    int k = 0;
    for (int y = -1; y <= 1; y++) {
      for (int x = -1; x <= 1; x++) {
        vec2 o = vec2(float(x), float(y)) * px;
        d[k] = logDepth(uv + o);
        l[k] = luma(uv + o);
        k++;
      }
    }
    float dgx = d[2] + 2.0 * d[5] + d[8] - d[0] - 2.0 * d[3] - d[6];
    float dgy = d[6] + 2.0 * d[7] + d[8] - d[0] - 2.0 * d[1] - d[2];
    float lgx = l[2] + 2.0 * l[5] + l[8] - l[0] - 2.0 * l[3] - l[6];
    float lgy = l[6] + 2.0 * l[7] + l[8] - l[0] - 2.0 * l[1] - l[2];
    float depthEdge = smoothstep(0.06, 0.22, length(vec2(dgx, dgy)));
    float colourEdge = smoothstep(0.3, 0.7, length(vec2(lgx, lgy)));
    float edge = max(depthEdge, colourEdge * uDetail);
    edge *= 0.7 + 0.6 * noise(gl_FragCoord.xy * 0.045 + frame);  // uneven chalk pressure
    edge = clamp(edge, 0.0, 1.0);

    bool isBackground = rawDepth(uv) > 0.99999;
    vec3 colour = texture2D(tColor, uv).rgb;
    float light = luma(uv);

    /* chalk hatching: more layers the brighter the surface */
    vec2 fc = gl_FragCoord.xy + jitter * 4.0;
    float shade = hatch(fc, 0.78, 7.0, frame * 0.37) * smoothstep(0.30, 0.50, light)
                + hatch(fc, -0.78, 7.5, frame * 0.53 + 7.0) * smoothstep(0.52, 0.70, light)
                + hatch(fc, 0.05, 6.0, frame * 0.71 + 3.0) * smoothstep(0.72, 0.90, light);
    shade = min(shade, 1.4);

    float grain = 0.9 + 0.2 * hash(floor(gl_FragCoord.xy * 0.5) + frame);

    vec3 board = uBoard * grain;
    vec3 wash = mix(board, colour, uTint);
    vec3 outColour = wash + uChalk * shade * uHatch;
    outColour = mix(outColour, uChalk, edge * 0.92);
    float alpha = 1.0;

    if (isBackground) {
      outColour = mix(board, uChalk, edge * 0.92);
      alpha = uTransparent > 0.5 ? edge * 0.9 : 1.0;
    }

    gl_FragColor = vec4(outColour, alpha);
    #include <colorspace_fragment>
  }
`
