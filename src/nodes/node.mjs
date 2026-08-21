import { addEventListener, hasEventListener, removeEventListener, sendEvent } from "../main.mjs";

export class node {
    //Child management
    #children = [];

    //Return a clone of the child list, just to prevent editing
    get children() { return [...this.#children]; }

    _registerChild(child) {
        if (!(child instanceof node)) return;

        //Add it to our list of children.
        if (child.parent == this) {
            if (!this.#children.includes(child)) this.#children.push(child);
        }
    }

    _unregisterChild(child, newParent) {
        if (!(child instanceof node)) return;

        //If the child is registered to us, unregister it.
        if (newParent == this) {
            child.parent = null;
            return;
        }

        //Now remove it from our child list
        if (this.#children.includes(child)) this.#children.splice(this.#children.indexOf(child), 1);
    }

    //Parent management
    #parent = null;
    set parent(value) {
        //Unregister ourselves from the old parent
        if (this.#parent && this.#parent instanceof node) this.#parent._unregisterChild(this, value);

        //Make sure the new parent is a node
        if (value instanceof node && value != this) {
            this.#parent = value;
            this.#parent._registerChild(this);
        }
        else this.#parent = null;

        //Update listeners and send the parent changed event
        this._updateListeners();
        sendEvent("parentChanged", {
            child: this,
            parent: this.#parent
        });
    }
    get parent() { return this.#parent };
    
    //Initilization stuff
    _updateListeners() {
        //Add the update function if it can be updated
        if (
            this.forceUpdate || 
            (this.canUpdate && this.parent && !hasEventListener("update", this.update))
        )
            addEventListener("update", this.update);
        else if (hasEventListener("update", this.update))
            removeEventListener("update", this.update);

        //Add the draw function if it can be drawn
        if (
            this.forceDraw ||
            (this.canDraw && this.parent && !hasEventListener("draw", this.draw))
        )
            addEventListener("draw", this.draw);
        else if (hasEventListener("draw", this.draw))
            removeEventListener("draw", this.draw);
    }

    constructor(parent, parameters) {
        this.parent = parent;
        this.initilize(parameters);
    }

    //Replacable functions
    initilize(parameters) {}
    update({ delta }) {}
    draw({ daveshade }) {}

    canUpdate = true;
    forceUpdate = false;

    canDraw = false;
    forceDraw = false;
}