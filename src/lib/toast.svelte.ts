/** The one short message on screen. Only ever set in the browser. */
export const toast = $state({ text: '', count: 0 });

export function say(text: string) {
	toast.text = text;
	toast.count++;
}
