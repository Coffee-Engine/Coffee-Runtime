import { getNodeClass, registerNode } from "../../main.mjs";
import { DS, loadTexture } from "../../../renderer/main.mjs"

//Register the node, this is just a good helper class for scene stuff :3
registerNode("sprite2D", class extends getNodeClass("node2D") {
    canDraw = true;

    #sprite = null;
    #spritePath = "";
    set sprite(v) {
        this.#spritePath = v;
        loadTexture(this.#spritePath).then(sprite => {
            this.#sprite = sprite;
        });
    }
    
    get sprite() { return this.#spritePath; }

    draw(args) {
        args.renderer.draw("sprite", {
            matrix: this.matrix,
            texture: this.#sprite
        });

        super.draw(args);
    }

    //Fetch properties specific to this node
    fetchProperties() {
        return { 
            sprite2D: {
                sprite: this.#spritePath,
            },

            ...super.fetchProperties()
        };
    }
});