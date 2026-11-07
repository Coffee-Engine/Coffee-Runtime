import { getNodeClass, registerNode, serialize, spawnNode } from "../main.mjs";

//Register the node, this is just a good helper class for scene stuff :3
registerNode("scene", class extends getNodeClass("node") {
    //Force the scene to update and draw
    canUpdate = true;
    forceUpdate = true;
    canDraw = true;
    forceDraw = true;

    serializeObject(obj){
        //Intilize the returned value and loop through keys
        const returned = {};
        for (let key in obj) {
            //Try to serialize it
            const serialized = serialize(obj[key]);

            //If it can be serialized, do it, otherwise, go further down if possible.
            if (!serialized && typeof obj[key] == "object")
                returned[key] = this.serializeObject(obj[key]);
            else if (serialized) returned[key] = serialized;
            //If we can't do anything return the normal object
            else returned[key] = obj[key];
        }

        return returned;
    }

    grabChildArray(children) {
        const returned = [];

        //Loop through children
        for (let i = 0; i < children.length; i++) {
            //Find the child and serialize it
            const child = children[i];
            returned.push({
                type: child.__TYPE__,
                children: this.grabChildArray(child.children),
                properties: this.serializeObject(child.serializeProperties())
            });
        }

        return returned;
    }

    saveSceneData() { return this.grabChildArray([ this ])[0]; }

    loadSceneData(data) {
        //Make sure scene data is valid
        if (
            typeof data == "object" &&
            data.type == this.__TYPE__
        ) {
            this.dispose();
            this.deserializeProperties(data.properties);

            const spawnChildren = (children, parent) => {
                for (let i = 0; i < children.length; i++) {
                    const child = children[i];

                    //Spawn the node and it's children
                    const node = spawnNode(child.type, parent);
                    node.parent = parent;
                    spawnChildren(child.children, node);

                    node.deserializeProperties(child.properties);
                }
            }

            spawnChildren(data.children, this);
        }
    }

    //We don't delete the scene.
    dispose() {
        while (this.children.length > 0) { this.children[0].dispose(); }
        this.script = "";
    }
});