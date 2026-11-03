import { DSI } from "./main.mjs";

//Define texture storage and missing texture
const textures = {};
let missingTexture = null;

//Allow for the creation of the missing texture,
//Since we can't create it before the DSI is created.
export function createMissingTexture() {
    missingTexture = DSI.createTexture(new Uint8Array([
        255, 0, 255, 255, 0, 0, 0, 255,
        0, 0, 0, 255, 255, 0, 255, 255
    ]), 2, 2);
    
    missingTexture.setFiltering(DSI.FILTERING.NEAREST);
}

//Now for basic unloading and loading
export function loadTexture(url) {
    return new Promise(async (resolve, reject) => {
        if (typeof url != "string") return resolve(missingTexture);
        if (textures[url]) return resolve(url);
                
        textures[url] = missingTexture;
        textures[url] = await DSI.textureFromURL(url);
        textures[url].setFiltering(DSI.FILTERING.NEAREST);
        resolve(textures[url]);
    });
}

export function unloadTexture(url) {
    const loaded = getTexture(url);
    if (loaded != missingTexture) {
        loaded.dispose();
        delete textures[url];
    }
}

export function getTexture(url) {
    if (textures[url]) return textures[url];
    return missingTexture;
}

export function getMissingTexture() { return missingTexture; }
export function getTextures() { return Object.keys(textures); }