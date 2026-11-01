precision mediump float;

attribute vec4 a_position;
attribute vec2 a_texcoord;
attribute vec4 a_color;

varying vec2 v_texcoord;
varying vec4 v_color;

uniform mat4 u_projection;
uniform sampler2D u_texture;

void vertex() {
    gl_Position = vec4(a_position.xyz, 1) * u_projection;
    v_texcoord = a_texcoord;
    v_color = a_color;
}

void fragment() {
    gl_FragColor = texture2D(u_texture, v_texcoord) * v_color;
}