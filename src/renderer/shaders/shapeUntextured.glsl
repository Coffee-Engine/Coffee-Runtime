precision mediump float;

attribute vec4 a_position;
attribute vec4 a_color;

varying vec4 v_color;

void vertex() {
    gl_Position = vec4(a_position.xyz, 1);
    gl_PointSize = 10.0;

    v_color = a_color;
}

void fragment() {
    gl_FragColor = v_color;
}