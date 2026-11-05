import { Node } from "./nodes/node.mjs";

const nodeRegistry = {};

//Node registering
export function isNode(object) { return object instanceof Node; }

export function registerNode(id, nodeClass) {
    if (typeof id == "string" && isNode(nodeClass.prototype)) {
        nodeRegistry[id] = nodeClass;
        nodeClass.prototype.__TYPE__ = id;
    }
}

export function unregisterNode(id) { if (nodeRegistry[id]) delete nodeRegistry[id]; }

export function getNodeTypes() { return Object.keys(nodeRegistry); }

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
    return null;
}

//Register base node for later use
registerNode("node", Node);