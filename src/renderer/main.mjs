import DaveShade from "../lib/daveShade.mjs";
import * as Shaders from "./shaders.mjs";
import * as DrawModes from "./drawModes.mjs";
import "../lib/heuphoria.js";

//Setup the renderer
export const canvas = document.createElement("canvas");

//Daveshade stuff
export const DS = DaveShade;
export const DSI = DaveShade.createInstance(canvas);

//Texture system

//Make sure we have a missing texture that is configured properly
export const missingTexture = DSI.createTexture(new Uint8Array([
	255, 0, 255, 255, 0, 0, 0, 255,
	0, 0, 0, 255, 255, 0, 255, 255
]), 2, 2);

missingTexture.setFiltering(DSI.FILTERING.NEAREST);

//Shader stuff
export const missingShader = Shaders.createMissingShader();

export const loadShader = Shaders.loadShader;
export const getShader = Shaders.getShader;
export const getShaders = Shaders.getShaders;

//Draw mode stuff. thankfully with .MJS we can store these in seperate files and export them from here
export const DrawMode = DrawModes.DrawMode;
export const isDrawMode = DrawModes.isDrawMode;

export const registerDrawMode = DrawModes.registerDrawMode;
export const unregisterDrawMode = DrawModes.unregisterDrawMode;
export const getDrawModes = DrawModes.getDrawModes;

//Then for the draw mode drawing functions
export const draw = DrawModes.draw;
export const endDraw = DrawModes.endDraw;

let projection2D = DS.Matrix4.identity();
export function getProjection2D() { return projection2D; }
export function updateMatrices() {
	projection2D = DS.Matrix4.orthographic(0.5, canvas.width / canvas.height);
}


//Import the default draw modes.
import("./modes/sprite.mjs");
import("./modes/shape.mjs");