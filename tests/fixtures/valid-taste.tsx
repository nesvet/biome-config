export function Greeting({
	names,
	record,
}: {
	names: string[];
	record: { name: string };
}) {
	const position = names.findIndex((name) => name === record["name"]);

	return <p title={"Hello " + record["name"]}>{position}</p>;
}

export function Empty() {
	return <div></div>;
}
