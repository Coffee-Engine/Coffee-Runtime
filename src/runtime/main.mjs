import { InputManager } from "./input.mjs";
import * as LoopManager from "./loop.mjs";
import * as Timers from "./timers.mjs";
import { EventManager } from "../events.mjs";
import * as Nodes from "./nodes.mjs";
import { Node } from "./nodes/node.mjs";
import * as Scripts from "./scripts.mjs";
import * as Serialization from "./serialization.mjs";
import * as renderer from "../renderer/main.mjs";

//Event manager
const eventManager = new EventManager([
    "preUpdate", "update", "postUpdate",
    "preDraw", "draw", "postDraw",
    "parentChanged"
]);

export const validEvents = () => eventManager.validEvents();
export const addEventListener = (event, callback) => eventManager.addEventListener(event, callback);
export const hasEventListener = (event, callback) => eventManager.hasEventListener(event, callback);
export const removeEventListener = (event, callback) => eventManager.removeEventListener(event, callback);
export const sendEvent = (event, data) => eventManager.sendEvent(event, data);

//Node management
export const isNode = Nodes.isNode;

//Registration
export const registerNode = Nodes.registerNode;
export const unregisterNode = Nodes.unregisterNode;
export const getNodeTypes = Nodes.getNodeTypes;

//Spawning and class management
export const getNodeClass = Nodes.getNodeClass;
export const spawnNode = Nodes.spawnNode;

//Script management
export const Script = Scripts.Script;
export const loadScript = Scripts.loadScript;
export const unloadScript = Scripts.unloadScript;
export const getScript = Scripts.getScript;
export const getScripts = Scripts.getScripts;

//Just some exposed APIs
export const input = new InputManager(true);

//Loop stuff, since we most likely don't want to expose setLoopFunction
export const isVSync = LoopManager.isVSync;
export const getTargetFPS = LoopManager.getTargetFPS;
export const getDeltaTime = LoopManager.getDeltaTime;
export const startVSyncLoop = LoopManager.startVSyncLoop;
export const startTargetedLoop = LoopManager.startTargetedLoop;

export const timing = {
    update: 0,
    draw: 0,
    delta: 0,
    free: 0,
};

//Serialization
export const registerSerializationFor = Serialization.registerSerializationFor;
export const serialize = Serialization.serialize;
export const deserialize = Serialization.deserialize;

//Property hunting
export function getProperty(obj, path, placeholder) {
    if (typeof path != "string") return placeholder;

    //Split the path into an array
    path = path.split("/");
    let read = obj;

    //Go down the tree until we hit the final property
    while (path.length > 0) {
        read = read[path.splice(0, 1)[0]];
        if (typeof read == "undefined") return placeholder;
    }
    
    //If we sucessfully reach the bottom return the final property
    return read;
}

//Add data for the main two event listeners, doing this out here to stop redeclaration
//and for easy editability
const updateData = { delta: 0 };
const drawData = { renderer: renderer };
let currentScene = null;

//Set the default loop
LoopManager.setLoopFunction((delta) => {
    //Update stuff
    updateData.delta = delta;
    timing.delta = delta;

    //Then run our calls
    Timers.startTimer("update");
    sendEvent("preUpdate", updateData);
    sendEvent("update", updateData);
    sendEvent("postUpdate", updateData);
    timing.update = Timers.endTimer("update");

    Timers.startTimer("draw");
    sendEvent("preDraw", drawData);
    sendEvent("draw", drawData);
    sendEvent("postDraw", drawData);
    renderer.endDraw();
    timing.draw = Timers.endTimer("draw");

    //Reset the inputs
    input.update();

    //Calculate unused time
    timing.free = timing.delta - timing.update - timing.draw;
});

//Import the default nodes.
//This must be done AFTER creating all the node functions
(async function () {
    await import("./nodes/scene.mjs");

    await import("./nodes/2D/node.mjs");
    await import("./nodes/2D/sprite.mjs");
})();

//Register default serializations

//Vectors
registerSerializationFor(
    renderer.DS.Vector2, "Vector2",
    (obj) => obj._UNIFORM_VALUE_
)

registerSerializationFor(
    renderer.DS.Vector3, "Vector3",
    (obj) => obj._UNIFORM_VALUE_
)

registerSerializationFor(
    renderer.DS.Vector4, "Vector4",
    (obj) => obj._UNIFORM_VALUE_
)