// ============================================================
// Fog of War Fragment Shader
// Phase 2: Full GPU-accelerated 3-state fog implementation
// ============================================================

// Uniforms:
// uniform sampler2D u_fogTexture;    // R=unexplored, G=shrouded, B=visible
// uniform vec3 u_fogColorUnexplored; // #000000
// uniform vec3 u_fogColorShrouded;   // #0B0F17 at 60% opacity
// uniform float u_time;

// varying vec2 v_uv;

// void main() {
//   vec4 fogData = texture2D(u_fogTexture, v_uv);
//   float visibility = fogData.b;
//   float shrouded = fogData.g;
//
//   vec3 color = mix(u_fogColorUnexplored, u_fogColorShrouded, shrouded);
//   float alpha = 1.0 - visibility;
//
//   // Animate shrouded areas with subtle noise
//   alpha *= 0.9 + 0.1 * sin(u_time * 0.5 + v_uv.x * 10.0);
//
//   gl_FragColor = vec4(color, alpha);
// }
