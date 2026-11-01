precision mediump float;

attribute vec4 a_position;
attribute vec4 a_color;

varying vec4 v_color;

uniform mat4 u_projection;

void vertex() {
    gl_Position = vec4(a_position.xyz, 1) * u_projection;
    gl_PointSize = 10.0;

    v_color = a_color;
}

void fragment() {
    gl_FragColor = v_color;
}