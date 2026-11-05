import { getNodeClass, registerNode } from "../main.mjs";

//Register the node, this is just a good helper class for scene stuff :3
registerNode("scene", class extends getNodeClass("node") {
    //Force the scene to update and draw
    canUpdate = true;
    forceUpdate = true;
    canDraw = true;
    forceDraw = true;

    saveSceneData() {
        const grabChildArray = (children) => {
            const returned = [];

            //Loop through children
            for (let i = 0; i < children.length; i++) {

                //Find the child and serialize it
                const child = children[i];
                returned.push({
                    type: child.__TYPE__,
                    children: grabChildArray(child.children),
                    properties: child.serializeProperties()
                });
            }

            return returned;
        }
        
        return grabChildArray([ this ]);
    }

    loadSceneData() {

    }
});