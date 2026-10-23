import { 
    DrawMode, registerDrawMode,
    getShader, loadShader,

    missingTexture,
    DS, DSI
} from "../main.mjs"

registerDrawMode("shape", class extends DrawMode {
    constructor() {
        super();

        //Create the quad used in drawing sprites
        this.data = {
            a_position: new Float32Array(4 * 10000),
            a_texcoord: new Float32Array(2 * 10000),
            a_color: new Float32Array(4 * 10000)
        };

        this.buffers = DSI.buffersFromJSON(this.data);

        //Load the default shaders if they don't exist
        loadShader("untexturedShape", "src/renderer/shaders/shapeUntextured.glsl");
        loadShader("texturedShape", "src/renderer/shaders/shapeTextured.glsl");
    }

    enter() {
        //Set the current shader to sprite
        this.currentTexture = null;
        this.currentShader = null;
        this.isLine = false;
        this.pointCount = 0;
    }

    //For drawing the final shape
    finalizeAndRender() {

        //Set the buffers and draw
        this.buffers.setData(this.data);
        this.currentShader.setBuffers(this.buffers);

        if (this.currentTexture) this.currentShader.setUniform("u_texture", this.currentTexture);

        this.currentShader.drawFromBuffers(
            this.pointCount,
            (this.isLine) ? DSI.RENDER_TYPE.POINTS : DSI.RENDER_TYPE.TRIANGLES
        );
        
        //Then reset the point count
        this.pointCount = 0;
    }

    draw(data) {
        //Make sure we have the needed data
        //This means, matrix, texture, and shader
        data.isLine = data.isLine == true;
        data.texture = (DS.existsAndIs(data.texture, DS.Texture)) ? data.texture : null;
        data.shader = getShader((data.texture && !data.isLine) ? "texturedShape" : "untexturedShape");

        //If we are not drawing the same type of shape, render the last group.
        if (
            this.pointCount > 0 && (
                data.isLine != this.isLine ||
                data.texture != this.currentTexture ||
                data.shader != this.currentShader
            )
        ) {
            this.finalizeAndRender();

            //Update existing values to new ones
            this.currentTexture = data.texture;
            this.currentShader = data.shader;
            this.isLine = data.isLine;
        }
        else if (this.pointCount == 0) {
            //Update existing values be ours
            this.currentTexture = data.texture;
            this.currentShader = data.shader;
            this.isLine = data.isLine;
        }

        //Make sure we won't overflow the points
        if (this.pointCount + ((data.isLine) ? 2 : 3) >= 10000) this.finalizeAndRender();

        //Get position in data arrays
        const v2Pos = this.pointCount * 2;
        const v4Pos = this.pointCount * 4;

        //Finally we can append data
        if (data.isLine) {
            if ((!DS.existsAndIs(data.startPosition, DS.Vector3)) || (!DS.existsAndIs(data.endPosition, DS.Vector3)))
                return;
            
            //Add the positions of each point
            this.data.a_position[v4Pos+0] = data.startPosition.x; 
            this.data.a_position[v4Pos+1] = data.startPosition.y; 
            this.data.a_position[v4Pos+2] = data.startPosition.z;

            this.data.a_position[v4Pos+4] = data.endPosition.x;
            this.data.a_position[v4Pos+5] = data.endPosition.y;
            this.data.a_position[v4Pos+6] = data.endPosition.z;

            //Then append the sizes
            this.data.a_position[v4Pos+3] = Math.max(0, DS.cleanNumber(data.startWidth));
            this.data.a_position[v4Pos+7] = Math.max(0, DS.cleanNumber(data.endWidth));

            //If we have the colours parse and append them, otherwise draw white
            const startValue = (DS.existsAndIs(data.startColor, Color)) ? data.startColor._UNIFORM_VALUE_ : [ 1, 1, 1, 1 ];
            const endValue = (DS.existsAndIs(data.endColor, Color)) ? data.endColor._UNIFORM_VALUE_ : startValue;

            //Add it to the array
            this.data.a_color[v4Pos + 0] = startValue[0];
            this.data.a_color[v4Pos + 1] = startValue[1];
            this.data.a_color[v4Pos + 2] = startValue[2];
            this.data.a_color[v4Pos + 3] = startValue[3];

            this.data.a_color[v4Pos + 4] = endValue[0];
            this.data.a_color[v4Pos + 5] = endValue[1];
            this.data.a_color[v4Pos + 6] = endValue[2];
            this.data.a_color[v4Pos + 7] = endValue[3];
        }
        else {
            if (
                (!DS.existsAndIs(data.point1Position, DS.Vector3)) ||
                (!DS.existsAndIs(data.point2Position, DS.Vector3)) ||
                (!DS.existsAndIs(data.point3Position, DS.Vector3))
            )
                return;
            
            //Add the positions of each point
            this.data.a_position[v4Pos+0] = data.point1Position.x; 
            this.data.a_position[v4Pos+1] = data.point1Position.y; 
            this.data.a_position[v4Pos+2] = data.point1Position.z;
            this.data.a_position[v4Pos+3] = 0;

            this.data.a_position[v4Pos+4] = data.point2Position.x;
            this.data.a_position[v4Pos+5] = data.point2Position.y;
            this.data.a_position[v4Pos+6] = data.point2Position.z;
            this.data.a_position[v4Pos+7] = 0;

            this.data.a_position[v4Pos+8 ] = data.point3Position.x;
            this.data.a_position[v4Pos+9 ] = data.point3Position.y;
            this.data.a_position[v4Pos+10] = data.point3Position.z;
            this.data.a_position[v4Pos+11] = 0;

            //If we have the colours parse and append them, otherwise draw white
            const point1Value = (DS.existsAndIs(data.point1Color, Color)) ? data.point1Color._UNIFORM_VALUE_ : [ 1, 1, 1, 1 ];
            const point2Value = (DS.existsAndIs(data.point2Color, Color)) ? data.point2Color._UNIFORM_VALUE_ : point1Value;
            const point3Value = (DS.existsAndIs(data.point3Color, Color)) ? data.point3Color._UNIFORM_VALUE_ : point1Value;

            //Add it to the array
            this.data.a_color[v4Pos + 0] = point1Value[0];
            this.data.a_color[v4Pos + 1] = point1Value[1];
            this.data.a_color[v4Pos + 2] = point1Value[2];
            this.data.a_color[v4Pos + 3] = point1Value[3];

            this.data.a_color[v4Pos + 4] = point2Value[0];
            this.data.a_color[v4Pos + 5] = point2Value[1];
            this.data.a_color[v4Pos + 6] = point2Value[2];
            this.data.a_color[v4Pos + 7] = point2Value[3];

            this.data.a_color[v4Pos + 8 ] = point3Value[0];
            this.data.a_color[v4Pos + 9 ] = point3Value[1];
            this.data.a_color[v4Pos + 10] = point3Value[2];
            this.data.a_color[v4Pos + 11] = point3Value[3];
        }

        this.pointCount += (data.isLine) ? 2 : 3;
    }

    exit() {
        if (this.pointCount > 0) this.finalizeAndRender();
    }
});