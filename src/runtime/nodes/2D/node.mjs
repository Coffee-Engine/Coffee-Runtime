import { getNodeClass, registerNode, getProperty } from "../../main.mjs";
import { DS } from "../../../renderer/main.mjs"

//Register the node, this is just a good helper class for scene stuff :3
registerNode("node2D", class extends getNodeClass("node") {
    #matrix = DS.Matrix3.identity();
    get matrix() { return this.#matrix; }

    
    //Transformations are rather simple
    #position = new DS.Vector2(0, 0);
    set position(v) {
        //Make sure the position is valid
        if (DS.existsAndIs(v, DS.Vector2)) this.#position = v.duplicate();
        else this.#position = new DS.Vector2(0, 0);

        //Add the change listener
        if (!this.#position.onChange) this.#position.onChange = () => { this.updateMatrix(); }

        //Update the matrix
        this.updateMatrix();
    }
    get position() { return this.#position; }

    //Rotating
    #rotation = 0;
    set rotation(v) {
        //Set the value and update the matrix
        this.#rotation = DS.cleanNumber(v);
        this.updateMatrix();
    }
    get rotation() { return this.#rotation; }

    //Resizing
    #scale = new DS.Vector2(1, 1);
    set scale(v) {
        //Make sure the scale is valid
        if (DS.existsAndIs(v, DS.Vector2)) this.#scale = v.duplicate();
        else this.#scale = new DS.Vector2(1, 1);

        //Add the change listener
        if (!this.#scale.onChange) this.#scale.onChange = () => { this.updateMatrix(); }

        //Update the matrix
        this.updateMatrix();
    }
    get scale() { return this.#scale; }

    //Just one last cool translation
    #skew = new DS.Vector2(0, 0);
    set skew(v) {
        //Make sure the scale is valid
        if (DS.existsAndIs(v, DS.Vector2)) this.#skew = v.duplicate();
        else this.#skew = new DS.Vector2(1, 1);

        //Add the change listener
        if (!this.#skew.onChange) this.#skew.onChange = () => { this.updateMatrix(); }

        //Update the matrix
        this.updateMatrix();
    }
    get skew() { return this.#skew; }


    //Initilize the positions to be tracked
    constructor(parent, parameters) {
        super(parent, parameters);

        //Make sure the vectors are tracking
        this.position = (DS.existsAndIs(parameters.position, DS.Vector2)) ? parameters.position : this.#position;
        this.scale = (DS.existsAndIs(parameters.scale, DS.Vector2)) ? parameters.scale : this.#scale;
    }

    updateMatrix() {
        this.#matrix = DS.Matrix3.identity()
            .translate(this.position.x, this.position.y)
            .rotate(this.rotation)
            .scale(this.scale.x, this.scale.y)
            .skew(this.skew.x, this.skew.y);
    }

    //Fetch properties specific to this node
    serializeProperties() {
        return { 
            node2D: {
                position: this.position,
                rotation: this.rotation,
                scale: this.scale,
                skew: this.skew
            },

            ...super.serializeProperties()
        };
    }

    deserializeProperties(data) {}
});