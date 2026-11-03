import {
    addEventListener, hasEventListener, removeEventListener, sendEvent,
    isNode, loadScript
} from "../main.mjs";

export class Node {
    //Child management
    #children = [];

    //Return a clone of the child list, just to prevent editing
    get children() { return [...this.#children]; }

    _registerChild(child) {
        if (!isNode(child)) return;

        //Add it to our list of children.
        if (child.parent == this) {
            if (!this.#children.includes(child)) this.#children.push(child);
        }
    }

    _unregisterChild(child, newParent) {
        if (!isNode(child)) return;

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
        if (this.#parent && isNode(this.#parent)) this.#parent._unregisterChild(this, value);

        //Make sure the new parent is a node
        if (isNode(value) && value != this) {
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
            (this.canUpdate && this.parent && !hasEventListener("update", this._selfUpdate))
        ) addEventListener("update", this._selfUpdate);
        //Remove it otherwise
        else if (hasEventListener("update", this._selfUpdate))
            removeEventListener("update", this._selfUpdate);

        //Add the draw function if it can be drawn
        if (
            this.forceDraw ||
            (this.canDraw && this.parent && !hasEventListener("draw", this._selfDraw))
        ) addEventListener("draw", this._selfDraw);
        //Remove it otherwise
        else if (hasEventListener("draw", this._selfDraw))
            removeEventListener("draw", this._selfDraw);
    }

    //Script management
    #script = null;
    #scriptPath = "";
    set script(v) {
        if (this.#script) this.#script.dispose(this);

        //Load the script from the path
        this.#scriptPath = v;
        this.#script = null;
        loadScript(v).then(loaded => {
            if (loaded) this.#script = new loaded(this);
        });
    }

    get script() { return this.#scriptPath; }

    constructor(parent, parameters) {
        //Prevent dis-ambiguation in listeners while making calls
        const self = this;
        this._selfUpdate = (event) => { self.update.call(self, event) }
        this._selfDraw = (event) => { self.draw.call(self, event) }

        //Then the initilization stuff
        this.parent = parent;
    }

    //Replacable functions
    update(args) { if (this.#script) this.#script.update(this, args); }
    draw(args) { if (this.#script) this.#script.draw(this, args); }

    //Update and draw conditions, not meant to be set in real time.
    canUpdate = true;
    forceUpdate = false;
    canDraw = false;
    forceDraw = false;
}