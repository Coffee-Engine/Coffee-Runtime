import DaveShade from "../lib/daveShade.mjs";
import * as Textures from "./textures.mjs";
import * as Shaders from "./shaders.mjs";
import * as DrawModes from "./drawModes.mjs";
import * as Projections from "./projections.mjs";
import { EventManager } from "../events.mjs";
import "../lib/heuphoria.js";

//Setup the renderer
export const canvas = document.createElement("canvas");

//Daveshade stuff
export const DS = DaveShade;
export const DSI = DaveShade.createInstance(canvas, {
	alpha: true,
	depth: true,

	preserveDrawingBuffer: false,
});

DSI.useBlending();

//Canvas sizing
export const resize = (WIDTH, HEIGHT) => { DSI.resize(WIDTH, HEIGHT); };
export function getSize() { return DS.Vector2(canvas.width, canvas.height); }

//Texture system
Textures.createMissingTexture();

export const loadTexture = Textures.loadTexture;
export const unloadTexture = Textures.unloadTexture;
export const getTexture = Textures.getTexture;
export const getMissingTexture = Textures.getMissingTexture;
export const getTextures = Textures.getTextures;

//Shader stuff
export const missingShader = Shaders.createMissingShader();

export const loadShader = Shaders.loadShader;
export const unloadShader = Shaders.unloadShader;
export const getShader = Shaders.getShader;
export const getMissingShader = Shaders.getMissingShader;
export const getShaders = Shaders.getShaders;

//Draw mode stuff. thankfully with .MJS we can store these in seperate files and export them from here
export const DrawMode = DrawModes.DrawMode;
export const isDrawMode = DrawModes.isDrawMode;

export const registerDrawMode = DrawModes.registerDrawMode;
export const unregisterDrawMode = DrawModes.unregisterDrawMode;
export const getDrawModes = DrawModes.getDrawModes;

//Then for the draw mode drawing functions
export const draw = DrawModes.draw;
export const endDraw = DrawModes.endDraw;

//Now for projection, this is simple and we can expand upon it later.
export const Projection = Projections.Projection;

export const registerProjection = Projections.registerProjection;
export const getProjection = Projections.getProjection;
export const getProjectionMatrix = Projections.getProjectionMatrix;
export const getProjections = Projections.getProjections;

//Now finally, for events
const eventManager = new EventManager([ "resized" ]);

export const validEvents = () => eventManager.validEvents();
export const addEventListener = (event, callback) => eventManager.addEventListener(event, callback);
export const hasEventListener = (event, callback) => eventManager.hasEventListener(event, callback);
export const removeEventListener = (event, callback) => eventManager.removeEventListener(event, callback);
export const sendEvent = (event, data) => eventManager.sendEvent(event, data);

//Import the default draw modes.
import("./modes/sprite.mjs");
import("./modes/shape.mjs");

//Create the default projection
//Right now it's only 2D
registerProjection("2D", new Projection(1, true));

//Now it's time for the resize observer, we only need like... two right now
export const resizeObserver = new ResizeObserver(() => {
	//Get needed variables
	const { width, height } = canvas;
	const projections = Projections.getProjections();

	//Loop through and resize the different projections
	for (let i = 0; i < projections.length; i++) {
        getProjection(projections[i]).updateMatrix(width, height);
    }

	//Send the event
	sendEvent("resized", { width: width, height: height });
});

resizeObserver.observe(canvas);