import { InputManager } from "./input.mjs";
import * as LoopManager from "./loop.mjs";
import * as Timers from "./timers.mjs";
import { Node } from "./nodes/node.mjs";
import * as renderer from "../renderer/main.mjs";

//Event manager
const events = {
    preUpdate: [],
    update: [],
    postUpdate: [],

    preDraw: [],
    draw: [],
    postDraw: [],

    parentChanged: []
};

export function validEvents() { return Object.keys(events); }

export function addEventListener(event, callback) {
    if (events[event] && typeof callback == "function") events[event].push(callback);
}

export function hasEventListener(event, callback) {
    if (events[event] && typeof callback == "function") 
        return events[event].indexOf(callback) > -1;

    return false;
}

export function removeEventListener(event, callback) {
    if (events[event] && typeof callback == "function") {
        const callbackPosition = events[event].indexOf(callback);
        if (callbackPosition > -1) events.event.splice(callbackPosition, 1);
    }
}

//For sending events
export function sendEvent(event, data) {
    if (events[event]) {
        //Force data to be an object
        if (typeof data != "object") data = {};

        //Cycle through all callbacks related to the event
        let callbacks = events[event];
        for (let i = 0; i < callbacks.length; i++) { callbacks[i](data); }
    }
}

//Node management
const nodeRegistry = {};

//Node registering
export function isNode(object) { return object instanceof Node; }

export function registerNode(id, nodeClass) {
    if (typeof id == "string" && isNode(nodeClass.prototype))
        nodeRegistry[id] = nodeClass;
}

export function unregisterNode(id) { if (nodeRegistry[id]) delete nodeRegistry[id]; }

//Register base node for later use
registerNode("node", Node);

//Node class fetching
export function getNodeClass(id) {
    if (nodeRegistry[id]) return nodeRegistry[id];
    return Node;
}

//Node spawning
export function spawnNode(id, parent, parameters) {
    if (nodeRegistry[id]) {
        if (typeof parameters != "object") parameters = {};

        //Spawn the node and update listeners post initilization
        const node = new (getNodeClass(id))(parent, parameters);
        node._updateListeners();

        return node;
    }
    return null
}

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

//Add data for the main two event listeners, doing this out here to stop redeclaration
//and for easy editability
const updateData = { delta: 0 };
const drawData = {};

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

    //Calculate unused time
    timing.free = timing.delta - timing.update - timing.draw;
});

//Import the default nodes. (Currently only the scene)
//This must be done AFTER creating all the scene data due to how the node is registered
import("./nodes/scene.mjs");