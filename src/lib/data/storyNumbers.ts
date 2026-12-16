import { counts } from './figures.json';

// The story is prerendered in Indian English and Hindi. Adapt English units
// to the reader's region after hydration without changing the currency.
export function storyNumbers(language: 'hi' | 'en', browserLocale?: string) {
	const us = language === 'en' && !!browserLocale && new Intl.Locale(browserLocale).region === 'US';
	const locale = language === 'hi' ? 'hi-IN' : us ? 'en-US' : 'en-IN';
	const compact = new Intl.NumberFormat(locale, {
		notation: 'compact',
		compactDisplay: 'long',
		maximumFractionDigits: 2
	});
	const count = (value: number) => compact.format(value).replace(/\s+/g, '\u00a0');
	const rupees = new Intl.NumberFormat(locale, {
		style: 'currency',
		currency: 'INR',
		maximumFractionDigits: 0
	});
	return {
		listed: count(counts.listed),
		actual: count(counts.actual),
		expected: count(counts.expected),
		difference: count(counts.difference),
		shifted: count(7_900_000),
		insurance: us ? rupees.format(600_000) : '₹' + count(600_000),
		support: rupees.format(3_000)
	};
}

export type StoryNumbers = ReturnType<typeof storyNumbers>;
