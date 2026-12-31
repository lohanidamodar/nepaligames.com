/** The one short message on screen. Only ever set in the browser. */
export const toast = $state({ text: '', bad: false, count: 0 });

export function say(text: string, bad = false) {
	toast.text = text;
	toast.bad = bad;
	toast.count++;
}
