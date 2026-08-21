import { getNodeClass, registerNode } from "../main.mjs";

//Register the node
registerNode("scene", class extends getNodeClass("node") {
    //Force the scene to update and draw
    forceUpdate = true;
    forceDraw = true;
});