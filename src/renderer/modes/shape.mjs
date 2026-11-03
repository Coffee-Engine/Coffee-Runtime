import { 
    DrawMode, registerDrawMode,
    getShader, loadShader,
    getProjectionMatrix,

    getMissingTexture,
    DS, DSI
} from "../main.mjs"

registerDrawMode("shape", class extends DrawMode {
    constructor() {
        super();

        //Create the quad used in drawing sprites
        this.data = {
            a_position: new Float32Array(4 * 9999),
            a_texcoord: new Float32Array(2 * 9999),
            a_color: new Float32Array(4 * 9999),
            a_linePos: new Float32Array(4 * 9999)
        };

        this.buffers = DSI.buffersFromJSON(this.data);

        //Load the default shaders if they don't exist
        loadShader("untexturedShape", "src/renderer/shaders/shapeUntextured.glsl");
        loadShader("texturedShape", "src/renderer/shaders/shapeTextured.glsl");
        loadShader("lineShape", "src/renderer/shaders/shapeLine.glsl");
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
        this.currentShader.setUniform("u_projection", getProjectionMatrix("2D"))

        this.currentShader.drawFromBuffers(
            this.pointCount,
            DSI.RENDER_TYPE.TRIANGLES
        );
        
        //Then reset the point count
        this.pointCount = 0;
    }

    draw(data) {
        //Make sure we have the needed data
        //This means, matrix, texture, and shader
        data.isLine = data.isLine == true;
        data.texture = (DS.existsAndIs(data.texture, DS.Texture)) ? data.texture : getMissingTexture();

        //Get correct shader
        if (data.isLine) data.shader = getShader("lineShape");
        else data.shader = getShader((data.texture) ? "texturedShape" : "untexturedShape");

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
        if (this.pointCount + ((data.isLine) ? 6 : 3) >= 9999) this.finalizeAndRender();

        //Get position in data arrays
        const v2Pos = this.pointCount * 2;
        const v4Pos = this.pointCount * 4;

        //Finally we can append data
        if (data.isLine) {
            if ((!DS.existsAndIs(data.startPosition, DS.Vector3)) || (!DS.existsAndIs(data.endPosition, DS.Vector3)))
                return;

            //Get line width
            let startWidth = Math.max(0, (data.startWidth !== undefined) ? DS.cleanNumber(data.startWidth) : 1);
            let endWidth = Math.max(0, (data.endWidth !== undefined) ? DS.cleanNumber(data.endWidth) : data.startWidth);

            //Fetch start and end position
            const { startPosition, endPosition } = data;
            
            //Calculate the cross that describes the line.
            const towards = endPosition.sub(startPosition).normalized;
            const perpendicular = new DS.Vector2(-towards.y, towards.x);

            //Then calculate the points.
            const point1 = [startPosition.x - (towards.x - perpendicular.x) * startWidth,
                            startPosition.y - (towards.y - perpendicular.y) * startWidth];
            const point2 = [startPosition.x - (towards.x + perpendicular.x) * startWidth,
                            startPosition.y - (towards.y + perpendicular.y) * startWidth];
            const point3 = [endPosition.x + (towards.x - perpendicular.x) * endWidth,
                            endPosition.y + (towards.y - perpendicular.y) * endWidth];
            const point4 = [endPosition.x + (towards.x + perpendicular.x) * endWidth,
                            endPosition.y + (towards.y + perpendicular.y) * endWidth];

            //If we are square flip into negatives when adding it to the buffer
            if (data.isSquare) {
                startWidth = -startWidth;
                endWidth = -endWidth;
            }
            
            //Add the positions, depths, and widths of each point of the quad that makes the line
            this.data.a_position[v4Pos+0] = point1[0]; 
            this.data.a_position[v4Pos+1] = point1[1]; 
            this.data.a_position[v4Pos+2] = startPosition.z;
            this.data.a_position[v4Pos+3] = startWidth;
            
            this.data.a_position[v4Pos+4] = point2[0]; 
            this.data.a_position[v4Pos+5] = point2[1]; 
            this.data.a_position[v4Pos+6] = startPosition.z;
            this.data.a_position[v4Pos+7] = startWidth;
            
            this.data.a_position[v4Pos+8 ] = point3[0]; 
            this.data.a_position[v4Pos+9 ] = point3[1]; 
            this.data.a_position[v4Pos+10] = endPosition.z;
            this.data.a_position[v4Pos+11] = endWidth;

            this.data.a_position[v4Pos+12] = point4[0]; 
            this.data.a_position[v4Pos+13] = point4[1]; 
            this.data.a_position[v4Pos+14] = endPosition.z;
            this.data.a_position[v4Pos+15] = endWidth;
            
            this.data.a_position[v4Pos+16] = point1[0]; 
            this.data.a_position[v4Pos+17] = point1[1]; 
            this.data.a_position[v4Pos+18] = startPosition.z;
            this.data.a_position[v4Pos+19] = startWidth;
            
            this.data.a_position[v4Pos+20] = point3[0]; 
            this.data.a_position[v4Pos+21] = point3[1]; 
            this.data.a_position[v4Pos+22] = endPosition.z;
            this.data.a_position[v4Pos+23] = endWidth;

            //Set the colours
            const startColor = (DS.existsAndIs(data.startColor, Color)) ? data.startColor._UNIFORM_VALUE_ : [ 1, 1, 1, 1 ];
            const endColor = (DS.existsAndIs(data.endColor, Color)) ? data.endColor._UNIFORM_VALUE_ : startColor;

            this.data.a_color[v4Pos+0] = startColor[0];
            this.data.a_color[v4Pos+1] = startColor[1];
            this.data.a_color[v4Pos+2] = startColor[2];
            this.data.a_color[v4Pos+3] = startColor[3];

            this.data.a_color[v4Pos+4] = startColor[0];
            this.data.a_color[v4Pos+5] = startColor[1];
            this.data.a_color[v4Pos+6] = startColor[2];
            this.data.a_color[v4Pos+7] = startColor[3];

            this.data.a_color[v4Pos+8 ] = endColor[0];
            this.data.a_color[v4Pos+9 ] = endColor[1];
            this.data.a_color[v4Pos+10] = endColor[2];
            this.data.a_color[v4Pos+11] = endColor[3];

            this.data.a_color[v4Pos+12] = endColor[0];
            this.data.a_color[v4Pos+13] = endColor[1];
            this.data.a_color[v4Pos+14] = endColor[2];
            this.data.a_color[v4Pos+15] = endColor[3];

            this.data.a_color[v4Pos+16] = startColor[0];
            this.data.a_color[v4Pos+17] = startColor[1];
            this.data.a_color[v4Pos+18] = startColor[2];
            this.data.a_color[v4Pos+19] = startColor[3];

            this.data.a_color[v4Pos+20] = endColor[0];
            this.data.a_color[v4Pos+21] = endColor[1];
            this.data.a_color[v4Pos+22] = endColor[2];
            this.data.a_color[v4Pos+23] = endColor[3];

            //Append the line positions, these will all be the same so uh...
            for (let i = v4Pos; i < v4Pos+24; i+=4) {
                this.data.a_linePos[i+0] = startPosition.x;
                this.data.a_linePos[i+1] = startPosition.y;
                this.data.a_linePos[i+2] = endPosition.x;
                this.data.a_linePos[i+3] = endPosition.y;
            }
            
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

        this.pointCount += (data.isLine) ? 6 : 3;
    }

    exit() {
        if (this.pointCount > 0) this.finalizeAndRender();
    }
});