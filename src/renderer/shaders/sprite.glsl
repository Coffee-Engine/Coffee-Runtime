precision mediump float;

attribute vec2 a_position;
attribute vec2 a_texcoord;

varying vec2 v_texcoord;

uniform sampler2D u_texture;

void vertex() {
    gl_Position = vec4(a_position, 0, 1);
    v_texcoord = a_texcoord;
}

void fragment() {
    gl_FragColor = texture2D(u_texture, v_texcoord);
}