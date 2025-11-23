export const test = async () => {
	const blue = await fetch("https://api.atmn.dev");
	console.log("Blue: ", await blue.text());

	const green = await fetch("https://api.atmn.dev", {
		headers: {
			"x-fc-green-deployment": "fda1a0f9c51a0aba4f31cf8464674185",
		},
	});
	console.log("Green: ", await green.text());
};

await test();
