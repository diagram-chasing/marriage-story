// Widths in em. All visible words are Svelte text or SVG elements.
export function measureText(face = '500', spacing = 0) {
	if (typeof document === 'undefined') return (word: string) => word.length * 0.55;

	let context: CanvasRenderingContext2D | undefined;
	// Only replacing the cache should redraw a chart. Adding a word is silent.
	let widths = $state.raw<Record<string, number>>(Object.create(null));

	function createContext() {
		const ctx = document.createElement('canvas').getContext('2d')!;
		const family = getComputedStyle(document.documentElement).getPropertyValue('--serif');
		const font = face + ' 100px ' + family;
		ctx.font = font;
		ctx.letterSpacing = spacing * 100 + 'px';

		// Render immediately. If we measured fallback text, invalidate only layouts
		// that used this face. A failed request leaves the fallback widths intact.
		if (!document.fonts.check(font)) {
			document.fonts
				.load(font)
				.then(() => {
					ctx.font = font;
					widths = Object.create(null);
				})
				.catch(() => {});
		}
		return ctx;
	}

	return (word: string) => {
		context ??= createContext();
		return (widths[word] ??= context.measureText(word).width / 100);
	};
}
export const measure = measureText();
export const bold = measureText('600');
export type Size = { width: number; height: number };
