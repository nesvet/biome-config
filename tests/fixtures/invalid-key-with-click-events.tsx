export function Clickable({ onSelect }: { onSelect: () => void }) {
	return <div onClick={onSelect} />;
}
