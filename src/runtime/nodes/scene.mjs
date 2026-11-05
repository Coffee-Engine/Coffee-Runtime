import { getNodeClass, registerNode, serialize } from "../main.mjs";

//Register the node, this is just a good helper class for scene stuff :3
registerNode("scene", class extends getNodeClass("node") {
    //Force the scene to update and draw
    canUpdate = true;
    forceUpdate = true;
    canDraw = true;
    forceDraw = true;

    saveSceneData() {
        const serializeObject = (obj) => {
            //Intilize the returned value and loop through keys
            const returned = {};
            for (let key in obj) {
                //Try to serialize it
                const serialized = serialize(obj[key]);

                //If it can be serialized, do it, otherwise, go further down if possible.
                if (!serialized && typeof obj[key] == "object")
                    returned[key] = serializeObject(obj[key]);
                else if (serialized) returned[key] = serialized;
                //If we can't do anything return the normal object
                else returned[key] = obj[key];
            }

            return returned;
        }

        const grabChildArray = (children) => {
            const returned = [];

            //Loop through children
            for (let i = 0; i < children.length; i++) {
                //Find the child and serialize it
                const child = children[i];
                returned.push({
                    type: child.__TYPE__,
                    children: grabChildArray(child.children),
                    properties: serializeObject(child.serializeProperties())
                });
            }

            return returned;
        }
        
        return grabChildArray([ this ]);
    }

    loadSceneData() {

    }
});