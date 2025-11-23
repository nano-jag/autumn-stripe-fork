export const test = async () => {
	const res = await fetch("https://api.atmn.dev");

	console.log(await res.text());
};

await test();
