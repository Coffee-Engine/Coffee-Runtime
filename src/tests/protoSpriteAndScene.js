CoffeeEngine.runtime.startVSyncLoop();
CoffeeEngine.renderer.resize(640, 480);

window.sc = CoffeeEngine.runtime.spawnNode("scene");

const spr = CoffeeEngine.runtime.spawnNode("sprite2D");
const spr2 = CoffeeEngine.runtime.spawnNode("sprite2D");
spr.parent = sc;
spr2.parent = sc;

//Setup sprite 1
spr.script = "../tests/scripts/movey.mjs";

//Setup sprite 2
spr2.script = "../tests/scripts/spinny.mjs";
spr2.sprite = "src/tests/artimus.png";
spr2.scale.x = 0.01;
spr2.scale.y = 0.01;