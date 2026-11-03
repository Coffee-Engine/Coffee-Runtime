import { getNodeClass, registerNode } from "../../main.mjs";
import { DS } from "../../../renderer/main.mjs"

//Register the node, this is just a good helper class for scene stuff :3
registerNode("node2D", class extends getNodeClass("node") {
    #matrix = DS.Matrix3.identity();
    get matrix() { return this.#matrix; }

    //Transformations are rather simple
    #position = new DS.Vector2(0, 0);
    set position(v) {
        //Make sure the position is valid
        if (DS.existsAndIs(v, DS.Vector2)) this.#position = v;
        else this.#position = new DS.Vector2(0, 0);

        //Update the matrix
        this.updateMatrix();
    }
    get position() { return this.#position; }

    #rotation = 0;
    set rotation(v) {
        //Set the value and update the matrix
        this.#rotation = DS.cleanNumber(v);
        this.updateMatrix();
    }
    get rotation() { return this.#rotation; }

    #scale = new DS.Vector2(1, 1);
    set scale(v) {
        //Make sure the scale is valid
        if (DS.existsAndIs(v, DS.Vector2)) this.#scale = v;
        else this.#scale = new DS.Vector2(1, 1);

        //Update the matrix
        this.updateMatrix();
    }
    get scale() { return this.#scale; }

    updateMatrix() {
        this.#matrix = DS.Matrix3.identity()
            .translate(this.position.x, this.position.y)
            .rotate(this.rotation)
            .scale(this.scale.x, this.scale.y);
    }
});