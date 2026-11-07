import {
    addEventListener, hasEventListener, removeEventListener, sendEvent,
    isNode, Script, loadScript, getProperty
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
            (this.canUpdate && this.parent && !hasEventListener("update", this.#selfUpdate))
        ) addEventListener("update", this.#selfUpdate);
        //Remove it otherwise
        else if (hasEventListener("update", this.#selfUpdate))
            removeEventListener("update", this._selfUpdate);

        //Add the draw function if it can be drawn
        if (
            this.forceDraw ||
            (this.canDraw && this.parent && !hasEventListener("draw", this.#selfDraw))
        ) addEventListener("draw", this.#selfDraw);
        //Remove it otherwise
        else if (hasEventListener("draw", this.#selfDraw))
            removeEventListener("draw", this.#selfDraw);
    }

    //Script management
    #selfUpdate = null;
    #selfDraw = null;
    #script = null;
    #scriptPath = "";
    set script(v) {
        if (this.#script) this.#script.dispose(this);

        //Load the script from the path
        this.#scriptPath = v;
        this.#script = null;

        //Load a new script if we have a path
        if (this.#scriptPath)
            loadScript(v).then(loaded => {
                if (loaded) this.#script = new loaded(this);
            });
    }

    get script() { return this.#scriptPath; }

    constructor(parent, parameters) {
        //Prevent dis-ambiguation in listeners while making calls
        const self = this;
        this.#selfUpdate = (event) => { self.update.call(self, event) }
        this.#selfDraw = (event) => { self.draw.call(self, event) }

        //Then the initilization stuff
        this.parent = parent;
    }

    //Replacable functions
    update(args) { if (this.#script) this.#script.update(this, args); }
    draw(args) { if (this.#script) this.#script.draw(this, args); }
    dispose() {
        //Remove ourselves from our parent
        this.parent = null;

        //Then dispose of children and our script
        for (let i = 0; i < this.#children; i++) this.#children[i].dispose();
        if (this.#script) this.#script.dispose(this);
    }


    //Property Management
    serializeProperties() {
        return { 
            script: {
                path: this.#scriptPath,
                properties: (this.#script instanceof Script) ? this.#script.getProperties() : {},
            }
        };
    }

    deserializeProperties(data) {
        this.script = getProperty(data, "script/path", "");
    }

    //Update and draw conditions, not meant to be set in real time.
    canUpdate = true;
    forceUpdate = false;
    canDraw = false;
    forceDraw = false;
}