import { InputManager } from "./input.mjs";
import * as LoopManager from "./loop.mjs";
import * as Timers from "./timers.mjs";
import * as Events from "./events.mjs";
import * as Nodes from "./nodes.mjs";
import { Node } from "./nodes/node.mjs";
import * as renderer from "../renderer/main.mjs";

//Event manager
export const validEvents = Events.validEvents;
export const addEventListener = Events.addEventListener;
export const hasEventListener = Events.hasEventListener;
export const removeEventListener = Events.removeEventListener;
export const sendEvent = Events.sendEvent;

//Node management
export const isNode = Nodes.isNode;

//Registration
export const registerNode = Nodes.registerNode;
export const unregisterNode = Nodes.unregisterNode;
export const getNodeTypes = Nodes.getNodeTypes;

//Spawning and class management
export const getNodeClass = Nodes.getNodeClass;
export const spawnNode = Nodes.spawnNode;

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
    renderer.updateMatrices();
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

//Import the default nodes. (Currently only the scene)
//This must be done AFTER creating all the scene data due to how the node is registered
import("./nodes/scene.mjs");