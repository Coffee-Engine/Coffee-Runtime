let currentDrawMode = "";
let currentModeClass = null;
const drawModes = {};

export class DrawMode {
    enter() { console.warn("Draw mode enter not defined!"); }
    data(data) { console.warn("Draw mode data not defined!"); }
    exit() { console.warn("Draw mode exit not defined!"); }
}

//Draw modes, kind of like scratch's render sections, but a lot cleaner, and nicer to extend.
//Mode registering
export function isDrawMode(object) { return object instanceof DrawMode; }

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