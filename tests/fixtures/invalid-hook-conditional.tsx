import { useState } from "react";

export function Toggle({ visible }: { visible: boolean }) {
	if (!visible) {
		return null;
	}

	const [open, setOpen] = useState(false);

	return (
		<button type="button" onClick={() => setOpen(!open)}>
			{open ? "Close" : "Open"}
		</button>
	);
}
