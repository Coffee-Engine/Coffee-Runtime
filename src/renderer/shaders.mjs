import { DSI } from "./main.mjs";

//Define shaders and default shader
const shaders = {};
let missingShader = null;

//Allow for the creation of the missing shader,
//Since we can't create it before the DSI is created.
export function createMissingShader() {
    if (missingShader) return;
    missingShader = DSI.createShader("void vertex() {} void fragment() { gl_FragColor = vec4(1, 0, 1, 1); }");
    return missingShader;
}

//Loading a shader from a path
export function loadShader(id, path) {
    //If we don't have a path, try the ID.
    if (!path) path = id;

    return new Promise(async (resolve, reject) => {
        if (typeof path != "string") return resolve(missingShader);
        if (shaders[id]) return resolve(shaders[id]);
        
        shaders[id] = missingShader;
        shaders[id] = await DSI.shaderFromURL(path);
        resolve(shaders[id]);
    });
}

export function unloadShader(id) {
    const loaded = getShader(id);
    if (loaded != missingShader) {
        loaded.dispose();
        delete shaders[id];
    }
}

export function getShader(id) {
    if (shaders[id]) return shaders[id];
    return missingShader;
}

export function getMissingShader() { return missingShader; }
export function getShaders() { return Object.keys(shaders); }