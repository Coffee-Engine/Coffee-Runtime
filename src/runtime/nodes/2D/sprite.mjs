import { getNodeClass, registerNode } from "../../main.mjs";
import { DS } from "../../../renderer/main.mjs"

//Register the node, this is just a good helper class for scene stuff :3
registerNode("sprite2D", class extends getNodeClass("node2D") {
    canDraw = true;

    draw({ renderer }) {
        renderer.draw("sprite", {
            matrix: this.matrix
        });
    }
});