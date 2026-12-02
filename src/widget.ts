// builds the snippet members paste into their site. it's plain html with inline
// styles so it works anywhere (no script tags, nothing to load from us).

export type WidgetStyle = 'text' | 'pill' | 'mini';

export interface WidgetOptions {
	id: string;
	base: string; // e.g. https://yalewebring.vercel.app
	style: WidgetStyle;
	color: string; // any css color, or "inherit" to match the host site
}

export function widgetHtml({ id, base, style, color }: WidgetOptions) {
	const b = base.replace(/\/$/, '');
	const a = `color:${color};text-decoration:none`;
	const prev = `<a href="${b}/${id}/prev" title="previous site" style="${a}">&larr;</a>`;
	const next = `<a href="${b}/${id}/next" title="next site" style="${a}">&rarr;</a>`;

	if (style === 'mini') {
		return `<span class="yale-webring" style="display:inline-flex;gap:.6em;align-items:center">
  ${prev}
  <a href="${b}/" title="yale webring" style="${a}">yale</a>
  ${next}
</span>`;
	}

	if (style === 'pill') {
		const border = color === 'inherit' ? 'currentColor' : color;
		return `<span class="yale-webring" style="display:inline-flex;gap:.7em;align-items:center;padding:.3em .9em;border:1px solid ${border};border-radius:999px;font-size:14px">
  ${prev}
  <a href="${b}/" style="${a}">yale webring</a>
  ${next}
</span>`;
	}

	return `<span class="yale-webring">
  ${prev}
  <a href="${b}/" style="${a}">yale webring</a>
  ${next}
</span>`;
}
