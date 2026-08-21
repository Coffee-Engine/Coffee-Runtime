let VSync = false;
let interval = -1;
let targetFPS = -1;
let loopFunction = (delta) => {};

//Delta time helpers
let last = Date.now();
let delta = 0;

const calculateDeltaTime = () => {
    const now = Date.now();
    delta = (now - last) / 1000;
    last = now;
}

//Internal loop helpers
const generalFunction = () => {
    calculateDeltaTime();
    if (loopFunction) loopFunction(delta);
}

const VSyncFunction = () => {
    //Call the general function and run the VSync request again
    //If we are still using or wanting to use VSync
    generalFunction();
    if (VSync) requestAnimationFrame(VSyncFunction);
}

//Getters
export function isVSync() { return VSync; }
export function getTargetFPS() { return 60; }
export function getDeltaTime() { return delta; }

//Loop setters
export function getLoopFunction() { return loopFunction; }
export function setLoopFunction(newLoop) {
    if (typeof newLoop == "function") loopFunction = newLoop;
    else loopFunction = () => {};
}

export function startVSyncLoop() {
    //Clear the interval if we have one
    if (interval > -1) clearInterval(interval);

    //Turn on VSync and set the interval number to -1
    VSync = true;
    interval = -1;
    targetFPS = -1;

    requestAnimationFrame(VSyncFunction);
}

export function startTargetedLoop(fps) {
    //Clear the interval if we have one
    if (interval > -1) clearInterval(interval);

    //Turn off VSync if we are using it
    VSync = false;
    targetFPS = Math.max(1, Math.floor(fps));
    
    //If we are somehow NaN just set it to 30;
    if (isNaN(targetFPS)) targetFPS = 30;

    //set the interval number and start the function
    interval = setInterval(generalFunction, 1000/targetFPS);
}