//Serialization registry, this tells the engine how to serialize types into json
const serializers = {};

export function registerSerializationFor(type, id, serializer, deserializer) {
    if (
        typeof serializer == "function" &&
        typeof type == "function" &&
        typeof id == "string"
    ) { 
        //Add the names to the registry.
        serializers[type] = { 
            class: type, id: id, 
            serialize: serializer, deserializer: deserializer
        }

        serializers[id] = serializers[type];
    }
}

//Now for the actual data transfer
export function serialize(obj) {
    const definition = serializers[obj.constructor];

    //Serialize if possible
    if (definition) return { __TYPE__: definition.id, __DATA__: definition.serialize(obj) }
    return null;
}

export function deserialize(obj) {
    //Make sure we are an object, if we aren't return ourselves
    if (!obj || typeof obj != "object") return obj;

    //Get the serializer definition for us
    const definition = serializers[obj.__TYPE__];

    //Serialize if possible
    if (definition) {
        //If we have a function run it
        if (definition.deserialize) return definition.deserialize(obj);
        //Otherwise try deserialization from the class
        else {
            if (Array.isArray(obj.__DATA__)) return new definition.class(...obj.__DATA__);
            else return new definition.class(obj.__DATA__);
        }
    }
    return obj;
}