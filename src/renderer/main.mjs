import DaveShade from "../lib/daveShade.mjs"
import "../lib/heuphoria.js"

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

//Shader system
const shaders = {};

export const missingShader = DSI.createShader("void vertex() {} void fragment() { gl_FragColor = vec4(1, 0, 1, 1); }");

//Loading a shader from a path
export function loadShader(id, path) {
    return new Promise(async (resolve, reject) => {
        if (typeof path != "string") return resolve();
        
        shaders[id] = missingShader;
        shaders[id] = await DSI.shaderFromURL(path);
        resolve(shaders[id]);
    });
}

export function getShader(id) {
    if (shaders[id]) return shaders[id];
    return missingShader;
}

export function getShaders() { return Object.keys(shaders); }

//Draw mode system
let currentDrawMode = "";
let currentModeClass = null;
const drawModes = {};

export class drawMode {
    enter() { console.warn("Draw mode enter not defined!"); }
    data(data) { console.warn("Draw mode data not defined!"); }
    exit() { console.warn("Draw mode exit not defined!"); }
}

//Draw modes, kind of like scratch's render sections, but a lot cleaner, and nicer to extend.
//Mode registering
export function isDrawMode(object) { return object instanceof drawMode; }

export function registerDrawMode(id, modeClass) {
    if (typeof id == "string" && isDrawMode(modeClass.prototype))
        drawModes[id] = new modeClass();
}
export function unregisterDrawMode(id) { if (drawModes[id]) delete drawModes[id]; }

export function getDrawModes() { return Object.keys(drawModes); }

//Mode functionality
export function draw(mode, data) {
    if (!isDrawMode(drawModes[mode])) {
        if (currentModeClass) currentModeClass.exit();
        currentDrawMode = "";
        currentModeClass = null;
        return;
    }

    //If we aren't using the same draw mode re-arrange data
    if (currentDrawMode != mode) {
        //exit previously used mode
        if (currentModeClass) currentModeClass.exit();

        //Set the draw mode variables
        currentDrawMode = mode;
        currentModeClass = drawModes[mode];
        
        //Enter new mode
        currentModeClass.enter();
    }

    //Send data over
    currentModeClass.data(data);
}

//Tell the current mode to exit if possible
export function endDraw() {
    if (currentModeClass) {
        currentModeClass.exit();
        currentDrawMode = "";
        currentModeClass = null;
    }
}

//Import the default draw modes.
import("./modes/sprite.mjs");