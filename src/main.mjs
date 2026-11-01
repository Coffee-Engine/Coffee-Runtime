import * as runtime from "./runtime/main.mjs"
import * as renderer from "./renderer/main.mjs"
import { EventManager } from "./events.mjs"


export default {
    runtime: runtime,
    renderer: renderer,

    //Event management!
    EventManager: EventManager,

    //Get useful math types
    existsAndIs: renderer.DS.existsAndIs,
    
    Vector2: renderer.DS.Vector2,
    Vector3: renderer.DS.Vector3,
    Vector4: renderer.DS.Vector4,

    Matrix3: renderer.DS.Matrix3,
    Matrix4: renderer.DS.Matrix4,
}