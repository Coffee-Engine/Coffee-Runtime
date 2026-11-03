precision mediump float;

attribute vec2 a_position;
attribute vec2 a_texcoord;

varying vec2 v_texcoord;

uniform mat3 u_transform;
uniform mat4 u_projection;

uniform sampler2D u_texture;

void vertex() {
    vec2 transformed = (vec3(a_position, 1) * u_transform).xy;
    gl_Position = vec4(transformed, 0, 1) * u_projection;
    v_texcoord = a_texcoord;
}

void fragment() {
    gl_FragColor = texture2D(u_texture, v_texcoord);
    if (gl_FragColor.w == 0.0) { discard; }
}