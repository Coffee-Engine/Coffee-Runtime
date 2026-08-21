import { getNodeClass, registerNode } from "../main.mjs";

//Register the node, this is just a good helper class for scene stuff :3
registerNode("scene", class extends getNodeClass("node") {
    //Force the scene to update and draw
    canUpdate = true;
    forceUpdate = true;
    canDraw = true;
    forceDraw = true;
});