import { 
    DrawMode, registerDrawMode,
    getShader, loadShader,
    getProjectionMatrix,

    getMissingTexture,
    DS, DSI
} from "../main.mjs"

registerDrawMode("sprite", class extends DrawMode {
    constructor() {
        super();

        //Create the quad used in drawing sprites
        this.quad = DSI.buffersFromJSON({
            a_position: [
                -0.5,  0.5,
                 0.5,  0.5,
                 0.5, -0.5,
                -0.5, -0.5,
            ],

            a_texcoord: [
                0, 0,
                1, 0,
                1, 1,
                0, 1
            ],

            __INDICIES__: [
                0, 1, 2,
                0, 2, 3
            ]
        });

        //Load the default sprite shader if it doesn't exist
        loadShader("sprite", "src/renderer/shaders/sprite.glsl");
    }

    enter() {
        //Set the current shader to sprite
        this.currentShader = getShader("sprite");
        this.currentShader.setBuffers(this.quad);
    }

    draw(data) {
        //Make sure we have the needed data
        //This means, matrix, texture, and shader
        if (!DS.existsAndIs(data.matrix, DS.Matrix3)) data.matrix = DS.Matrix3.identity();
        if (!DS.existsAndIs(data.texture, DS.Texture)) data.texture = getMissingTexture();
        if (!DS.existsAndIs(data.shader, DS.Shader)) data.shader = getShader("sprite");
        
        //If we aren't using the same shader as before set the buffers to the new shader
        if (this.currentShader != data.shader) {
            this.currentShader = data.shader;
            this.currentShader.setBuffers(this.quad);
        }

        //Set the uniforms and draw
        this.currentShader.setUniforms({
            "u_transform": data.matrix.scale(data.texture.width, data.texture.height),
            "u_projection": getProjectionMatrix("2D"),
            
            "u_texture": data.texture
        });

        this.currentShader.drawFromBuffers(6);
    }
});