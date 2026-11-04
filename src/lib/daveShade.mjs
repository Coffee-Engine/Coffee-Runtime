/*
                         %@@@@@@@@@@@@@@@+               
                       @@@@##@@@@@@@####@@@              
                     #@@##@@@@@@@@@@@@@@@+               
                     @@##@@=                             
       @@@@@@@@@@@@@@@###@#                              
    @@@@@@@@@@@@@@@@#####@%                              
  -@@@@@@@        @@@@###@@                              
 :@@#@@.            @@%###@@@@                           
 @@#%@               @@#####@@@@@@                       
#@##@@                @###@@@###@@@@@@                   
@@##@:                @@##@-@@@@@@##@@@@@                
@%##@                 @@##@     @@@@@##@@@.              
@@##@                 @@##@+       #@@@##@@              
@@##@=                @@##@          @@###@@             
 @##@@                @##@@           @###@@             
 @@##@%              @@#@@=           @###@@             
  @@#@@@            @@##@           =@@##@@              
   @@@#@@@@     -@@@@###@@@@@@@@@@@@@@#@@@+              
     @@@@@@@@@@@@@@@@@@####%@@@@@@##@@@@@                
        @@@@@@@@@@@# @@@@@@@@@@@@@@@@@         

--===--  Written by : ObviousAlexC / Pinksheep2917  --===--
*/

//Initilize the window object
const DaveShade = {
    MODULES: [],
    INDICE_IDENTIFIER: "__INDICIES__",
    VERSION: "3.3.1",
};

//Just some small helpers for custom types
DaveShade.cleanNumber = (input, isDown) => {
    if (Array.isArray(input) && !isDown) {
        const output = [...input]
        for (let i = 0; i < input.length; i++) {
            DaveShade.cleanNumber(input[i]);
        }
        
        return input;
    }

    switch (typeof input) {
        //If we are a bigint or string cast to Number.
        case "bigint":
        case "string": input = Number(input);

        case "number":
            if (isNaN(input)) return 0;
            return input;
        
        //If we are a boolean, do 1 or 0
        case "boolean": return (input) ? 1 : 0;
    
        default: return 0;
    }
}

DaveShade.existsAndIs = (obj, declaration) => { return declaration && obj instanceof declaration; }

//Module Creation
// prettier-ignore
DaveShade.Module = class {
    COMPILE_STATUS = {
        SUCCESS: 1,
        FAILURE: 0
    }

    //Regex items
    REGEX = {
        ATTRIBUTE: /attribute.*;/g,
    }

    //Things we might want
    CANVAS = null;
    SHADERS = [];
    TEXTURES = [];
    BUFFERS = [];
    ATTRIBUTE_SETS = [];
    FRAMEBUFFERS = [];
    ATTRIBUTE_BINDINGS = {};
    POINT_COUNT = 0;

    //Enums set at start time
    TYPES = {};
    RENDER_TYPE = {};
    SETTERS = {};
    SIDE = {};
    FILTERING = {};
    WRAP_TYPE = {};
    RENDERBUFFER_TYPE = {};
    CUBEMAP_ORDER = [];
    WRAP_DIRECTION = {};
    CLEAR_TARGET = {};
    DEPTH_FUNC = {};
    BLEND_FUNC = {};

    USING_INDICES = false;

    get SUPPORTED() { return true; }
    get PRIORITY() { return 1; }
    get TYPE() { return "GENERIC"; };

    //Quick helper function
    _REMOVE_FROM_ARRAY(ARR, VAL) {
        if (ARR.includes(VAL)) { ARR.splice(ARR.indexOf(VAL), 1); }
    }

    //Private variable for the buffer incrementing system
    _BUFFER_ID = 0;
    __DEFINE_ERROR(MSG) { console.error(`"${MSG}" is not defined in module ${this.TYPE}!`); }

    createShader(VERTEX, FRAGMENT) { this.__DEFINE_ERROR("createShader"); }
    disposeShader(SHADER) { this.__DEFINE_ERROR("disposeShader"); }
    useProgram(PROGRAM) { this.__DEFINE_ERROR("useProgram"); }
    setUniform(SHADER, UNIFORM, VALUE, NO_SET_PROGRAM) { this.__DEFINE_ERROR("setUniform"); }

    useZBuffer(FUNC) { this.__DEFINE_ERROR("useZBuffer"); }
    useBlending(FUNC) { this.__DEFINE_ERROR("useBlending"); }
    cullFace(SIDE) { this.__DEFINE_ERROR("cullFace"); }

    renderToCanvas() { this.__DEFINE_ERROR("renderToCanvas"); }
    createFramebuffer(WIDTH, HEIGHT, ATTACHMENTS) { this.__DEFINE_ERROR("createFramebuffer"); }
    useFramebuffer(FRAMEBUFFER) { this.__DEFINE_ERROR("useFramebuffer"); }
    disposeFramebuffer(FRAMEBUFFER) { this.__DEFINE_ERROR("disposeFramebuffer"); }
    resizeFramebuffer(FRAMEBUFFER, WIDTH, HEIGHT) { this.__DEFINE_ERROR("resizeFramebuffer"); }

    createTexture(DATA, WIDTH, HEIGHT) { this.__DEFINE_ERROR("createTexture"); }
    createTextureCube() { this.__DEFINE_ERROR("createTextureCube"); }
    createTexture3D() { this.__DEFINE_ERROR("createTexture3D"); }
    disposeTexture(TEXTURE) { this.__DEFINE_ERROR("disposeTexture"); }
    setFiltering(TEXTURE, NEW_FILTER, MINIMIZE) { this.__DEFINE_ERROR("setFiltering"); }
    setWrapping(TEXTURE, WRAPPING, VERTICAL) { this.__DEFINE_ERROR("setWrapping"); }

    buffersFromJSON(ATTRIBUTE_JSON) { this.__DEFINE_ERROR("buffersFromJSON"); }
    modifyAttributeSet(ATTRIBUTE_SET, NEW_DATA) { this.__DEFINE_ERROR("modifyAttributeSet") }
    disposeAttributeSet(ATTRIBUTE_SET) { this.__DEFINE_ERROR("disposeAttributeSet"); }

    changeBufferData(BUFFER, NEW_DATA, IS_INDICES) { this.__DEFINE_ERROR("changeBufferData"); }
    disposeBuffer(BUFFER) { this.__DEFINE_ERROR("disposeBuffer"); }

    setBuffer(SHADER, BUFFER_NAME, BUFFER_OBJECT) { this.__DEFINE_ERROR("setBuffer"); }
    setBufferRaw(SHADER, BUFFER_NAME, RAW_DATA) { this.__DEFINE_ERROR("setBufferRaw"); }

    drawFromBuffers(SHADER, POINT_COUNT, RENDER_TYPE) { this.__DEFINE_ERROR("drawFromBuffers"); }

    viewport(X, Y, WIDTH, HEIGHT) { this.__DEFINE_ERROR("viewport"); }
    resize(WIDTH, HEIGHT) { this.__DEFINE_ERROR("resize"); }
    clear(TARGET) { this.__DEFINE_ERROR("clear"); }
    flush() { this.__DEFINE_ERROR("flush"); }

    dispose() {
        //Call data disposal functions
        while (this.SHADERS.length > 0) { this.disposeShader(this.SHADERS[0]); }
        while (this.TEXTURES.length > 0) { this.disposeTexture(this.TEXTURES[0]); }
        while (this.BUFFERS.length > 0) { this.disposeBuffer(this.BUFFERS[0]); }
        while (this.ATTRIBUTE_SETS.length > 0) { this.disposeAttributeSet(this.ATTRIBUTE_SETS[0]); }
        while (this.FRAMEBUFFERS.length > 0) { this.disposeFramebuffer(this.FRAMEBUFFERS[0]); }
        
        //Then remove ourselves
        delete this;
    }

    setup(CANVAS, SETTINGS) { console.warn(`${this.TYPE} doesn't have a "setup" function. Does it exist?`); }
    setupTextureReader(CANVAS, SETTINGS) { console.warn(`${this.TYPE} doesn't have a "setupTextureReader" function. Does it exist?`); }
    readTexture(TEXTURE, X, Y, W, H) { console.warn(`${this.TYPE}'s "readTexture", function is not defined. Does it exist?`); }

    async shaderFromURL(VERTEX, FRAGMENT) {
        if (VERTEX && FRAGMENT) {
            const fetchedVertex = await fetch(VERTEX).then(result => result.text());
            const fetchedFragment = await fetch(FRAGMENT).then(result => result.text());
            return this.createShader(fetchedVertex, fetchedFragment);
        }

        //For single file shaders
        const fetched = await fetch(VERTEX).then(result => result.text());
        return this.createShader(fetched);
    }

    textureFromURL(url) {
        //Make a promise that loads the image, and creates the texture from it.
        return new Promise((resolve, reject) => {
            const image = new Image();

            //Create the texture
            image.onload = () => resolve(this.createTexture(image));

            //Just in case
            image.onerror = () => reject();
            image.onabort = () => reject();

            //Tell it the source of the image.
            image.src = url;
        });
    }

    constructor(CANVAS, SETTINGS) {
        //Remove ourselves if canvas doesn't exist
        if (!CANVAS) {
            this.dispose();
            return;
        }

        SETTINGS = SETTINGS || {};
        this.CANVAS = CANVAS;

        //These are seperated for cleanliness
        this.setup(CANVAS, SETTINGS);
        this.setupTextureReader(CANVAS, SETTINGS);
    }
};

//Define data holding classes
DaveShade.Shader = class {
    VERTEX = {};
    FRAGMENT = {};
    PROGRAM = null;
    PARENT_MODULE = null;

    UNIFORM_INDICIES = [];
    ACTIVE_UNIFORMS = {};
    UNIFORMS = {};

    ATTRIBUTE_INDICIES = {};
    ATTRIBUTES = {};

    TEXTURE_COUNT = 0;

    //Just compatibility
    get uniforms() {
        return this.UNIFORMS;
    }

    use() {
        this.PARENT_MODULE.useProgram(this.PROGRAM);
    }

    setUniforms(UNIFORM_JSON) {
        //Make sure we are using the program, to my knowledge this is needed for GL-likes
        this.PARENT_MODULE.useProgram(this.PROGRAM);

        //Loop through keys
        const keys = Object.keys(UNIFORM_JSON); //IIRC this is faster than "in"
        for (let i = 0; i < keys.length; i++) {
            const key = keys[i];
            if (!this.uniforms[key]) continue;

            this.PARENT_MODULE.setUniform(this, key, UNIFORM_JSON[key], true);
        }

        //Return this so that we can easily use it again.
        return UNIFORM_JSON;
    }

    setUniform(UNIFORM, VALUE) {
        this.PARENT_MODULE.useProgram(this.PROGRAM);
        this.PARENT_MODULE.setUniform(this, UNIFORM, VALUE, true);
    }

    setBuffers(BUFFER_OBJECT) {
        this.PARENT_MODULE.USING_INDICES = false;

        //Just in-case
        if (!(BUFFER_OBJECT instanceof DaveShade.AttributeSet)) {
            this.setBufferRaw(BUFFER_OBJECT);
            return;
        }

        for (let i = 0; i < BUFFER_OBJECT.KEYS.length; i++) {
            const key = BUFFER_OBJECT.KEYS[i];
            if (!(this.ATTRIBUTES[key] || key == DaveShade.INDICE_IDENTIFIER)) continue;

            if (key == DaveShade.INDICE_IDENTIFIER) this.PARENT_MODULE.USING_INDICES = true;
            this.PARENT_MODULE.setBuffer(this, key, BUFFER_OBJECT.ATTRIBUTES[key]);
        }
    }

    setBuffersRaw(RAW_DATA) {
        this.PARENT_MODULE.USING_INDICES = false;

        const keys = Object.keys(RAW_DATA);
        for (let i = 0; i < keys; i++) {
            const key = keys[i];
            if (!(this.ATTRIBUTES[key] || key == DaveShade.INDICE_IDENTIFIER)) continue;

            if (key == DaveShade.INDICE_IDENTIFIER) this.PARENT_MODULE.USING_INDICES = true;
            this.PARENT_MODULE.setBufferRaw(this, key, RAW_DATA[key]);
        }
    }

    drawFromBuffers(POINT_COUNT, RENDER_TYPE) {
        this.PARENT_MODULE.drawFromBuffers(this, POINT_COUNT, RENDER_TYPE);
    }
};

DaveShade.AttributeSet = class {
    //Simple one-liner.
    ATTRIBUTES = {};
    KEYS = [];
    PARENT_MODULE = null;

    dispose() { this.PARENT_MODULE.disposeAttributeSet(this); }
    setData(NEW_DATA) { this.PARENT_MODULE.modifyAttributeSet(this, NEW_DATA); }
};

DaveShade.Framebuffer = class {
    ATTACHMENTS = [];
    DRAW_BUFFERS = [];

    WIDTH = 0;
    HEIGHT = 0;

    COLOR_ATTACHMENTS = 0;
    PARENT_MODULE = null;

    use() {
        this.PARENT_MODULE.useFramebuffer(this);
    }
    dispose() {
        this.PARENT_MODULE.disposeFramebuffer(this);
    }
    resize(WIDTH, HEIGHT) {
        this.PARENT_MODULE.resizeFramebuffer(this, WIDTH, HEIGHT);
    }

    constructor(FBO) {
        this.FBO = FBO;
    }
};

//Texture class, with compatibility things
DaveShade.Texture = class {
    TEXTURE = null;
    get texture() { return this.TEXTURE; }
    get _UNIFORM_VALUE_() { return this.TEXTURE; }

    TYPE = "TEXTURE2D";

    WIDTH = 0;
    get width() { return this.WIDTH; }

    HEIGHT = 0;
    get height() { return this.HEIGHT; }

    DEPTH = 0;
    get depth() { return this.DEPTH; }

    PARENT_MODULE = null;

    setFiltering(NEW_FILTER, MINIMIZE) { this.PARENT_MODULE.setFiltering(this, NEW_FILTER, MINIMIZE); }
    setDirectionalWrapping(WRAPPING, VERTICAL) { this.PARENT_MODULE.setWrapping(this, WRAPPING, VERTICAL); }
    setWrapping(WRAPPING) {
        for (let i in this.PARENT_MODULE.WRAP_DIRECTION) {
            this.PARENT_MODULE.setWrapping(this, WRAPPING, this.PARENT_MODULE.WRAP_DIRECTION[i]);
        }
        
    }

    dispose() { this.PARENT_MODULE.disposeTexture(this); }
};

//Now for the base webGL module
DaveShade.WebGLModule = class extends DaveShade.Module {
    GL_VERSION = 2;
    IN_CANVAS = true;

    // prettier-ignore
    get SUPPORTED() { return (window.WebGLRenderingContext !== undefined); }
    // prettier-ignore
    get PRIORITY() { return 10; }
    // prettier-ignore
    get TYPE() { return "WEBGL";}

    _poachShaderUniforms(SHADER) {
        //* Grab the uniforms
        SHADER.UNIFORM_INDICIES = [ ...Array(this.GL.getProgramParameter(SHADER.PROGRAM, this.GL.ACTIVE_UNIFORMS)).keys() ];
        SHADER.ACTIVE_UNIFORMS = this.GL.getActiveUniforms(SHADER.PROGRAM, SHADER.UNIFORM_INDICIES, this.GL.UNIFORM_TYPE);
        SHADER.TEXTURE_COUNT = 0;

        //* use the program while we assign stuff
        this.GL.useProgram(SHADER.PROGRAM);

        //* Loop through the uniforms
        for (let id = 0; id < SHADER.ACTIVE_UNIFORMS.length; id++) {
            const uniformInfo = this.GL.getActiveUniform(SHADER.PROGRAM, id);
            const uniformName = uniformInfo.name.split("[")[0];
            const isArray = uniformInfo.name.includes("[");

            //For when "this" becomes invalid, AKA through the console
            const module = this;

            //differentiate arrays and
            if (isArray) {
                const arrayLength = uniformInfo.size;
                SHADER.UNIFORMS[uniformName] = [];

                for (let index = 0; index < arrayLength; index++) {
                    const location = this.GL.getUniformLocation(SHADER.PROGRAM, `${uniformName}[${index}]`);

                    //Stop writing code twice.
                    SHADER.UNIFORMS[`${uniformName}[${index}]`] = {
                        location: location,
                        type: uniformInfo.type,
                        isArray: isArray,
                        _value: null,

                        set value(value) {
                            module.setUniform(SHADER, uniformName, value);
                        },
                        get value() {
                            return SHADER.UNIFORMS[uniformName]["_value"];
                        },
                    };

                    SHADER.UNIFORMS[uniformName].push(SHADER.UNIFORMS[`${uniformName}[${index}]`]);
                }
            } else {
                const location = this.GL.getUniformLocation(SHADER.PROGRAM, uniformName);

                SHADER.UNIFORMS[uniformName] = {
                    location: location,
                    type: uniformInfo.type,
                    isArray: isArray,
                    _value: null,

                    set value(value) {
                        module.setUniform(SHADER, uniformName, value);
                    },
                    get value() {
                        return SHADER.UNIFORMS[uniformName]["_value"];
                    },
                };
            }

            if (uniformInfo.type == 35678) {
                SHADER.UNIFORMS[uniformName].SAMPLER_ID = SHADER.TEXTURE_COUNT;
                SHADER.TEXTURE_COUNT += 1;
            }
        }
    }

    _poachShaderAttributes(SHADER) {
        //* Grab the attributes
        SHADER.ATTRIBUTE_INDICIES = [ ...Array(this.GL.getProgramParameter(SHADER.PROGRAM, this.GL.ACTIVE_ATTRIBUTES)).keys() ];

        //* Loop through the attributes
        SHADER.ATTRIBUTE_INDICIES.forEach((attributeID) => {
            //* Lets split the attribute definition
            const attributeDef = this.GL.getActiveAttrib(SHADER.PROGRAM, attributeID);

            //? could probably conglomerate better?
            SHADER.ATTRIBUTES[attributeDef.name] = {
                type: attributeDef.type,
            };

            //* Attribute Stuff
            SHADER.ATTRIBUTES[attributeDef.name].location = this.GL.getAttribLocation(SHADER.PROGRAM, attributeDef.name);
            this.GL.enableVertexAttribArray(SHADER.ATTRIBUTES[attributeDef.name].location);

            //* Create the buffer
            SHADER.ATTRIBUTES[attributeDef.name].buffer = this.GL.createBuffer();
            this.GL.bindBuffer(this.GL.ARRAY_BUFFER, SHADER.ATTRIBUTES[attributeDef.name].buffer);
            this.GL.bufferData(this.GL.ARRAY_BUFFER, new Float32Array(65536), this.GL.STATIC_DRAW);

            //* Assign values dependant on types
            switch (SHADER.ATTRIBUTES[attributeDef.name].type) {
                case this.GL.FLOAT:
                    SHADER.ATTRIBUTES[attributeDef.name].divisions = 1;
                    break;

                case this.GL.FLOAT_VEC2:
                    SHADER.ATTRIBUTES[attributeDef.name].divisions = 2;
                    break;

                case this.GL.FLOAT_VEC3:
                    SHADER.ATTRIBUTES[attributeDef.name].divisions = 3;
                    break;

                case this.GL.FLOAT_VEC4:
                    SHADER.ATTRIBUTES[attributeDef.name].divisions = 4;
                    break;

                default:
                    SHADER.ATTRIBUTES[attributeDef.name].divisions = 1;
                    break;
            }

            const location = SHADER.ATTRIBUTES[attributeDef.name].location;
            const divisions = SHADER.ATTRIBUTES[attributeDef.name].divisions;

            //* The setter legacy (DS2)
            SHADER.ATTRIBUTES[attributeDef.name].setRaw = (newValue) => {
                this.oldAttributes[location] = 0;
                this.GL.bindBuffer(this.GL.ARRAY_BUFFER, SHADER.ATTRIBUTES[attributeDef.name].buffer);
                this.GL.bufferData(this.GL.ARRAY_BUFFER, newValue, this.GL.STATIC_DRAW);
                this.GL.vertexAttribPointer(location, divisions, this.GL.FLOAT, false, 0, 0);
            };

            //* The setter
            SHADER.ATTRIBUTES[attributeDef.name].set = (newValue) => {
                if (this.oldAttributes[location] == newValue.bufferID) return;
                this.oldAttributes[location] = newValue.bufferID;
                this.GL.bindBuffer(this.GL.ARRAY_BUFFER, newValue);
                this.GL.vertexAttribPointer(location, divisions, this.GL.FLOAT, false, 0, 0);
            };

            this.GL.vertexAttribPointer(location, divisions, this.GL.FLOAT, false, 0, 0);
        });
    }

    createShader(VERTEX, FRAGMENT) {
        if (!VERTEX && !FRAGMENT) {
            console.error("Missing VERTEX and FRAGMENT when making shader.");
            return;
        }

        //Decompose if we where only given the first argument
        if (!FRAGMENT) {
            const vertexFunction = DaveShade.findFunctionInGLSL(VERTEX, "vertex");
            const fragmentFunction = DaveShade.findFunctionInGLSL(VERTEX, "fragment");

            if (!vertexFunction || !fragmentFunction) return { status: this.COMPILE_STATUS.FAILURE };

            //Clean vertex stuff from fragment
            FRAGMENT = VERTEX.replace(vertexFunction, "")
                .replace(this.REGEX.ATTRIBUTE, "")
                .replace(fragmentFunction.split("(")[0], "void main");
            
            //Clean fragment stuff from vertex
            VERTEX = VERTEX.replace(fragmentFunction, "").replace(vertexFunction.split("(")[0],
                "void main");
        }

        //Create our shader and add it to the list
        const createdShader = new DaveShade.Shader();

        //* Compile the vertex shader
        createdShader.VERTEX.shader = this.GL.createShader(this.GL.VERTEX_SHADER);
        createdShader.VERTEX.src = VERTEX;

        //Set shader source first
        this.GL.shaderSource(createdShader.VERTEX.shader, VERTEX);
        this.GL.compileShader(createdShader.VERTEX.shader);

        //? could potentially be better?
        if (!this.GL.getShaderParameter(createdShader.VERTEX.shader, this.GL.COMPILE_STATUS)) {
            console.error(`shader not compiled!\nclearing memory\nCompile Log\n***\n${this.GL.getShaderInfoLog(createdShader.VERTEX.shader)}\n***`);
            this.disposeShader(createdShader);
            return {
                status: this.COMPILE_STATUS.FAILURE,
            };
        }

        //* Compile the fragment shader
        createdShader.FRAGMENT.shader = this.GL.createShader(this.GL.FRAGMENT_SHADER);
        createdShader.FRAGMENT.src = FRAGMENT;

        //Set shader source first
        this.GL.shaderSource(createdShader.FRAGMENT.shader, FRAGMENT);
        this.GL.compileShader(createdShader.FRAGMENT.shader);

        //? could potentially be better?
        if (!this.GL.getShaderParameter(createdShader.FRAGMENT.shader, this.GL.COMPILE_STATUS)) {
            console.error(`shader not compiled!\nclearing memory\nCompile Log\n***\n${this.GL.getShaderInfoLog(createdShader.FRAGMENT.shader)}\n***`);
            this.disposeShader(createdShader);
            return {
                status: this.COMPILE_STATUS.FAILURE,
            };
        }

        //* Get in the oven frank
        createdShader.PROGRAM = this.GL.createProgram();

        this.GL.attachShader(createdShader.PROGRAM, createdShader.VERTEX.shader);
        this.GL.attachShader(createdShader.PROGRAM, createdShader.FRAGMENT.shader);

        this.GL.linkProgram(createdShader.PROGRAM);

        //? could potentially be better?
        if (!this.GL.getProgramParameter(createdShader.PROGRAM, this.GL.LINK_STATUS)) {
            console.error(`shader not compiled!\nerror in program linking!\nclearing memory\nlink log\n***\n${gl.getProgramInfoLog(createdShader.PROGRAM)}\n***`);
            this.disposeShader(createdShader);
            return {
                status: this.COMPILE_STATUS.FAILURE,
            };
        }

        //Set and find stuff we need before finally returning the created shader
        createdShader.PARENT_MODULE = this;
        this._poachShaderUniforms(createdShader);
        this._poachShaderAttributes(createdShader);
        this.SHADERS.push(createdShader);
        return createdShader;
    }

    disposeShader(SHADER) {
        this._REMOVE_FROM_ARRAY(this.SHADERS, SHADER);

        //*Delete the program and shaders
        if (SHADER.PROGRAM) {
            this.GL.deleteProgram(SHADER.PROGRAM);
        }
        if (SHADER.VERTEX.shader) {
            this.GL.deleteShader(SHADER.VERTEX.shader);
        }
        if (SHADER.FRAGMENT.shader) {
            this.GL.deleteShader(SHADER.FRAGMENT.shader);
        }
    }

    // prettier-ignore
    useProgram(PROGRAM) { this.GL.useProgram(PROGRAM); }

    setUniform(SHADER, UNIFORM, VALUE, NO_SET_PROGRAM) {
        //If we have a _UNIFORM_VALUE_ use that.
        if (VALUE._UNIFORM_VALUE_) VALUE = VALUE._UNIFORM_VALUE_;

        //Check uniform info and set appropriately
        const uniformInfo = SHADER.UNIFORMS[UNIFORM];
        if (!uniformInfo) return;
        
        const isArray = Array.isArray(uniformInfo);
        if (isArray && Array.isArray(VALUE)) {
            if (!NO_SET_PROGRAM) this.useProgram(SHADER.PROGRAM);

            //Loop through values
            for (let i = 0; i < uniformInfo.length; i++) {
                //Make sure it is valid
                if (i > VALUE.length || !uniformInfo[i]) break;

                //Then send it over
                let itemInfo = uniformInfo[i];

                itemInfo["_value"] = VALUE[i];
                this.SETTERS[itemInfo.type](itemInfo.location, VALUE[i], itemInfo);
            }

            return;
        }
        
        if (isArray) return;
        if (!NO_SET_PROGRAM) this.useProgram(SHADER.PROGRAM);

        uniformInfo["_value"] = VALUE;
        this.SETTERS[uniformInfo.type](uniformInfo.location, VALUE, uniformInfo);
    }

    useZBuffer(FUNC) {
        //Classic "BOOL"
        switch (typeof FUNC) {
            case "boolean":
                if (FUNC) this.GL.enable(this.GL.DEPTH_TEST);
                else this.GL.disable(this.GL.DEPTH_TEST);

                this.GL.depthFunc(FUNC ? this.DEPTH_DEFAULT : this.GL.NEVER);
                break;

            case "number":
                if (FUNC == this.DEPTH_FUNC.NEVER)
                    this.GL.disable(this.GL.DEPTH_TEST);
                else this.GL.enable(this.GL.DEPTH_TEST);
                this.GL.depthFunc(FUNC);
                break;

            default: break;
        }
    }

    useBlending(S_FUNC, D_FUNC) {
        S_FUNC = S_FUNC || this.BLEND_DEFAULT_S;
        D_FUNC = D_FUNC || this.BLEND_DEFAULT_D;

        if (
            S_FUNC == this.BLEND_FUNC.NEVER ||
            D_FUNC == this.BLEND_FUNC.NEVER
        ) this.GL.disable(this.GL.BLEND);
        else {
            this.GL.enable(this.GL.BLEND);
            this.GL.blendFunc(S_FUNC, D_FUNC);
        }
    }

    cullFace(SIDE) {
        if (typeof SIDE == "undefined") {
            this.GL.disable(this.GL.CULL_FACE);
            return;
        }
        
        if (typeof SIDE != "number") return;

        if (SIDE == 0) {
            this.GL.disable(this.GL.CULL_FACE);
        } else {
            this.GL.enable(this.GL.CULL_FACE);
            this.GL.cullFace(SIDE);
        }
    }

    renderToCanvas() {
        this.GL.bindFramebuffer(this.GL.FRAMEBUFFER, null);
        if (this.GL_VERSION > 1) this.GL.drawBuffers([this.GL.BACK]);
        this.GL.viewport(0, 0, this.CANVAS.width, this.CANVAS.height);

        //Update in canvas status
        this.IN_CANVAS = true;
    }

    createFramebuffer(WIDTH, HEIGHT, ATTACHMENTS) {
        //Create and bind the framebuffer
        const framebuffer = new DaveShade.Framebuffer(this.GL.createFramebuffer());
        this.GL.bindFramebuffer(this.GL.FRAMEBUFFER, framebuffer.FBO);

        //Set some wanted values
        framebuffer.WIDTH = WIDTH;
        framebuffer.HEIGHT = HEIGHT;
        framebuffer.PARENT_MODULE = this;

        //Add the attachements
        for (let attID in ATTACHMENTS) {
            framebuffer.ATTACHMENTS.push(ATTACHMENTS[attID](framebuffer));
        }

        for (let drawBufferID = 0; drawBufferID < framebuffer.COLOR_ATTACHMENTS; drawBufferID++) {
            //framebuffer.drawBuffers.push(this.GL.NONE);
            framebuffer.DRAW_BUFFERS.push(this.DRAWBUFFER_MANAGER
                    ? this.DRAWBUFFER_MANAGER[`COLOR_ATTACHMENT${drawBufferID}`]
                    : this.GL[`COLOR_ATTACHMENT${drawBufferID}`]);
        }

        //Push it, use it, return it
        this.FRAMEBUFFERS.push(framebuffer);
        this.useFramebuffer(framebuffer);
        return framebuffer;
    }

    _quickColorBuffer(INTERNAL_FORMAT, FORMAT, TYPE) {
        return (FRAMEBUFFER) => {
            //Make sure our next buffer is even possible!
            if (this.GL_VERSION == 1 && !this.DRAWBUFFER_MANAGER && FRAMEBUFFER.COLOR_ATTACHMENTS > 0 ) {
                console.error("Cannot have multiple draw buffers! There will be graphical glitches!");
                return { resize: () => {} };
            }

            //define our info
            const renderBufferInfo = {
                TEXTURE: this.GL.createTexture(), resize: (width, height) => {
                    renderBufferInfo.WIDTH = width;
                    renderBufferInfo.HEIGHT = height;
                    this.GL.bindTexture(this.GL.TEXTURE_2D, renderBufferInfo.TEXTURE);
                    this.GL.texImage2D(this.GL.TEXTURE_2D, 0, INTERNAL_FORMAT, width, height, 0, FORMAT, TYPE, null);
                },
                dispose: () => {
                    this.GL.deleteTexture(renderBufferInfo.TEXTURE);
                },
            };

            //Size up the render buffer's texture
            renderBufferInfo.resize(FRAMEBUFFER.width, FRAMEBUFFER.height);
            this.GL.texParameteri(this.GL.TEXTURE_2D, this.GL.TEXTURE_MIN_FILTER, this.GL.NEAREST);
            this.GL.texParameteri(this.GL.TEXTURE_2D, this.GL.TEXTURE_MAG_FILTER, this.GL.NEAREST);

            //Get our color attachment
            const attachedBuffer = this.DRAWBUFFER_MANAGER
                ? this.DRAWBUFFER_MANAGER[`COLOR_ATTACHMENT${FRAMEBUFFER.COLOR_ATTACHMENTS}`]
                : this.GL[`COLOR_ATTACHMENT${FRAMEBUFFER.COLOR_ATTACHMENTS}`];
            
            this.GL.framebufferTexture2D(this.GL.FRAMEBUFFER, attachedBuffer, this.GL.TEXTURE_2D, renderBufferInfo.TEXTURE, 0);

            //Increment color attachments
            FRAMEBUFFER.COLOR_ATTACHMENTS++;

            return renderBufferInfo;
        };
    }

    useFramebuffer(FRAMEBUFFER) {
        this.GL.bindFramebuffer(this.GL.FRAMEBUFFER, FRAMEBUFFER.FBO);
        //Make sure to use our attachments
        if (this.GL_VERSION > 1) this.GL.drawBuffers(FRAMEBUFFER.DRAW_BUFFERS);
        this.GL.viewport(0, 0, FRAMEBUFFER.WIDTH, FRAMEBUFFER.HEIGHT);

        //Update in canvas status
        this.IN_CANVAS = false;
    }

    disposeFramebuffer(FRAMEBUFFER) {
        FRAMEBUFFER.ATTACHMENTS.forEach((ATTACHMENT) => {
            ATTACHMENT.dispose();
        });

        this.GL.deleteFramebuffer(FRAMEBUFFER.FBO);
        this._REMOVE_FROM_ARRAY(this.FRAMEBUFFERS, FRAMEBUFFER);
    }

    resizeFramebuffer(FRAMEBUFFER, WIDTH, HEIGHT) {
        FRAMEBUFFER.ATTACHMENTS.forEach((ATTACHMENT) => { ATTACHMENT.resize(WIDTH, HEIGHT); });

        FRAMEBUFFER.WIDTH = WIDTH;
        FRAMEBUFFER.HEIGHT = HEIGHT;
    }

    createTexture(DATA, WIDTH, HEIGHT) {
        const texture = this.GL.createTexture();
        this.GL.bindTexture(this.GL.TEXTURE_2D, texture);

        if (DATA instanceof Image) {
            this.GL.texImage2D(this.GL.TEXTURE_2D, 0, this.GL.RGBA, this.GL.RGBA, this.GL.UNSIGNED_BYTE, DATA);

            this.GL.texParameteri(this.GL.TEXTURE_2D, this.GL.TEXTURE_WRAP_S, this.GL.CLAMP_TO_EDGE);
            this.GL.texParameteri(this.GL.TEXTURE_2D, this.GL.TEXTURE_WRAP_T, this.GL.CLAMP_TO_EDGE);
            this.GL.texParameteri(this.GL.TEXTURE_2D, this.GL.TEXTURE_MIN_FILTER, this.GL.LINEAR);

            WIDTH = DATA.width;
            HEIGHT = DATA.height;
        } else {
            this.GL.texImage2D(this.GL.TEXTURE_2D, 0, this.GL.RGBA, WIDTH, HEIGHT, 0, this.GL.RGBA, this.GL.UNSIGNED_BYTE, DATA);

            this.GL.texParameteri(this.GL.TEXTURE_2D, this.GL.TEXTURE_WRAP_S, this.GL.CLAMP_TO_EDGE);
            this.GL.texParameteri(this.GL.TEXTURE_2D, this.GL.TEXTURE_WRAP_T, this.GL.CLAMP_TO_EDGE);
            this.GL.texParameteri(this.GL.TEXTURE_2D, this.GL.TEXTURE_MIN_FILTER, this.GL.LINEAR);
        }

        //Create our texture object
        const returnedTextureOBJ = new DaveShade.Texture();

        //Settings
        returnedTextureOBJ.TYPE = "TEXTURE2D";
        returnedTextureOBJ.GL_IDENTIFIER = this.GL.TEXTURE_2D;
        returnedTextureOBJ.TEXTURE = texture;
        returnedTextureOBJ.PARENT_MODULE = this;
        returnedTextureOBJ.WIDTH = WIDTH;
        returnedTextureOBJ.HEIGHT = HEIGHT;

        this.TEXTURES.push(returnedTextureOBJ);
        return returnedTextureOBJ;
    }

    createTextureCube(TEXTURES, WIDTH, HEIGHT) {
        if (!Array.isArray(TEXTURES)) return;
        if (TEXTURES.length != 6) return;

        //Create our cubemap
        const texture = this.GL.createTexture();
        this.GL.bindTexture(this.GL.TEXTURE_CUBE_MAP, texture);

        const sizes = [];

        //Loop through our cubemap
        for (let texID in TEXTURES) {
            const data = TEXTURES[texID];
            const target = daveShadeInstance.cubemapOrder[texID];

            //Parse our textures
            if (data instanceof Image) {
                this.GL.texImage2D(target, 0, this.GL.RGBA, this.GL.RGBA, this.GL.UNSIGNED_BYTE, data);
                sizes.push({ WIDTH: data.width, HEIGHT: data.height });
            } else {
                this.GL.texImage2D(target, 0, this.GL.RGBA, WIDTH, HEIGHT, 0, this.GL.RGBA, this.GL.UNSIGNED_BYTE, data);
                sizes.push({ WIDTH: WIDTH, HEIGHT: HEIGHT });
            }
        }

        this.GL.texParameteri(this.GL.TEXTURE_CUBE_MAP, this.GL.TEXTURE_WRAP_S, this.GL.CLAMP_TO_EDGE);
        this.GL.texParameteri(this.GL.TEXTURE_CUBE_MAP, this.GL.TEXTURE_WRAP_T, this.GL.CLAMP_TO_EDGE);
        this.GL.texParameteri(this.GL.TEXTURE_CUBE_MAP, this.GL.TEXTURE_MIN_FILTER, this.GL.LINEAR);

        //Create our texture object
        const returnedTextureOBJ = new DaveShade.Texture();

        //Settings
        returnedTextureOBJ.TYPE = "CUBEMAP";
        returnedTextureOBJ.GL_IDENTIFIER = this.GL.TEXTURE_CUBE_MAP;
        returnedTextureOBJ.TEXTURE = texture;
        returnedTextureOBJ.SIZES = sizes;
        returnedTextureOBJ.PARENT_MODULE = this;

        this.TEXTURES.push(returnedTextureOBJ);
        return returnedTextureOBJ;
    }

    createTexture3D(DATA, WIDTH, HEIGHT, DEPTH) {
        if (!this.GL_VERSION > 1) return;

        const texture = this.GL.createTexture();
        this.GL.bindTexture(this.GL.TEXTURE_3D, texture);

        //Set our data, if we are using an image make sure the image gets the data
        if (DATA instanceof Image) {
            //Use size or split the data in half
            WIDTH = WIDTH || DATA.height / 2;

            //Set our stuff to be appropriate
            HEIGHT = WIDTH;
            DEPTH = DATA.height / WIDTH;
            WIDTH = DATA.width;

            this.GL.texImage3D(this.GL.TEXTURE_3D, 0, this.GL.RGBA, WIDTH, HEIGHT, DEPTH, 0, this.GL.RGBA, this.GL.UNSIGNED_BYTE, DATA);
        }
        else this.GL.texImage3D(this.GL.TEXTURE_3D, 0, this.GL.RGBA, WIDTH, HEIGHT, DEPTH, 0, this.GL.RGBA, this.GL.UNSIGNED_BYTE, DATA);

        this.GL.texParameteri(this.GL.TEXTURE_3D, this.GL.TEXTURE_WRAP_S, this.GL.CLAMP_TO_EDGE);
        this.GL.texParameteri(this.GL.TEXTURE_3D, this.GL.TEXTURE_WRAP_T, this.GL.CLAMP_TO_EDGE);
        this.GL.texParameteri(this.GL.TEXTURE_3D, this.GL.TEXTURE_WRAP_R, this.GL.CLAMP_TO_EDGE);
        this.GL.texParameteri(this.GL.TEXTURE_3D, this.GL.TEXTURE_MIN_FILTER, this.GL.LINEAR);

        //Create our texture object
        const returnedTextureOBJ = new DaveShade.Texture();

        //Settings
        returnedTextureOBJ.TYPE = "TEXTURE3D";
        returnedTextureOBJ.GL_IDENTIFIER = this.GL.TEXTURE_3D;
        returnedTextureOBJ.TEXTURE = texture;
        returnedTextureOBJ.SIZES = sizes;
        returnedTextureOBJ.PARENT_MODULE = this;
        returnedTextureOBJ.WIDTH = WIDTH;
        returnedTextureOBJ.HEIGHT = HEIGHT;
        returnedTextureOBJ.DEPTH = DEPTH;

        this.TEXTURES.push(returnedTextureOBJ);
        return returnedTextureOBJ;
    }

    disposeTexture(TEXTURE) {
        this._REMOVE_FROM_ARRAY(this.TEXTURES, TEXTURE);
        this.GL.deleteTexture(TEXTURE.TEXTURE);
    }

    setFiltering(TEXTURE, NEW_FILTER, MINIMIZE) {
        MINIMIZE = MINIMIZE || false;

        this.GL.bindTexture(TEXTURE.GL_IDENTIFIER, TEXTURE.TEXTURE);

        if (MINIMIZE) this.GL.texParameteri(TEXTURE.GL_IDENTIFIER, this.GL.TEXTURE_MIN_FILTER, NEW_FILTER);
        else this.GL.texParameteri(TEXTURE.GL_IDENTIFIER, this.GL.TEXTURE_MAG_FILTER, NEW_FILTER);
    }

    setWrapping(TEXTURE, WRAPPING, DIRECTION) {
        DIRECTION = DIRECTION || 0;

        this.GL.bindTexture(TEXTURE.GL_IDENTIFIER, TEXTURE.TEXTURE);

        switch (DIRECTION) {
            //2D ones
            case this.WRAP_DIRECTION.X: this.GL.texParameteri(TEXTURE.GL_IDENTIFIER, this.GL.TEXTURE_WRAP_S, WRAPPING); break;
            case this.WRAP_DIRECTION.Y: this.GL.texParameteri(TEXTURE.GL_IDENTIFIER, this.GL.TEXTURE_WRAP_T, WRAPPING); break;

            //The 3d one, make sure the texture is 3d first
            case this.WRAP_DIRECTION.Z:
                if (TEXTURE.TYPE == "TEXTURE3D") this.GL.texParameteri(TEXTURE.GL_IDENTIFIER, this.GL.TEXTURE_WRAP_R, WRAPPING);
                break;

            default: break;
        
        }
        if (VERTICAL) this.GL.texParameteri(TEXTURE.GL_IDENTIFIER,)
    }

    //Attribute set stuff
    buffersFromJSON(ATTRIBUTE_JSON) {
        //Check initial typing before continuing, ensures compatibility with every old, and new DS3 version.
        const inputType = typeof ATTRIBUTE_JSON;
        if (!(inputType == "string" || inputType == "object")) {
            console.error(`"buffersFromJSON" detected neither a string, nor an object!\nINPUT\n***\n${ATTRIBUTE_JSON}\n***`);
            return;
        }

        //If we are trying to input a string parse it.
        if (inputType == "string") {
            //Try conversion
            try { ATTRIBUTE_JSON = JSON.parse(ATTRIBUTE_JSON); } 
            catch (error) {
                console.error(`"buffersFromJSON" JSON input is not valid!\nINPUT\n***\n${ATTRIBUTE_JSON}\n***\nERROR\n***${error}\n***`);
                return;
            }
        }

        //Create the attribute set
        const returned = new DaveShade.AttributeSet();
        returned.PARENT_MODULE = this;

        //Loop through the keys converting each one
        for (const key in ATTRIBUTE_JSON) {
            //Make sure we have some form of object, EG, Array, Float32Array, or another
            if (typeof ATTRIBUTE_JSON[key] != "object") continue;

            returned.ATTRIBUTES[key] = this.createBufferData(ATTRIBUTE_JSON[key], key == DaveShade.INDICE_IDENTIFIER);
            returned.KEYS.push(key);
        }

        this.ATTRIBUTE_SETS.push(returned);
        return returned;
    }

    modifyAttributeSet(ATTRIBUTE_SET, NEW_DATA) {
        if (!(ATTRIBUTE_SET instanceof DaveShade.AttributeSet)) {
            console.error("Tried to dispose of an object that wasn't an attribute set through \"disposeAttributeSet\".");
            return;
        }

        for (let key in ATTRIBUTE_SET.ATTRIBUTES) {
            if (NEW_DATA[key]) this.changeBufferData(ATTRIBUTE_SET.ATTRIBUTES[key], NEW_DATA[key]);
        }
    }

    disposeAttributeSet(ATTRIBUTE_SET) {
        if (!(ATTRIBUTE_SET instanceof DaveShade.AttributeSet)) {
            console.error("Tried to dispose of an object that wasn't an attribute set through \"disposeAttributeSet\".");
            return;
        }

        //Just quickly dispose of the attribute buffers
        for (const key in ATTRIBUTE_SET.ATTRIBUTES) { this.disposeBuffer(ATTRIBUTE_SET.ATTRIBUTES[key]); }
        this._REMOVE_FROM_ARRAY(this.ATTRIBUTE_SETS, ATTRIBUTE_SET);
    }

    //Buffer stuff
    createBufferData(DATA, IS_INDICES) {
        //Increment our ID
        this._BUFFER_ID++;

        const buffer = this.GL.createBuffer();
        buffer.bufferID = this._BUFFER_ID;

        //If we have indicies use indicies
        if (IS_INDICES) {
            //Convert if we just have a base array, also flatten it.
            if (Array.isArray(DATA)) DATA = new Int32Array(DATA.flat(4));

            this.GL.bindBuffer(this.GL.ELEMENT_ARRAY_BUFFER, buffer);
            this.GL.bufferData(this.GL.ELEMENT_ARRAY_BUFFER, DATA, this.GL.STATIC_DRAW);
        } else {
            //Convert if we just have a base array, also flatten it.
            if (Array.isArray(DATA)) DATA = new Float32Array(DATA.flat(4));

            this.GL.bindBuffer(this.GL.ARRAY_BUFFER, buffer);
            this.GL.bufferData(this.GL.ARRAY_BUFFER, DATA, this.GL.STATIC_DRAW);
        }

        this.BUFFERS.push(buffer);
        return buffer;
    }

    changeBufferData(BUFFER, NEW_DATA, IS_INDICES) {
        if (IS_INDICES) {
            //Convert if we just have a base array
            if (Array.isArray(NEW_DATA)) NEW_DATA = new Int32Array(NEW_DATA.flat(4));

            this.GL.bindBuffer(this.GL.ELEMENT_ARRAY_BUFFER, BUFFER);
            this.GL.bufferData(this.GL.ELEMENT_ARRAY_BUFFER, NEW_DATA, this.GL.STATIC_DRAW);
        }
        else {
            //Convert if we just have a base array
            if (Array.isArray(NEW_DATA)) NEW_DATA = new Float32Array(NEW_DATA.flat(4));

            this.GL.bindBuffer(this.GL.ARRAY_BUFFER, BUFFER);
            this.GL.bufferData(this.GL.ARRAY_BUFFER, NEW_DATA, this.GL.STATIC_DRAW);
        }
    }

    disposeBuffer(BUFFER) { 
        this._REMOVE_FROM_ARRAY(this.BUFFERS, BUFFER);
        this.GL.deleteBuffer(BUFFER);
    }

    //Setting
    setBuffer(SHADER, BUFFER_NAME, BUFFER_OBJECT) {
        //Grab relevant info
        const attributeInfo = SHADER.ATTRIBUTES[BUFFER_NAME] || { location: -1, divisions: 1 };

        //Update info if needed
        if (this.ATTRIBUTE_BINDINGS[attributeInfo.location] == BUFFER_OBJECT.bufferID) return;        
        this.ATTRIBUTE_BINDINGS[attributeInfo.location] = BUFFER_OBJECT.bufferID;

        if (BUFFER_NAME == DaveShade.INDICE_IDENTIFIER) this.GL.bindBuffer(this.GL.ELEMENT_ARRAY_BUFFER, BUFFER_OBJECT);
        else {
            this.GL.bindBuffer(this.GL.ARRAY_BUFFER, BUFFER_OBJECT);
            this.GL.vertexAttribPointer(attributeInfo.location, attributeInfo.divisions, this.GL.FLOAT, false, 0, 0);
        }
    }

    setBufferRaw(SHADER, BUFFER_NAME, RAW_DATA) {
        //Grab relevant info
        const attributeInfo = SHADER.ATTRIBUTES[BUFFER_NAME] || { location: -1, divisions: 1 };

        this.ATTRIBUTE_BINDINGS[attributeInfo.location] = 0;

        if (BUFFER_NAME == DaveShade.INDICE_IDENTIFIER) {
            this.GL.bindBuffer(this.GL.ELEMENT_ARRAY_BUFFER, attributeInfo.buffer);
            this.GL.bufferData(this.GL.ELEMENT_ARRAY_BUFFER, RAW_DATA, this.GL.STATIC_DRAW);
        }
        else {
            this.GL.bindBuffer(this.GL.ARRAY_BUFFER, attributeInfo.buffer);
            this.GL.bufferData(this.GL.ARRAY_BUFFER, RAW_DATA, this.GL.STATIC_DRAW);
            this.GL.vertexAttribPointer(attributeInfo.location, attributeInfo.divisions, this.GL.FLOAT, false, 0, 0);
        }
    }

    drawFromBuffers(SHADER, POINT_COUNT, RENDER_TYPE) {
        //Make sure we are using the shader
        SHADER.use();

        //Draw using indicies if we are using indicies
        if (!this.USING_INDICES) this.GL.drawArrays(RENDER_TYPE || this.GL.TRIANGLES, 0, POINT_COUNT);
        else this.GL.drawElements(RENDER_TYPE || this.GL.TRIANGLES, POINT_COUNT, this.GL.UNSIGNED_INT, 0);

        //Increment drawn tri count
        this.POINT_COUNT += POINT_COUNT;
    }

    resize(WIDTH, HEIGHT) {
        this.CANVAS.width = WIDTH;
        this.CANVAS.height = HEIGHT;

        if (this.IN_CANVAS) {
            this.viewport(0, 0, WIDTH, HEIGHT);
        }
    }

    // prettier-ignore
    viewport(X, Y, WIDTH, HEIGHT) { this.GL.viewport(X, Y, WIDTH, HEIGHT); }

    clear(TARGET) {
        if (typeof TARGET != "number") return;

        this.POINT_COUNT = 0;
        this.GL.clear(TARGET);
    }

    // prettier-ignore
    flush() { this.GL.flush(); }

    // prettier-ignore
    setup(CANVAS, SETTINGS) {
        //Try webGL2 creation first
        this.GL = CANVAS.getContext("webgl2", SETTINGS);
        this.VOA_MANAGER = this.GL;

        //If we fail try webGL1
        if (!this.GL) {
            this.GL = CANVAS.getContext("webgl", SETTINGS);
            this.GL_VERSION = 1;
            
            //Webgl doesn't have native support for VOAs or Multipass Rendering so we add the addon for VOAs, and extra Draw Buffers
            this.VOA_MANAGER = this.GL.getExtension("OES_vertex_array_object");
            this.DRAWBUFFER_MANAGER = this.GL.getExtension("WEBGL_draw_buffers");
        } 
        //Else we add our extensions
        else {
            this.GL_VERSION = 2;
            this.COLORBUFFER_FLOAT = this.GL.getExtension("EXT_color_buffer_float");
            this.FLOAT_BLEND = this.GL.getExtension("EXT_float_blend");
        }

        //Now we set up our variables
        //First clear targets
        this.CLEAR_TARGET.COLOR = this.GL.COLOR_BUFFER_BIT;
        this.CLEAR_TARGET.DEPTH = this.GL.DEPTH_BUFFER_BIT;
        this.CLEAR_TARGET.STENCIL = this.GL.STENCIL_BUFFER_BIT;

        //Face sides
        this.SIDE.FRONT = this.GL.FRONT;
        this.SIDE.BACK = this.GL.BACK;
        this.SIDE.BOTH = this.GL.FRONT_AND_BACK;
        this.SIDE.NEITHER = 0;

        //Depth Functions
        this.DEPTH_FUNC.NEVER = this.GL.NEVER;
        this.DEPTH_FUNC.NOTEQUAL = this.GL.NOTEQUAL;
        this.DEPTH_FUNC.LESS = this.GL.LESS;
        this.DEPTH_FUNC.LEQUAL = this.GL.LEQUAL;
        this.DEPTH_FUNC.EQUAL = this.GL.EQUAL;
        this.DEPTH_FUNC.GEQUAL = this.GL.GEQUAL;
        this.DEPTH_FUNC.GREATER = this.GL.GREATER;
        this.DEPTH_FUNC.ALWAYS = this.GL.ALWAYS;

        //Blend Functions
        this.BLEND_FUNC.NEVER = -1;
        this.BLEND_FUNC.ZERO = this.GL.ZERO;
        this.BLEND_FUNC.ONE = this.GL.ONE;
        this.BLEND_FUNC.SRC_COLOR = this.GL.SRC_COLOR;
        this.BLEND_FUNC.INV_SRC_COLOR = this.GL.ONE_MINUS_SRC_COLOR;
        this.BLEND_FUNC.DST_COLOR = this.GL.DST_COLOR;
        this.BLEND_FUNC.INV_DST_COLOR = this.GL.ONE_MINUS_DST_COLOR;
        this.BLEND_FUNC.SRC_ALPHA = this.GL.SRC_ALPHA;
        this.BLEND_FUNC.INV_SRC_ALPHA = this.GL.ONE_MINUS_SRC_ALPHA;
        this.BLEND_FUNC.DST_ALPHA = this.GL.DST_ALPHA;
        this.BLEND_FUNC.INV_DST_ALPHA = this.GL.ONE_MINUS_DST_ALPHA;
        this.BLEND_FUNC.CONSTANT_COLOR = this.GL.CONSTANT_COLOR;
        this.BLEND_FUNC.INV_CONSTANT = this.GL.ONE_MINUS_CONSTANT_COLOR;
        this.BLEND_FUNC.CONSTANT_ALPHA = this.GL.CONSTANT_ALPHA;
        this.BLEND_FUNC.INV_CONSTANT_ALPHA = this.GL.ONE_MINUS_CONSTANT_ALPHA;
        this.BLEND_FUNC.SRC_ALPHA_SATURATE = this.GL.SRC_ALPHA_SATURATE;

        //Set defaults for depth and blend functions
        this.DEPTH_DEFAULT = this.DEPTH_FUNC.LEQUAL;
        this.BLEND_DEFAULT_S = this.BLEND_FUNC.ONE;
        this.BLEND_DEFAULT_D = this.BLEND_FUNC.INV_SRC_ALPHA;

        //Types

        //Bitty
        this.TYPES.BOOL = this.GL.BOOL;
        this.TYPES.INT = this.GL.INT;
        this.TYPES.UNSIGNED_INT = this.GL.UNSIGNED_INT;

        //Floaty
        this.TYPES.FLOAT = this.GL.FLOAT;
        this.TYPES.FLOAT_VEC2 = this.GL.FLOAT_VEC2;
        this.TYPES.FLOAT_VEC3 = this.GL.FLOAT_VEC3;
        this.TYPES.FLOAT_VEC4 = this.GL.FLOAT_VEC4;

        this.TYPES.FLOAT_MAT2 = this.GL.FLOAT_MAT2;
        this.TYPES.FLOAT_MAT3 = this.GL.FLOAT_MAT3;
        this.TYPES.FLOAT_MAT4 = this.GL.FLOAT_MAT4;

        //Textures
        this.TYPES.SAMPLER_2D = this.GL.SAMPLER_2D;
        this.TYPES.SAMPLER_CUBE = this.GL.SAMPLER_CUBE;
        this.TYPES.SAMPLER_3D = this.GL.SAMPLER_3D;

        //Setters
        
        //We clamp the boolean
        this.SETTERS[this.GL.BOOL] = (LOCATION, VALUE) => { this.GL.uniform1ui(LOCATION, Math.max(Math.min(1, VALUE | 0), 0)); }

        //Make sure integers are rounded
        this.SETTERS[this.GL.INT] = (LOCATION, VALUE) => { this.GL.uniform1i(LOCATION, VALUE | 0); }
        this.SETTERS[this.GL.UNSIGNED_INT] = (LOCATION, VALUE) => { this.GL.uniform1ui(LOCATION, VALUE | 0); }

        //Then the float likes
        this.SETTERS[this.GL.FLOAT] = (LOCATION, VALUE) => { this.GL.uniform1f(LOCATION, VALUE); }
        this.SETTERS[this.GL.FLOAT_VEC2] = (LOCATION, VALUE) => { this.GL.uniform2fv(LOCATION, VALUE); }
        this.SETTERS[this.GL.FLOAT_VEC3] = (LOCATION, VALUE) => { this.GL.uniform3fv(LOCATION, VALUE); }
        this.SETTERS[this.GL.FLOAT_VEC4] = (LOCATION, VALUE) => { this.GL.uniform4fv(LOCATION, VALUE); }
        
        this.SETTERS[this.GL.FLOAT_MAT2] = (LOCATION, VALUE) => { this.GL.uniformMatrix2fv(LOCATION, false, VALUE); }
        this.SETTERS[this.GL.FLOAT_MAT3] = (LOCATION, VALUE) => { this.GL.uniformMatrix3fv(LOCATION, false, VALUE); }
        this.SETTERS[this.GL.FLOAT_MAT4] = (LOCATION, VALUE) => { this.GL.uniformMatrix4fv(LOCATION, false, VALUE); }

        //Finally the textures, these ones are a little more complicated
        this.SETTERS[this.GL.SAMPLER_2D] = (LOCATION, VALUE, UNIFORM_INFO) => {
            this.GL.activeTexture(this.GL[`TEXTURE${UNIFORM_INFO.SAMPLER_ID}`]);
            this.GL.bindTexture(this.GL.TEXTURE_2D, VALUE);
            this.GL.uniform1i(LOCATION, UNIFORM_INFO.SAMPLER_ID);
        }

        this.SETTERS[this.GL.SAMPLER_CUBE] = (LOCATION, VALUE, UNIFORM_INFO) => {
            this.GL.activeTexture(this.GL[`TEXTURE${UNIFORM_INFO.SAMPLER_ID}`]);
            this.GL.bindTexture(this.GL.TEXTURE_CUBE_MAP, VALUE);
            this.GL.uniform1i(LOCATION, UNIFORM_INFO.SAMPLER_ID);
        }

        this.SETTERS[this.GL.SAMPLER_3D] = (LOCATION, VALUE, UNIFORM_INFO) => {
            this.GL.activeTexture(this.GL[`TEXTURE${UNIFORM_INFO.SAMPLER_ID}`]);
            this.GL.bindTexture(this.GL.TEXTURE_3D, VALUE);
            this.GL.uniform1i(LOCATION, UNIFORM_INFO.SAMPLER_ID);
        }

        //Render types
        this.RENDER_TYPE.POINTS = this.GL.POINTS;
        this.RENDER_TYPE.LINE_STRIP = this.GL.LINE_STRIP;
        this.RENDER_TYPE.LINE_LOOP = this.GL.LINE_LOOP;
        this.RENDER_TYPE.LINES = this.GL.LINES;
        this.RENDER_TYPE.TRIANGLE_STRIP = this.GL.TRIANGLE_STRIP;
        this.RENDER_TYPE.TRIANGLE_FAN = this.GL.TRIANGLE_FAN;
        this.RENDER_TYPE.TRIANGLES = this.GL.TRIANGLES;

        //Renderbuffer types
        this.RENDERBUFFER_TYPE.TEXTURE_RGB = this._quickColorBuffer(this.GL.RGB, this.GL.RGB, this.GL.UNSIGNED_BYTE);
        this.RENDERBUFFER_TYPE.TEXTURE_RGBA = this._quickColorBuffer(this.GL.RGBA, this.GL.RGBA, this.GL.UNSIGNED_BYTE);
        if (this.GL_VERSION > 1) {
            this.RENDERBUFFER_TYPE.TEXTURE_RGBA_FLOAT = this._quickColorBuffer(this.GL.RGBA16F, this.GL.RGBA, this.GL.FLOAT);
            this.RENDERBUFFER_TYPE.TEXTURE_R = this._quickColorBuffer(this.GL.R8, this.GL.RED, this.GL.UNSIGNED_BYTE);
            this.RENDERBUFFER_TYPE.TEXTURE_R_FLOAT = this._quickColorBuffer(this.GL.R16F, this.GL.RED, this.GL.FLOAT);
        }
        
        //This one is a wee bit more complex
        this.RENDERBUFFER_TYPE.DEPTH = (FRAMEBUFFER) => {
            //define our info
            const renderBufferInfo = {
                renderBuffer: this.GL.createRenderbuffer(),
                resize: (width, height) => {
                    renderBufferInfo.WIDTH = width;
                    renderBufferInfo.HEIGHT = height;
                    this.GL.bindRenderbuffer(this.GL.RENDERBUFFER, renderBufferInfo.renderBuffer);
                    this.GL.renderbufferStorage(this.GL.RENDERBUFFER, this.GL.DEPTH_COMPONENT16, width, height);
                },
                dispose: () => {
                    this.GL.deleteRenderbuffer(renderBufferInfo.renderBuffer);
                },
            };

            //Resize and attach our buffer
            renderBufferInfo.resize(FRAMEBUFFER.WIDTH, FRAMEBUFFER.HEIGHT);
            this.GL.framebufferRenderbuffer(this.GL.FRAMEBUFFER, this.GL.DEPTH_ATTACHMENT, this.GL.RENDERBUFFER, renderBufferInfo.renderBuffer);

            return renderBufferInfo;
        };

        //Then lets get that cubemap order
        this.CUBEMAP_ORDER = [
            this.GL.TEXTURE_CUBE_MAP_POSITIVE_X,
            this.GL.TEXTURE_CUBE_MAP_POSITIVE_Y,
            this.GL.TEXTURE_CUBE_MAP_POSITIVE_Z,
            this.GL.TEXTURE_CUBE_MAP_NEGATIVE_X,
            this.GL.TEXTURE_CUBE_MAP_NEGATIVE_Y,
            this.GL.TEXTURE_CUBE_MAP_NEGATIVE_Z
        ];

        //Set wrap directions
        this.WRAP_DIRECTION.X = 0;
        this.WRAP_DIRECTION.Y = 1;
        this.WRAP_DIRECTION.Z = 2;

        //Filtering modes
        this.FILTERING.LINEAR = this.GL.LINEAR;
        this.FILTERING.NEAREST = this.GL.NEAREST;

        //Wrapping modes
        this.WRAP_TYPE.REPEAT = this.GL.REPEAT;
        this.WRAP_TYPE.CLAMP = this.GL.CLAMP_TO_EDGE;
        this.WRAP_TYPE.MIRRORED = this.GL.MIRRORED_REPEAT;
    }

    setupTextureReader(CANVAS, SETTINGS) {
        //? create stuff required to render these temporary textures
        this.TEXTURE_READING_SHADER = this.createShader(
            `precision highp float;
        attribute vec4 a_position;
        attribute vec2 a_texcoord;

        varying vec2 v_texCoord;
        
        void main() {
            gl_Position = a_position;
            v_texCoord = a_texcoord;
        }
        `,
            `precision highp float;
        varying vec2 v_texCoord;

        uniform sampler2D u_texture;
        
        void main() {
            gl_FragColor = texture2D(u_texture, v_texCoord);
        }
        `);

        //? Create the data for the quad
        this.TEXTURE_READING_QUAD = this.buffersFromJSON({
            a_position: new Float32Array([
                1, -1, 0, 1,
                -1, -1, 0, 1,
                1, 1, 0, 1,

                -1, -1, 0, 1,
                -1, 1, 0, 1,
                1, 1, 0, 1
            ]),
            a_texcoord: new Float32Array([
                1, 1,
                0, 1,
                1, 0,

                0, 1,
                0, 0,
                1, 0
            ]),
        });

        this.TEXTURE_READING_BUFFER = this.createFramebuffer(1, 1, [ this.RENDERBUFFER_TYPE.TEXTURE_RGBA ]);

        //? Make sure we are rendering to the canvas!!!
        this.renderToCanvas();
    }

    readTexture(TEXTURE, X, Y, W, H) {
        //Make sure width >= 1
        if (typeof W != "number" || !W) W = 1;
        else W = Math.max(1, W);

        //Make sure height >= 1
        if (typeof H != "number" || !H) H = 1;
        else H = Math.max(1, H);

        //Resize the texture
        this.TEXTURE_READING_BUFFER.resize(TEXTURE.WIDTH, TEXTURE.HEIGHT);
        this.TEXTURE_READING_BUFFER.use();

        //Clear and draw
        this.GL.clear(this.GL.COLOR_BUFFER_BIT);
        this.TEXTURE_READING_SHADER.setUniform("u_texture", TEXTURE.TEXTURE);
        this.TEXTURE_READING_SHADER.setBuffers(this.TEXTURE_READING_QUAD);
        this.TEXTURE_READING_SHADER.drawFromBuffers(6);

        //Then finally get the data
        let output = new Uint8Array(4 * W * H);
        this.GL.readPixels(X, Y, W, H, this.GL.RGBA, this.GL.UNSIGNED_BYTE, output);
        //scale it back down to hopefully save ram
        this.TEXTURE_READING_BUFFER.resize(1, 1);

        return Array.from(output);
    }
};

DaveShade.MODULES.push(DaveShade.WebGLModule);

//Finally we are back where we started.
DaveShade.createInstance = (CANVAS, SETTINGS, WANTED_MODULE) => {
    //Try to find the wanted module
    if (WANTED_MODULE) {
        //Search the array to find one
        const found = DaveShade.MODULES.find((module) => module.prototype.TYPE == WANTED_MODULE);

        //If found do a quick check to make sure it is supported
        if (found) {
            if (found.prototype.SUPPORTED) return new found(CANVAS, SETTINGS);
            else
                console.warn(`Module "${WANTED_MODULE}" is not supported! Searching for a supported one.`);
        }
        //If not found continue with a search
        else
            console.warn(`Module "${WANTED_MODULE}" not found! Doing a search.`);
    }

    let bestModule = null;
    let highestPriority = 0;

    //Search for the highest priority module with support
    for (let moduleID in DaveShade.MODULES) {
        const module = DaveShade.MODULES[moduleID];
        if (module.prototype.SUPPORTED) {
            let modulePriority = module.prototype.PRIORITY;
            if (modulePriority > highestPriority) {
                highestPriority = modulePriority;
                bestModule = module;
            }
        }
    }

    //Finally if found create it
    if (bestModule) {
        return new bestModule(CANVAS, SETTINGS);
    }

    console.error("No module is supported!");
};

//A GLSL helper function
DaveShade.findFunctionInGLSL = (glsl, func, type) => {
    type = type || "void";
    func = func || "func";

    //Match out the function
    const matches = glsl.match(RegExp(`(${type})(\\s*)(${func})`));
    if (matches && matches.length > 0) {
        let matcher = matches[0];
        let inFunction = 0;
        let funcCode = "";
        const charIndex = glsl.indexOf(matcher);

        //Loop through every character until we get out of the function
        for (let index = charIndex; index < glsl.length; index++) {
            let char = glsl.charAt(index);
            funcCode += char;

            if (char == "{") {
                inFunction++;
            } else if (char == "}") {
                inFunction--;
                if (inFunction == 0) {
                    //Return our code if we get out of our function
                    return funcCode;
                }
            }
        }
    }

    //Return a blank if we don't have any function
    return "";
};

//--\\  ../dist/extras/vector2.js  //--\\
DaveShade.Vector2 = class {
    //Private values
    #x = 0; #y = 0;
    #onChange = null;

    //Do an on change value
    set onChange(v) { if (typeof v == "function") this.#onChange = v; }
    get onChange() { return this.#onChange; }

    //To keep the vector clean and detect and to look for mutations
    set x(v) {
        this.#x = DaveShade.cleanNumber(v);
        if (this.#onChange) this.#onChange();
    }
    get x() {return this.#x; }
    
    set y(v) {
        this.#y = DaveShade.cleanNumber(v);
        if (this.#onChange) this.#onChange();
    }
    get y() { return this.#y; }

    //Clean and simple
    get _UNIFORM_VALUE_() { return [ this.x, this.y ]; }

    //Basic methods
    constructor(x, y) { 
        this.x = DaveShade.cleanNumber(x);
        
        //If we only define x, use x
        this.y = (y === undefined) ? this.x : DaveShade.cleanNumber(y);
    }

    duplicate() { return new DaveShade.Vector2(this.x, this.y); }

    //Basic arithmatic
    add(x, y) {
        //If we are adding by a vector
        if (x instanceof DaveShade.Vector2) {
            const returned = this.duplicate();

            returned.x += x.x;
            returned.y += x.y;

            return returned;
        }
        
        //If we aren't a vector 3, turn into one.
        return this.add(new DaveShade.Vector2(x, y));
    }

    subtract(x, y) {
        //If we are subtracting by a vector
        if (x instanceof DaveShade.Vector2) {
            const returned = this.duplicate();

            returned.x -= x.x;
            returned.y -= x.y;

            return returned;
        }
        
        //If we aren't a vector 3, turn into one.
        return this.subtract(new DaveShade.Vector2(x, y));
    }

    multiply(x, y) {
        //If we are multiplying by a vector
        if (x instanceof DaveShade.Vector2) {
            const returned = this.duplicate();

            returned.x *= x.x;
            returned.y *= x.y;

            return returned;
        }

        //If we aren't a vector 3, turn into one.
        return this.multiply(new DaveShade.Vector2(x, y));
    }

    divide(x, y) {
        //If we are dividing by a vector
        if (x instanceof DaveShade.Vector2) {
            const returned = this.duplicate();

            returned.x /= x.x;
            returned.y /= x.y;

            return returned;
        }
        
        //If we aren't a vector 3, turn into one.
        return this.divide(new DaveShade.Vector2(x, y));
    }

    exponent(x, y) {
        //If we are exponentiating by a vector
        if (x instanceof DaveShade.Vector2) {
            const returned = this.duplicate();

            returned.x = Math.pow(returned.x, x.x);
            returned.y = Math.pow(returned.y, x.y);

            return returned;
        }
        
        //If we aren't a vector 3, turn into one.
        return this.exponent(new DaveShade.Vector2(x, y));
    }

    //Also add some shortcuts
    sub(x, y) { return this.subtract(x, y); }
    mul(x, y) { return this.multiply(x, y); }
    div(x, y) { return this.divide(x, y); }
    pow(x, y) { return this.exponent(x, y); }

    //comparisons, with a shorthand
    equals(x, y) {
        if (x instanceof DaveShade.Vector2) return x == this.x && y == this.y;
        return this.equals(new DaveShade.Vector2(x, y));
    }

    dot(x, y) {
        if (x instanceof DaveShade.Vector2) {
            const m = this.mul(x);
            return m.x + m.y;
        }

        return this.dot(new DaveShade.Vector2(x, y));
    }

    eql(x, y) { return this.equals(x, y); }

    //Useful data
    get lengthSquared() { return (this.x * this.x) + (this.y * this.y); }
    get length() { return Math.sqrt(this.lengthSquared); }

    get normalized() { return this.div(this.length); }

    //Stranger transformations
    flip() { return new DaveShade.Vector2(-this.x, -this.y); }
    parallel() { return new DaveShade.Vector2(this.y, -this.x); }

    rotate(a) {
        return new DaveShade.Vector2(
            this.y * Math.sin(a) + this.x * Math.cos(a),
            this.y * Math.cos(a) - this.x * Math.sin(a)
        )
    }
}

//Some basic vectors and directions
DaveShade.Vector2.zero = () => { return new DaveShade.Vector2(0); }
DaveShade.Vector2.one = () => { return new DaveShade.Vector2(1); }

DaveShade.Vector2.right = () => { return new DaveShade.Vector2(1, 0); }
DaveShade.Vector2.left = () => { return new DaveShade.Vector2(-1, 0); }

DaveShade.Vector2.up = () => { return new DaveShade.Vector2(0, 1); }
DaveShade.Vector2.down = () => { return new DaveShade.Vector2(0, -1); }
//--\\  ../dist/extras/vector3.js  //--\\
DaveShade.Vector3 = class {
    //Private values
    #x = 0; #y = 0; #z = 0;
    #onChange = null;

    //Do an on change value
    set onChange(v) { if (typeof v == "function") this.#onChange = v; }
    get onChange() { return this.#onChange; }

    //To keep the vector clean and to look for mutations
    set x(v) {
        this.#x = DaveShade.cleanNumber(v);
        if (this.#onChange) this.#onChange();
    }
    get x() { return this.#x; }
    
    set y(v) {
        this.#y = DaveShade.cleanNumber(v);
        if (this.#onChange) this.#onChange();
    }
    get y() { return this.#y; }
    
    set z(v) {
        this.#z = DaveShade.cleanNumber(v);
        if (this.#onChange) this.#onChange();
    }
    get z() { return this.#z; }

    //Clean and simple
    get _UNIFORM_VALUE_() { return [ this.x, this.y, this.z ]; }

    //Basic methods
    constructor(x, y, z) { 
        this.x = DaveShade.cleanNumber(x);
        
        //If we only define x, use x
        if (y === undefined || z === undefined) {
            this.y = this.x;
            this.z = this.x;
        }
        else {
            this.y = DaveShade.cleanNumber(y);
            this.z = DaveShade.cleanNumber(z);
        }
    }

    duplicate() { return new DaveShade.Vector3(this.x, this.y, this.z); }

    //Basic arithmatic
    add(x, y, z) {
        //If we are adding by a vector
        if (x instanceof DaveShade.Vector3) {
            const returned = this.duplicate();

            returned.x += x.x;
            returned.y += x.y;
            returned.z += x.z;

            return returned;
        }
        
        //If we aren't a vector 3, turn into one.
        return this.add(new DaveShade.Vector3(x, y, z));
    }

    subtract(x, y, z) {
        //If we are subtracting by a vector
        if (x instanceof DaveShade.Vector3) {
            const returned = this.duplicate();

            returned.x -= x.x;
            returned.y -= x.y;
            returned.z -= x.z;

            return returned;
        }
        
        //If we aren't a vector 3, turn into one.
        return this.subtract(new DaveShade.Vector3(x, y, z));
    }

    multiply(x, y, z) {
        //If we are multiplying by a vector
        if (x instanceof DaveShade.Vector3) {
            const returned = this.duplicate();

            returned.x *= x.x;
            returned.y *= x.y;
            returned.z *= x.z;

            return returned;
        }

        //If we aren't a vector 3, turn into one.
        return this.multiply(new DaveShade.Vector3(x, y, z));
    }

    divide(x, y, z) {
        //If we are dividing by a vector
        if (x instanceof DaveShade.Vector3) {
            const returned = this.duplicate();

            returned.x /= x.x;
            returned.y /= x.y;
            returned.z /= x.z;

            return returned;
        }
        
        //If we aren't a vector 3, turn into one.
        return this.divide(new DaveShade.Vector3(x, y, z));
    }

    exponent(x, y, z) {
        //If we are exponentiating by a vector
        if (x instanceof DaveShade.Vector3) {
            const returned = this.duplicate();

            returned.x = Math.pow(returned.x, x.x);
            returned.y = Math.pow(returned.y, x.y);
            returned.z = Math.pow(returned.z, x.z);

            return returned;
        }
        
        //If we aren't a vector 3, turn into one.
        return this.exponent(new DaveShade.Vector3(x, y, z));
    }

    //Also add some shortcuts
    sub(x, y, z) { return this.subtract(x, y, z); }
    mul(x, y, z) { return this.multiply(x, y, z); }
    div(x, y, z) { return this.divide(x, y, z); }
    pow(x, y, z) { return this.exponent(x, y, z); }

    //comparisons, with a shorthand
    equals(x, y, z) {
        if (x instanceof DaveShade.Vector3) return x == this.x && y == this.y && z == this.z;
        return this.equals(new DaveShade.Vector3(x, y, z));
    }

    dot(x, y, z) {
        if (x instanceof DaveShade.Vector3) {
            const m = this.mul(x);
            return m.x + m.y + m.z;
        }

        return this.dot(new DaveShade.Vector3(x, y, z));
    }

    eql(x, y, z) { return this.equals(x, y, z); }

    //Useful data
    get lengthSquared() { return (this.x * this.x) + (this.y * this.y) + (this.z * this.z); }
    get length() { return Math.sqrt(this.lengthSquared); }

    get normalized() { return this.div(this.length); }

    //Stranger transformations
    flip() { return new DaveShade.Vector3(-this.x, -this.y, -this.z); }
    
    cross(x, y, z) {
        //If we are a vector, start.
        if (x instanceof DaveShade.Vector3) return new DaveShade.Vector3(
            this.y * x.z - this.z * x.y,
            this.z * x.x - this.x * x.z,
            this.x * x.y - this.y * x.x
        );

        //Otherwise, convert
        return this.cross(new DaveShade.Vector3(x, y, z));
    }

    //Simple rotations, since we may want to rotate a vector 3
    rotateX(a) {
        return new DaveShade.Vector3(
            this.x,
            this.z * Math.sin(a) + this.y * Math.cos(a),
            this.z * Math.cos(a) - this.y * Math.sin(a)
        )
    }

    rotateY(a) {
        return new DaveShade.Vector3(
            this.z * Math.sin(a) + this.x * Math.cos(a),
            this.y,
            this.z * Math.cos(a) - this.x * Math.sin(a)
        )
    }

    rotateZ(a) {
        return new DaveShade.Vector3(
            this.y * Math.sin(a) + this.x * Math.cos(a),
            this.y * Math.cos(a) - this.x * Math.sin(a),
            this.z
        )
    }
}

//Some basic vectors and directions
DaveShade.Vector3.zero = () => { return new DaveShade.Vector3(0); }
DaveShade.Vector3.one = () => { return new DaveShade.Vector3(1); }

DaveShade.Vector3.right = () => { return new DaveShade.Vector3(1, 0, 0); }
DaveShade.Vector3.left = () => { return new DaveShade.Vector3(-1, 0, 0); }

DaveShade.Vector3.up = () => { return new DaveShade.Vector3(0, 1, 0); }
DaveShade.Vector3.down = () => { return new DaveShade.Vector3(0, -1, 0); }

DaveShade.Vector3.forward = () => { return new DaveShade.Vector3(0, 0, 1); }
DaveShade.Vector3.backward = () => { return new DaveShade.Vector3(0, 0, -1); }
//--\\  ../dist/extras/vector4.js  //--\\
DaveShade.Vector4 = class {
    //Private values
    #x = 0; #y = 0; #z = 0; #w = 0;
    #onChange = null;

    //Do an on change value
    set onChange(v) { if (typeof v == "function") this.#onChange = v; }
    get onChange() { return this.#onChange; }

    //To keep the vector clean
    set x(v) {
        this.#x = DaveShade.cleanNumber(v);
        if (this.#onChange) this.#onChange();
    }
    get x() { return this.#x; }
    
    set y(v) {
        this.#y = DaveShade.cleanNumber(v);
        if (this.#onChange) this.#onChange();
    }
    get y() { return this.#y; }
    
    set z(v) {
        this.#z = DaveShade.cleanNumber(v);
        if (this.#onChange) this.#onChange();
    }
    get z() { return this.#z; }
    
    set w(v) {
        this.#w = DaveShade.cleanNumber(v);
        if (this.#onChange) this.#onChange();
    }
    get w() { return this.#w; }

    //Clean and simple
    get _UNIFORM_VALUE_() { return [ this.x, this.y, this.z, this.w ]; }

    //Basic methods
    constructor(x, y, z, w) { 
        this.x = DaveShade.cleanNumber(x);
        
        //If we only define x, use x
        if (y === undefined || z === undefined || w === undefined) {
            this.y = this.x;
            this.z = this.x;
            this.w = this.x;
        }
        else {
            this.y = DaveShade.cleanNumber(y);
            this.z = DaveShade.cleanNumber(z);
            this.w = DaveShade.cleanNumber(w);
        }
    }

    duplicate() { return new DaveShade.Vector4(this.x, this.y, this.z, this.w); }

    //Basic arithmatic
    add(x, y, z, w) {
        //If we are adding by a vector
        if (x instanceof DaveShade.Vector4) {
            const returned = this.duplicate();

            returned.x += x.x;
            returned.y += x.y;
            returned.z += x.z;
            returned.w += x.w;

            return returned;
        }
        
        //If we aren't a vector 3, turn into one.
        return this.add(new DaveShade.Vector4(x, y, z, w));
    }

    subtract(x, y, z, w) {
        //If we are subtracting by a vector
        if (x instanceof DaveShade.Vector4) {
            const returned = this.duplicate();

            returned.x -= x.x;
            returned.y -= x.y;
            returned.z -= x.z;
            returned.w -= x.w;

            return returned;
        }
        
        //If we aren't a vector 3, turn into one.
        return this.subtract(new DaveShade.Vector4(x, y, z, w));
    }

    multiply(x, y, z, w) {
        //If we are multiplying by a vector
        if (x instanceof DaveShade.Vector4) {
            const returned = this.duplicate();

            returned.x *= x.x;
            returned.y *= x.y;
            returned.z *= x.z;
            returned.w *= x.w;

            return returned;
        }

        //If we aren't a vector 3, turn into one.
        return this.multiply(new DaveShade.Vector4(x, y, z, w));
    }

    divide(x, y, z, w) {
        //If we are dividing by a vector
        if (x instanceof DaveShade.Vector4) {
            const returned = this.duplicate();

            returned.x /= x.x;
            returned.y /= x.y;
            returned.z /= x.z;
            returned.w /= x.w;

            return returned;
        }
        
        //If we aren't a vector 3, turn into one.
        return this.divide(new DaveShade.Vector4(x, y, z, w));
    }

    exponent(x, y, z, w) {
        //If we are exponentiating by a vector
        if (x instanceof DaveShade.Vector4) {
            const returned = this.duplicate();

            returned.x = Math.pow(returned.x, x.x);
            returned.y = Math.pow(returned.y, x.y);
            returned.z = Math.pow(returned.z, x.z);
            returned.w = Math.pow(returned.w, x.w);

            return returned;
        }
        
        //If we aren't a vector 3, turn into one.
        return this.exponent(new DaveShade.Vector4(x, y, z, w));
    }

    //Also add some shortcuts
    sub(x, y, z, w) { return this.subtract(x, y, z, w); }
    mul(x, y, z, w) { return this.multiply(x, y, z, w); }
    div(x, y, z, w) { return this.divide(x, y, z, w); }
    pow(x, y, z, w) { return this.exponent(x, y, z, w); }

    //comparisons, with a shorthand
    equals(x, y, z, w) {
        if (x instanceof DaveShade.Vector4) return x == this.x && y == this.y && z == this.z && w == this.w;
        return this.equals(new DaveShade.Vector4(x, y, z, w));
    }

    dot(x, y, z, w) {
        if (x instanceof DaveShade.Vector4) {
            const m = this.mul(x);
            return m.x + m.y + m.z + m.w;
        }

        return this.dot(new DaveShade.Vector4(x, y, z, w));
    }

    eql(x, y, z, w) { return this.equals(x, y, z, w); }

    //Useful data
    get lengthSquared() { return (this.x * this.x) + (this.y * this.y) + (this.z * this.z) + (this.w * this.w); }
    get length() { return Math.sqrt(this.lengthSquared); }

    get normalized() { return this.div(this.length); }

    //Stranger transformation
    flip() { return new DaveShade.Vector4(-this.x, -this.y, -this.z, -this.w); }
}

//Some basic vectors and directions
DaveShade.Vector4.zero = () => { return new DaveShade.Vector4(0); }
DaveShade.Vector4.one = () => { return new DaveShade.Vector4(1); }

DaveShade.Vector4.right = () => { return new DaveShade.Vector4(1, 0, 0, 0); }
DaveShade.Vector4.left = () => { return new DaveShade.Vector4(-1, 0, 0, 0); }

DaveShade.Vector4.up = () => { return new DaveShade.Vector4(0, 1, 0, 0); }
DaveShade.Vector4.down = () => { return new DaveShade.Vector4(0, -1, 0, 0); }

DaveShade.Vector4.forward = () => { return new DaveShade.Vector4(0, 0, 1, 0); }
DaveShade.Vector4.backward = () => { return new DaveShade.Vector4(0, 0, -1, 0); }

DaveShade.Vector4.ana = () => { return new DaveShade.Vector4(0, 0, 0, 1); }
DaveShade.Vector4.kata = () => { return new DaveShade.Vector4(0, 0, 0, -1); }
//--\\  ../dist/extras/matrix3.js  //--\\
DaveShade.Matrix3 = class {
    //Private stored values
    #xx = 0; #xy = 0; #xz = 0;
    #yx = 0; #yy = 0; #yz = 0;
    #zx = 0; #zy = 0; #zz = 0;

    //For keeping the matrix clean.
    set xx(v) { this.#xx = DaveShade.cleanNumber(v); } get xx() { return this.#xx; }
    set xy(v) { this.#xy = DaveShade.cleanNumber(v); } get xy() { return this.#xy; }
    set xz(v) { this.#xz = DaveShade.cleanNumber(v); } get xz() { return this.#xz; }

    set yx(v) { this.#yx = DaveShade.cleanNumber(v); } get yx() { return this.#yx; }
    set yy(v) { this.#yy = DaveShade.cleanNumber(v); } get yy() { return this.#yy; }
    set yz(v) { this.#yz = DaveShade.cleanNumber(v); } get yz() { return this.#yz; }

    set zx(v) { this.#zx = DaveShade.cleanNumber(v); } get zx() { return this.#zx; }
    set zy(v) { this.#zy = DaveShade.cleanNumber(v); } get zy() { return this.#zy; }
    set zz(v) { this.#zz = DaveShade.cleanNumber(v); } get zz() { return this.#zz; }

    //Two basic construction methods
    constructor(xx, xy, xz, yx, yy, yz, zx, zy, zz) {
        this.xx = xx; this.xy = xy; this.xz = xz;
        this.yx = yx; this.yy = yy; this.yz = yz;
        this.zx = zx; this.zy = zy; this.zz = zz;
    }

    duplicate() {
        return new DaveShade.Matrix3(
            this.xx, this.xy, this.xz,
            this.yx, this.yy, this.yz,
            this.zx, this.zy, this.zz
        );
    }

    //Simple math
    multiply(multiplicator) {
        const resultor = this.duplicate();
        if (multiplicator instanceof DaveShade.Matrix3) {
            resultor.xx = this.xx * multiplicator.xx + this.xy * multiplicator.yx + this.xz * multiplicator.zx;
            resultor.xy = this.xx * multiplicator.xy + this.xy * multiplicator.yy + this.xz * multiplicator.zy;
            resultor.xz = this.xx * multiplicator.xz + this.xy * multiplicator.yz + this.xz * multiplicator.zz;

            resultor.yx = this.yx * multiplicator.xx + this.yy * multiplicator.yx + this.yz * multiplicator.zx;
            resultor.yy = this.yx * multiplicator.xy + this.yy * multiplicator.yy + this.yz * multiplicator.zy;
            resultor.yz = this.yx * multiplicator.xz + this.yy * multiplicator.yz + this.yz * multiplicator.zz;

            resultor.zx = this.zx * multiplicator.xx + this.zy * multiplicator.yx + this.zz * multiplicator.zx;
            resultor.zy = this.zx * multiplicator.xy + this.zy * multiplicator.yy + this.zz * multiplicator.zy;
            resultor.zz = this.zx * multiplicator.xz + this.zy * multiplicator.yz + this.zz * multiplicator.zz;
        }

        return resultor;
    }

    multiplyVector(x, y, z) {
        //If we are a vector, correct our course.
        if (DaveShade.existsAndIs(x, DaveShade.Vector3))
            return new DaveShade.Vector3(...this.multiplyVector(x.x, x.y, x.z));
        else if (DaveShade.existsAndIs(x, DaveShade.Vector2))
            return new DaveShade.Vector2(...this.multiplyVector(x.x, x.y, 1));

        if (typeof z != "number") z = 1;

        return [
            x * this.xx + y * this.xy + z * this.xz,
            x * this.yx + y * this.yy + z * this.yz,
            x * this.zx + y * this.zy + z * this.zz,
        ];
    }

    //Simple transformations
    translate(x, y) {
        return this.multiply(new DaveShade.Matrix3(
            1, 0, x,
            0, 1, y,
            0, 0, 1
        ));
    }

    rotate(angle) {
        return this.multiply(new DaveShade.Matrix3(
            Math.cos(angle), Math.sin(angle), 0,
            -Math.sin(angle), Math.cos(angle), 0,
            0, 0, 1
        ));
    }

    scale(x, y) {
        return this.multiply(new DaveShade.Matrix3(
            x, 0, 0,
            0, y, 0,
            0, 0, 1
        ));
    }

    //Advanced transformations
    get determinant() {
        //We are doing the diagonal method,
        //though I do have the more traditional method commented out below
        return (
            (this.xx * this.yy * this.zz) - (this.xz * this.yy * this.zx) + 
            (this.xy * this.yz * this.zx) - (this.xx * this.yz * this.zy) +
            (this.xz * this.yx * this.zy) - (this.xy * this.yx * this.zz)
        );
        /*
        const x = this.xx * (this.yy * this.zz - this.yz * this.zy);
        const y = this.xy * (this.zz * this.yx - this.yz * this.zx);
        const z = this.xz * (this.yx * this.zy - this.zx * this.yy);

        return x - y + z;
        */
    }

    inverse() {
        //First we will calculate the matrix of minors
        const mxx = (this.yy * this.zz - this.zy * this.yz);
        const myx = -(this.yz * this.zx - this.zz * this.yx);
        const mzx = (this.yx * this.zy - this.zx * this.yy);

        const mxy = -(this.zy * this.xz - this.xy * this.zz);
        const myy = (this.zz * this.xx - this.xz * this.zx);
        const mzy = -(this.zx * this.xy - this.xx * this.zy);

        const mxz = (this.xy * this.yz - this.yy * this.xz);
        const myz = -(this.xz * this.yx - this.yz * this.xx);
        const mzz = (this.xx * this.yy - this.yx * this.xy);
        
        //Get the inverse determinant and transpose.
        const inv = 1 / this.determinant;
        return new DaveShade.Matrix3(
            inv * mxx, inv * mxy, inv * mxz,
            inv * myx, inv * myy, inv * myz,
            inv * mzx, inv * mzy, inv * mzz
        );
    }

    skew(x, y) {
        return this.multiply(new DaveShade.Matrix3(
            1, x, 0,
            y, 1, 0,
            0, 0, 1
        ));
    }

    get _UNIFORM_VALUE_() {
        return [
            this.xx, this.xy, this.xz,
            this.yx, this.yy, this.yz,
            this.zx, this.zy, this.zz
        ];
    }

    get translation() {
        if (DaveShade.Vector2) return new DaveShade.Vector2(this.xz, this.yz);
        return [ this.xz, this.yz ];
    }

    get rotation() { return Math.atan2(this.xy, this.xx); }

    get scalar() {
        let xx = this.xx; let xy = this.xy;
        let yx = this.yx; let yy = this.yy;

        const calculated = [ Math.sqrt(xx * xx + xy * xy), Math.sqrt(yx * yx + yy * yy) ];

        //Return in the best form
        if (DaveShade.Vector2) return new DaveShade.Vector2(...calculated);
        return calculated;
    }
}

// Just a simple identity matrix
DaveShade.Matrix3.identity = () => {
    return new DaveShade.Matrix3(
        1, 0, 0,
        0, 1, 0,
        0, 0, 1
    );
}
//--\\  ../dist/extras/matrix4.js  //--\\
DaveShade.Matrix4 = class {
    //Private stored values
    #xx = 0; #xy = 0; #xz = 0; #xw = 0;
    #yx = 0; #yy = 0; #yz = 0; #yw = 0;
    #zx = 0; #zy = 0; #zz = 0; #zw = 0;
    #wx = 0; #wy = 0; #wz = 0; #ww = 0;

    //For keeping the matrix clean.
    set xx(v) { this.#xx = DaveShade.cleanNumber(v); } get xx() { return this.#xx; }
    set xy(v) { this.#xy = DaveShade.cleanNumber(v); } get xy() { return this.#xy; }
    set xz(v) { this.#xz = DaveShade.cleanNumber(v); } get xz() { return this.#xz; }
    set xw(v) { this.#xw = DaveShade.cleanNumber(v); } get xw() { return this.#xw; }

    set yx(v) { this.#yx = DaveShade.cleanNumber(v); } get yx() { return this.#yx; }
    set yy(v) { this.#yy = DaveShade.cleanNumber(v); } get yy() { return this.#yy; }
    set yz(v) { this.#yz = DaveShade.cleanNumber(v); } get yz() { return this.#yz; }
    set yw(v) { this.#yw = DaveShade.cleanNumber(v); } get yw() { return this.#yw; }

    set zx(v) { this.#zx = DaveShade.cleanNumber(v); } get zx() { return this.#zx; }
    set zy(v) { this.#zy = DaveShade.cleanNumber(v); } get zy() { return this.#zy; }
    set zz(v) { this.#zz = DaveShade.cleanNumber(v); } get zz() { return this.#zz; }
    set zw(v) { this.#zw = DaveShade.cleanNumber(v); } get zw() { return this.#zw; }

    set wx(v) { this.#wx = DaveShade.cleanNumber(v); } get wx() { return this.#wx; }
    set wy(v) { this.#wy = DaveShade.cleanNumber(v); } get wy() { return this.#wy; }
    set wz(v) { this.#wz = DaveShade.cleanNumber(v); } get wz() { return this.#wz; }
    set ww(v) { this.#ww = DaveShade.cleanNumber(v); } get ww() { return this.#ww; }

    //Two basic construction methods
    constructor(xx, xy, xz, xw, yx, yy, yz, yw, zx, zy, zz, zw, wx, wy, wz, ww) {
        this.xx = xx; this.xy = xy; this.xz = xz; this.xw = xw;
        this.yx = yx; this.yy = yy; this.yz = yz; this.yw = yw;
        this.zx = zx; this.zy = zy; this.zz = zz; this.zw = zw;
        this.wx = wx; this.wy = wy; this.wz = wz; this.ww = ww;
    }

    duplicate() {
        return new DaveShade.Matrix4(
            this.xx, this.xy, this.xz, this.xw,
            this.yx, this.yy, this.yz, this.yw,
            this.zx, this.zy, this.zz, this.zw,
            this.wx, this.wy, this.wz, this.ww
        );
    }

    //Simple math
    multiply(multiplicator) {
        //Otherwise, multiply normally
        const resultor = this.duplicate();

        if (multiplicator instanceof DaveShade.Matrix4) {
            resultor.xx = this.xx * multiplicator.xx + this.xy * multiplicator.yx + this.xz * multiplicator.zx + this.xw * multiplicator.wx;
            resultor.xy = this.xx * multiplicator.xy + this.xy * multiplicator.yy + this.xz * multiplicator.zy + this.xw * multiplicator.wy;
            resultor.xz = this.xx * multiplicator.xz + this.xy * multiplicator.yz + this.xz * multiplicator.zz + this.xw * multiplicator.wz;
            resultor.xw = this.xx * multiplicator.xw + this.xy * multiplicator.yw + this.xz * multiplicator.zw + this.xw * multiplicator.ww;

            resultor.yx = this.yx * multiplicator.xx + this.yy * multiplicator.yx + this.yz * multiplicator.zx + this.yw * multiplicator.wx;
            resultor.yy = this.yx * multiplicator.xy + this.yy * multiplicator.yy + this.yz * multiplicator.zy + this.yw * multiplicator.wy;
            resultor.yz = this.yx * multiplicator.xz + this.yy * multiplicator.yz + this.yz * multiplicator.zz + this.yw * multiplicator.wz;
            resultor.yw = this.yx * multiplicator.xw + this.yy * multiplicator.yw + this.yz * multiplicator.zw + this.yw * multiplicator.ww;

            resultor.zx = this.zx * multiplicator.xx + this.zy * multiplicator.yx + this.zz * multiplicator.zx + this.zw * multiplicator.wx;
            resultor.zy = this.zx * multiplicator.xy + this.zy * multiplicator.yy + this.zz * multiplicator.zy + this.zw * multiplicator.wy;
            resultor.zz = this.zx * multiplicator.xz + this.zy * multiplicator.yz + this.zz * multiplicator.zz + this.zw * multiplicator.wz;
            resultor.zw = this.zx * multiplicator.xw + this.zy * multiplicator.yw + this.zz * multiplicator.zw + this.zw * multiplicator.ww;

            resultor.wx = this.wx * multiplicator.xx + this.wy * multiplicator.yx + this.wz * multiplicator.zx + this.ww * multiplicator.wx;
            resultor.wy = this.wx * multiplicator.xy + this.wy * multiplicator.yy + this.wz * multiplicator.zy + this.ww * multiplicator.wy;
            resultor.wz = this.wx * multiplicator.xz + this.wy * multiplicator.yz + this.wz * multiplicator.zz + this.ww * multiplicator.wz;
            resultor.ww = this.wx * multiplicator.xw + this.wy * multiplicator.yw + this.wz * multiplicator.zw + this.ww * multiplicator.ww;
        }

        return resultor;
    }

    multiplyVector(x, y, z, w) {
        //If we are a vector, correct our course.
        if (DaveShade.existsAndIs(x, DaveShade.Vector4)) 
            return new DaveShade.Vector4(...this.multiplyVector(x.x, x.y, x.z, x.w));
        else if (DaveShade.existsAndIs(x, DaveShade.Vector3))
            return new DaveShade.Vector3(...this.multiplyVector(x.x, x.y, x.z, 1));

        else if (typeof w != "number") w = 1;

        return [
            x * this.xx + y * this.xy + z * this.xz + w * this.xw,
            x * this.yx + y * this.yy + z * this.yz + w * this.yw,
            x * this.zx + y * this.zy + z * this.zz + w * this.zw,
            x * this.wx + y * this.wy + z * this.wz + w * this.ww
        ];
    }

    //Simple transformations
    translate(x, y, z) {
        return this.multiply(new DaveShade.Matrix4(
            1, 0, 0, x,
            0, 1, 0, y,
            0, 0, 1, z,
            0, 0, 0, 1
        ));
    }

    scale(x, y, z) {
        return this.multiply(new DaveShade.Matrix4(
            x, 0, 0, 0,
            0, y, 0, 0,
            0, 0, z, 0,
            0, 0, 0, 1
        ));
    }

    //Rotations
    rotateX(angle) {
        return this.multiply(new DaveShade.Matrix4(
            1, 0, 0, 0,
            0, Math.cos(angle), Math.sin(angle), 0,
            0, -Math.sin(angle), Math.cos(angle), 0,
            0, 0, 0, 1
        ));
    }

    rotateY(angle) {
        return this.multiply(new DaveShade.Matrix4(
            Math.cos(angle), 0, Math.sin(angle), 0,
            0, 1, 0, 0,
            -Math.sin(angle), 0, Math.cos(angle), 0,
            0, 0, 0, 1
        ));
    }

    rotateZ(angle) {
        return this.multiply(new DaveShade.Matrix4(
            Math.cos(angle), Math.sin(angle), 0, 0,
            -Math.sin(angle), Math.cos(angle), 0, 0,
            0, 0, 1, 0,
            0, 0, 0, 1
        ));
    }

    rotateXYZ(x, y, z) { return this.rotateX(x).rotateY(y).rotateZ(z); }
    rotateZXY(x, y, z) { return this.rotateZ(z).rotateX(x).rotateY(y); }
    rotateYZX(x, y, z) { return this.rotateY(y).rotateZ(z).rotateX(x); }

    rotateXZY(x, y, z) { return this.rotateX(x).rotateZ(z).rotateY(y); }
    rotateYXZ(x, y, z) { return this.rotateY(y).rotateX(x).rotateZ(z); }
    rotateZYX(x, y, z) { return this.rotateZ(z).rotateY(y).rotateX(x); }

    rotateQuaternion(x, y, z, w) {
        let x2 = x * 2; let y2 = y * 2; let z2 = z * 2;
        var xx = x * x2; let xy = x * y2; let xz = x * x2;
        var yy = y * x2; let yz = y * y2; let zz = z * x2;
        var wx = w * x2; let wy = w * y2; let wz = w * x2;

        return this.multiply(new DaveShade.Matrix4(
            1 - (yy + zz), xy + wz, xz - wy, 0,
            xy - wz, 1 - (xx + zz), yz + wx, 0,
            xz + wy, yz - wx, 1 - (xx + yy), 0,
            0, 0, 0, 1
        ));
    }

    //Below is just a quick helper function for finding the 4x4 determinant
    _3x3_det(xx, xy, xz, yx, yy, yz, zx, zy, zz) {
        return (
            (xx * yy * zz) - (xz * yy * zx) + 
            (xy * yz * zx) - (xx * yz * zy) +
            (xz * yx * zy) - (xy * yx * zz)
        );
    }

    //More advanced transforms
    get determinant() {
        const x = this.xx * this._3x3_det(
            this.yy, this.yz, this.yw,
            this.zy, this.zz, this.zw,
            this.wy, this.wz, this.ww
        );

        const y = this.xy * this._3x3_det(
            this.yx, this.yz, this.yw,
            this.zx, this.zz, this.zw,
            this.wx, this.wz, this.ww
        );

        const z = this.xz * this._3x3_det(
            this.yx, this.yy, this.yw,
            this.zx, this.zy, this.zw,
            this.wx, this.wy, this.ww
        );

        const w = this.xw * this._3x3_det(
            this.yx, this.yy, this.yz,
            this.zx, this.zy, this.zz,
            this.wx, this.wy, this.wz
        );

        return x - y + z - w;
    }

    //Clean up when at home
    //First I need to find the most commonly multiplied numbers
    inverse() {
        //Find adjugate matrix
        const xx = this._3x3_det(
            this.yy, this.yz, this.yw,
            this.zy, this.zz, this.zw,
            this.wy, this.wz, this.ww
        );

        const yx = this._3x3_det(
            this.yx, this.yz, this.yw,
            this.zx, this.zz, this.zw,
            this.wx, this.wz, this.ww
        );

        const zx = this._3x3_det(
            this.yx, this.yy, this.yw,
            this.zx, this.zy, this.zw,
            this.wx, this.wy, this.ww
        );

        const wx = this._3x3_det(
            this.yx, this.yy, this.yz,
            this.zx, this.zy, this.zz,
            this.wx, this.wy, this.wz
        );

        const xy = this._3x3_det(
            this.xy, this.xz, this.xw,
            this.zy, this.zz, this.zw,
            this.wy, this.wz, this.ww
        );

        const yy = this._3x3_det(
            this.xx, this.xz, this.xw,
            this.zx, this.zz, this.zw,
            this.wx, this.wz, this.ww
        );

        const zy = this._3x3_det(
            this.xx, this.xy, this.xw,
            this.zx, this.zy, this.zw,
            this.wx, this.wy, this.ww
        );

        const wy = this._3x3_det(
            this.xx, this.xy, this.xz,
            this.zx, this.zy, this.zz,
            this.wx, this.wy, this.wz
        );

        const xz = this._3x3_det(
            this.xy, this.xz, this.xw,
            this.yy, this.yz, this.yw,
            this.wy, this.wz, this.ww
        );

        const yz = this._3x3_det(
            this.xx, this.xz, this.xw,
            this.yx, this.yz, this.yw,
            this.wx, this.wz, this.ww
        );

        const zz = this._3x3_det(
            this.xx, this.xy, this.xw,
            this.yx, this.yy, this.yw,
            this.wx, this.wy, this.ww
        );

        const wz = this._3x3_det(
            this.xx, this.xy, this.xz,
            this.yx, this.yy, this.yz,
            this.wx, this.wy, this.wz
        );

        const xw = this._3x3_det(
            this.xy, this.xz, this.xw,
            this.yy, this.yz, this.yw,
            this.zy, this.zz, this.zw
        );

        const yw = this._3x3_det(
            this.xx, this.xz, this.xw,
            this.yx, this.yz, this.yw,
            this.zx, this.zz, this.zw
        );

        const zw = this._3x3_det(
            this.xx, this.xy, this.xw,
            this.yx, this.yy, this.yw,
            this.zx, this.zy, this.zw
        );

        const ww = this._3x3_det(
            this.xx, this.xy, this.xz,
            this.yx, this.yy, this.yz,
            this.zx, this.zy, this.zz
        );

        //Get the inverse of the determinant
        const inv = 1 / (this.xx * xx - this.xy * yx + this.xz * zx - this.xw * wx);

        return new DaveShade.Matrix4(
            xx * inv, -xy * inv, xz * inv, -xw * inv,
            -yx * inv, yy * inv, -yz * inv, yw * inv,
            zx * inv, -zy * inv, zz * inv, -zw * inv,
            -wx * inv, wy * inv, -wz * inv, ww * inv
        );
    }

    skew(x, y, z) {
        return this.multiply(new DaveShade.Matrix4(
            1, x, x, 0,
            y, 1, y, 0,
            z, z, 1, 0,
            0, 0, 0, 1,
        ));
    }

    get _UNIFORM_VALUE_() {
        return [
            this.xx, this.xy, this.xz, this.xw,
            this.yx, this.yy, this.yz, this.yw,
            this.zx, this.zy, this.zz, this.zw,
            this.wx, this.wy, this.wz, this.ww
        ];
    }

    get translation() {
        if (DaveShade.Vector3) return new DaveShade.Vector3(this.xw, this.yw, this.zw);
        return [ this.xw, this.yw, this.zw ];
    }

    get scalar() {
        const xx = this.xx; const xy = this.xy; const xz = this.xz;
        const yx = this.yx; const yy = this.yy; const yz = this.yz;
        const zx = this.zx; const zy = this.zy; const zz = this.zz;

        const calculated = [
            Math.sqrt(xx * xx + xy * xy + xz * xz),
            Math.sqrt(yx * yx + yy * yy + yz * yz),
            Math.sqrt(zx * zx + zy * zy + zz * zz),
        ];

        //Return in the best form
        if (DaveShade.Vector3) return new DaveShade.Vector3(...calculated);
        return calculated;
    }

    //Extract the rotation matrix
    get rotationMatrix() {
        const s = this.scalar;
        
        const rotationMat = [
            this.xx / s, this.xy / s, this.xz / s,
            this.yx / s, this.yy / s, this.yz / s,
            this.zx / s, this.zy / s, this.zz / s
        ];

        if (DaveShade.Matrix3) return new DaveShade.Matrix3(...rotationMat);
        return rotationMat;
    }
}

// Just a simple identity matrix
DaveShade.Matrix4.identity = () => {
    return new DaveShade.Matrix4(
        1, 0, 0, 0,
        0, 1, 0, 0,
        0, 0, 1, 0,
        0, 0, 0, 1
    );
}

//Camera stuff
DaveShade.Matrix4.projection = (FOV, aspect, near) => {
    const vertical = Math.tan(FOV * Math.PI / 360);

    //Get near and invert
    if (typeof near != "number" || isNaN(near)) near = 1;
    else if (near <= 0) near = 0.1; //Make sure it isn't <0
    near = 1/near;
    
    return new DaveShade.Matrix4(
        near / (vertical * aspect * 2), 0, 0, 0,
        0, near / (vertical * 2), 0, 0,
        0, 0, 1, -1,
        0, 0, near, 0
    );
}

DaveShade.Matrix4.orthographic = (zoom, aspect) => {
    return new DaveShade.Matrix4(
        zoom / aspect, 0, 0, 0,
        0, zoom, 0, 0,
        0, 0, 1, -1,
        0, 0, 0, 1
    );
}
//Export DaveShade.
export default DaveShade;