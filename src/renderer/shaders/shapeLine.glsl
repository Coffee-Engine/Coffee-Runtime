precision mediump float;

attribute vec4 a_position;
attribute vec4 a_linePos;
attribute vec4 a_color;

varying vec3 v_position;
varying vec4 v_linePos;
varying vec4 v_color;

void vertex() {
    gl_Position = vec4(a_position.xyz, 1);
    v_position = a_position.xyw;

    v_linePos = a_linePos;
    v_color = a_color;
}

//Line drawing is rather simple
float distanceToPoint(vec2 point) {
    vec2 a2b = v_linePos.zw - v_linePos.xy;
    vec2 a2p = point - v_linePos.xy;

    float l = length(a2b);
    float t = max(min(1.0, dot(a2p, a2b) / (l * l)), 0.0);

    return length(point - (v_linePos.xy + (a2b * t)));
}

void fragment() {
    if (distanceToPoint(v_position.xy) > v_position.z) { discard; }
    gl_FragColor = v_color;
}