CoffeeEngine.runtime.startVSyncLoop();
CoffeeEngine.renderer.resize(640, 480);
CoffeeEngine.runtime.addEventListener("draw", () => {
	const t = Date.now() / 1000;
	
	CoffeeEngine.renderer.draw("sprite", {
		matrix: CoffeeEngine.Matrix3.identity()
			.translate(0, Math.sin(t) * 0.5)
			.rotate(t / 3)
			.scale(0.5, 0.5)
	});
})