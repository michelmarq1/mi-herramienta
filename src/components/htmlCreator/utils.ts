import type {
	Alignment,
	ElementType,
	HtmlBlock,
	LayoutPreset,
	PageSettings
} from './types';
import { DEFAULT_SETTINGS } from './constants';

const createId = () => {
	if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
		return crypto.randomUUID();
	}
	return Math.random().toString(36).slice(2, 10);
};

export const createBlock = (type: ElementType): HtmlBlock => {
	switch (type) {
		case 'flex':
			return {
				id: createId(),
				type,
				children: [],
				gap: 16,
				flexDirection: 'row',
				flexWrap: 'wrap',
				justifyContent: 'flex-start',
				alignItems: 'stretch'
			};
		case 'grid':
			return {
				id: createId(),
				type,
				children: [],
				gap: 16,
				gridColumns: 3,
				gridMinWidth: 220
			};
		case 'heading':
			return {
				id: createId(),
				type,
				text: 'Tu titular aquí',
				level: 2,
				align: 'left',
				color: '#0f172a'
			};
		case 'paragraph':
			return {
				id: createId(),
				type,
				text: 'Cuenta tu historia con un párrafo. Haz doble clic para personalizarlo.',
				align: 'left',
				color: '#1f2937'
			};
		case 'image':
			return {
				id: createId(),
				type,
				url: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1200&q=80',
				alt: 'Fotografía de ejemplo',
				align: 'center',
				borderRadius: 16,
				width: 860
			};
		case 'button':
			return {
				id: createId(),
				type,
				text: 'Acción principal',
				href: '#',
				align: 'left',
				backgroundColor: '#059669',
				color: '#ffffff',
				borderRadius: 999,
				targetBlank: true
			};
		case 'list':
			return {
				id: createId(),
				type,
				items: [
					'Primer beneficio clave',
					'Segundo punto destacado',
					'Otro punto de apoyo'
				],
				align: 'left',
				color: '#1f2937'
			};
		case 'divider':
			return {
				id: createId(),
				type,
				color: '#cbd5f5',
				thickness: 2
			};
		default:
			return {
				id: createId(),
				type: 'paragraph',
				text: 'Bloque nuevo'
			};
	}
};

export const alignToFlex: Record<Alignment, string> = {
	left: 'flex-start',
	center: 'center',
	right: 'flex-end'
};

const escapeHtml = (value: string) =>
	value
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&#39;');

const escapeAttribute = (value: string) =>
	escapeHtml(value).replace(/`/g, '&#96;');

const renderBlockHtml = (block: HtmlBlock): string => {
	switch (block.type) {
		case 'flex': {
			const styles = [
				'display:flex',
				`gap:${block.gap ?? 16}px`,
				`flex-direction:${block.flexDirection ?? 'row'}`,
				`flex-wrap:${block.flexWrap ?? 'wrap'}`,
				`justify-content:${block.justifyContent ?? 'flex-start'}`,
				`align-items:${block.alignItems ?? 'stretch'}`
			]
				.filter(Boolean)
				.join('; ');
			const childrenHtml = (block.children ?? [])
				.map((child) => renderBlockHtml(child))
				.filter(Boolean)
				.join('\n      ');
			return `<div style="${styles}">
	  ${childrenHtml}
	</div>`;
		}
		case 'grid': {
			const cols = Math.max(1, block.gridColumns ?? 3);
			const min = block.gridMinWidth ?? 220;
			const styles = [
				'display:grid',
				`gap:${block.gap ?? 16}px`,
				`grid-template-columns:repeat(${cols}, minmax(${min}px, 1fr))`,
				'align-items:stretch',
				'justify-items:stretch'
			]
				.filter(Boolean)
				.join('; ');
			const childrenHtml = (block.children ?? [])
				.map((child) => renderBlockHtml(child))
				.filter(Boolean)
				.join('\n      ');
			return `<div style="${styles}">
	  ${childrenHtml}
	</div>`;
		}
		case 'heading': {
			const level = block.level ?? 2;
			const style = [
				`text-align:${block.align ?? 'left'}`,
				block.color ? `color:${block.color}` : undefined
			]
				.filter(Boolean)
				.join('; ');
			return `<h${level}${style ? ` style="${style}"` : ''}>${escapeHtml(
				block.text ?? ''
			)}</h${level}>`;
		}
		case 'paragraph': {
			const style = [
				`text-align:${block.align ?? 'left'}`,
				block.color ? `color:${block.color}` : undefined
			]
				.filter(Boolean)
				.join('; ');
			return `<p${style ? ` style="${style}"` : ''}>${escapeHtml(
				block.text ?? ''
			)}</p>`;
		}
		case 'image': {
			const widthAttr = block.width ? ` width="${block.width}"` : '';
			const style = [
				block.borderRadius
					? `border-radius:${block.borderRadius}px`
					: undefined,
				block.align
					? `display:block;margin:${
							block.align === 'center'
								? '0 auto'
								: block.align === 'right'
								? '0 0 0 auto'
								: '0 auto 0 0'
					  }`
					: undefined
			]
				.filter(Boolean)
				.join('; ');
			return `<img src="${escapeAttribute(
				block.url ?? ''
			)}" alt="${escapeAttribute(block.alt ?? '')}"${widthAttr}${
				style ? ` style="${style}"` : ''
			} />`;
		}
		case 'button': {
			const style = [
				'display:inline-block',
				'font-weight:600',
				block.backgroundColor
					? `background-color:${block.backgroundColor}`
					: undefined,
				block.color ? `color:${block.color}` : undefined,
				block.borderRadius
					? `border-radius:${block.borderRadius}px`
					: undefined,
				'padding:14px 28px',
				'text-decoration:none',
				'letter-spacing:0.02em'
			]
				.filter(Boolean)
				.join('; ');
			const target = block.targetBlank ? ' target="_blank" rel="noopener"' : '';
			const wrapperStyle = block.align
				? ` style="text-align:${block.align}"`
				: '';
			return `<div${wrapperStyle}><a href="${escapeAttribute(
				block.href ?? '#'
			)}"${target}${style ? ` style="${style}"` : ''}>${escapeHtml(
				block.text ?? 'Haz clic aquí'
			)}</a></div>`;
		}
		case 'list': {
			const style = [
				block.align ? `text-align:${block.align}` : undefined,
				block.color ? `color:${block.color}` : undefined,
				block.align === 'left' ? 'padding-left:1.25rem' : undefined,
				block.align !== 'left' ? 'list-style-position:inside' : undefined
			]
				.filter(Boolean)
				.join('; ');
			const items = (block.items ?? [])
				.filter((item) => item.trim().length > 0)
				.map((item) => `    <li>${escapeHtml(item)}</li>`)
				.join('\n');
			return `<ul${style ? ` style="${style}"` : ''}>
${items}
	</ul>`;
		}
		case 'divider': {
			const style = [
				block.color
					? `border-bottom: ${block.thickness ?? 1}px solid ${block.color}`
					: undefined,
				'margin: 36px 0'
			]
				.filter(Boolean)
				.join('; ');
			return `<hr style="${
				style ||
				'border: none; border-bottom: 1px solid #e5e7eb; margin: 36px 0;'
			}" />`;
		}
		default:
			return '';
	}
};

export const buildHtml = (blocks: HtmlBlock[], settings: PageSettings) => {
	const body = blocks
		.map((block) => renderBlockHtml(block))
		.filter(Boolean)
		.join('\n  ');

	const layoutStyles: string[] = (() => {
		if (settings.layoutMode === 'flex') {
			return [
				'display:flex',
				`flex-direction:${settings.flexDirection}`,
				`flex-wrap:${settings.flexWrap}`,
				`justify-content:${settings.justifyContent}`,
				`align-items:${settings.alignItems}`,
				`gap:${settings.gap}px`
			];
		}
		if (settings.layoutMode === 'grid') {
			const columnCount = Math.max(1, settings.gridColumns);
			return [
				'display:grid',
				`gap:${settings.gap}px`,
				`grid-template-columns:repeat(${columnCount}, minmax(${settings.gridMinWidth}px, 1fr))`,
				'align-items:stretch',
				'justify-items:stretch'
			];
		}
		return [
			'display:flex',
			'flex-direction:column',
			'align-items:stretch',
			`gap:${settings.gap}px`
		];
	})();

	const mainStyle = [
		`max-width:${settings.maxWidth}px`,
		`margin:0 auto`,
		`padding:${settings.padding}px`,
		`background-color:${settings.backgroundColor}`,
		`color:${settings.textColor}`,
		...layoutStyles
	].join('; ');

	const headerLinks = settings.headerLinks
		.filter((link) => link.trim().length > 0)
		.map(
			(link) =>
				`<a href="#" style="color:inherit; text-decoration:none; font-weight:600;">${escapeHtml(
					link
				)}</a>`
		)
		.join('\n\t\t\t\t');

	const headerHtml = settings.showHeader
		? `<header style="background-color:${
				settings.headerBackgroundColor
		  }; color:${settings.headerTextColor};">
	<div style="max-width:${settings.maxWidth}px; margin:0 auto; padding:${
				settings.headerPadding
		  }px ${
				settings.padding
		  }px; display:flex; align-items:center; justify-content:space-between; gap:24px; flex-wrap:wrap;">
		<span style="font-weight:700; font-size:1.1rem;">${escapeHtml(
			settings.headerTitle
		)}</span>
		${
			headerLinks
				? `<nav style="display:flex; gap:18px; flex-wrap:wrap;">\n\t\t\t\t${headerLinks}\n\t\t\t</nav>`
				: ''
		}
	</div>
</header>`
		: '';

	const footerLinks = settings.footerLinks
		.filter((link) => link.trim().length > 0)
		.map(
			(link) =>
				`<a href="#" style="color:inherit; text-decoration:none;">${escapeHtml(
					link
				)}</a>`
		)
		.join('\n\t\t\t\t');

	const footerHtml = settings.showFooter
		? `<footer style="background-color:${
				settings.footerBackgroundColor
		  }; color:${settings.footerTextColor};">
	<div style="max-width:${settings.maxWidth}px; margin:0 auto; padding:${
				settings.footerPadding
		  }px ${
				settings.padding
		  }px; display:flex; flex-direction:column; gap:12px; align-items:flex-start;">
		<p style="margin:0;">${escapeHtml(settings.footerText)}</p>
		${
			footerLinks
				? `<nav style="display:flex; gap:16px; flex-wrap:wrap; font-size:0.95rem;">\n\t\t\t\t${footerLinks}\n\t\t\t</nav>`
				: ''
		}
	</div>
</footer>`
		: '';

	return `<!DOCTYPE html>
<html lang="es">
<head>
	<meta charset="utf-8" />
	<meta name="viewport" content="width=device-width, initial-scale=1" />
	<title>Tu nueva página</title>
</head>
<body style="margin:0; background-color:${settings.backgroundColor}; color:${
		settings.textColor
	}; font-family:${settings.fontFamily};">
	${headerHtml}
	<main style="${mainStyle}">
	${body || '<!-- Agrega bloques de contenido para generar el marcado -->'}
	</main>
	${footerHtml}
</body>
</html>`;
};

export const parseOptionalNumber = (value: string) =>
	value.trim() === '' ? undefined : Number(value);

// ----- Nested block helpers -----

export const findPathById = (
	blocks: HtmlBlock[],
	id: string,
	path: number[] = []
): number[] | null => {
	for (let i = 0; i < blocks.length; i++) {
		const blk = blocks[i];
		const currentPath = [...path, i];
		if (blk.id === id) return currentPath;
		if (blk.children && blk.children.length) {
			const childPath = findPathById(blk.children, id, currentPath);
			if (childPath) return childPath;
		}
	}
	return null;
};

// (intentionally no getByPath helper; use getParentArrayByPath + findPathById instead)

const getParentArrayByPath = (
	blocks: HtmlBlock[],
	path: number[]
): { arr: HtmlBlock[]; index: number } => {
	if (path.length === 0) throw new Error('Invalid path');
	if (path.length === 1) return { arr: blocks, index: path[0] };
	const parentPath = path.slice(0, -1);
	const parent = parentPath.reduce<HtmlBlock | null>((acc, idx, i) => {
		if (i === 0) return blocks[idx] ?? null;
		if (!acc || !acc.children) return null;
		return acc.children[idx] ?? null;
	}, null);
	const index = path[path.length - 1];
	const arr = parent?.children ?? blocks; // fallback
	return { arr, index };
};

export const updateBlockById = (
	blocks: HtmlBlock[],
	id: string,
	updater: (b: HtmlBlock) => HtmlBlock
): HtmlBlock[] => {
	const dfs = (arr: HtmlBlock[]): HtmlBlock[] =>
		arr.map((b) => {
			if (b.id === id) {
				return updater(b);
			}
			if (b.children) {
				return { ...b, children: dfs(b.children) };
			}
			return b;
		});
	return dfs(blocks);
};

export const addChildToBlock = (
	blocks: HtmlBlock[],
	parentId: string,
	child: HtmlBlock
): HtmlBlock[] =>
	updateBlockById(blocks, parentId, (b) => ({
		...b,
		children: [...(b.children ?? []), child]
	}));

export const removeBlockById = (
	blocks: HtmlBlock[],
	id: string
): HtmlBlock[] => {
	const dfs = (arr: HtmlBlock[]): HtmlBlock[] =>
		arr
			.filter((b) => b.id !== id)
			.map((b) => (b.children ? { ...b, children: dfs(b.children) } : b));
	return dfs(blocks);
};

export const moveBlockById = (
	blocks: HtmlBlock[],
	id: string,
	direction: 'up' | 'down'
): HtmlBlock[] => {
	const path = findPathById(blocks, id);
	if (!path) return blocks;
	const { arr: parentArray, index } = getParentArrayByPath(blocks, path);
	const newIndex = direction === 'up' ? index - 1 : index + 1;
	if (newIndex < 0 || newIndex >= parentArray.length) return blocks;

	const moveInArray = (source: HtmlBlock[], from: number, to: number) => {
		const copy = [...source];
		const [item] = copy.splice(from, 1);
		copy.splice(to, 0, item);
		return copy;
	};

	const movedSiblings = moveInArray(parentArray, index, newIndex);
	const parentPath = path.slice(0, -1);

	// If moving a root-level block
	if (parentPath.length === 0) {
		return movedSiblings;
	}

	// Replace parent's children immutably along the parent path
	const setChildrenAtPath = (
		arrRef: HtmlBlock[],
		p: number[],
		newChildren: HtmlBlock[]
	): HtmlBlock[] => {
		const idx = p[0];
		if (p.length === 1) {
			return arrRef.map((b, i) =>
				i === idx ? { ...b, children: newChildren } : b
			);
		}
		return arrRef.map((b, i) =>
			i === idx
				? {
						...b,
						children: setChildrenAtPath(
							b.children ?? [],
							p.slice(1),
							newChildren
						)
				  }
				: b
		);
	};

	return setChildrenAtPath(blocks, parentPath, movedSiblings);
};

export const canMoveInfo = (
	blocks: HtmlBlock[],
	id: string
): { canUp: boolean; canDown: boolean } => {
	const path = findPathById(blocks, id);
	if (!path) return { canUp: false, canDown: false };
	const { arr, index } = getParentArrayByPath(blocks, path);
	return { canUp: index > 0, canDown: index < arr.length - 1 };
};

export const resolvePreviewLayoutStyle = (
	settings: PageSettings
): React.CSSProperties => {
	const base: React.CSSProperties = {
		maxWidth: settings.maxWidth,
		color: settings.textColor,
		fontFamily: settings.fontFamily,
		padding: settings.padding,
		backgroundColor: settings.backgroundColor
	};

	if (settings.layoutMode === 'flex') {
		return {
			...base,
			display: 'flex',
			gap: settings.gap,
			flexDirection: settings.flexDirection,
			flexWrap: settings.flexWrap,
			justifyContent: settings.justifyContent,
			alignItems: settings.alignItems
		};
	}

	if (settings.layoutMode === 'grid') {
		return {
			...base,
			display: 'grid',
			gap: settings.gap,
			gridTemplateColumns: `repeat(${Math.max(
				1,
				settings.gridColumns
			)}, minmax(${settings.gridMinWidth}px, 1fr))`,
			alignItems: 'stretch',
			justifyItems: 'stretch'
		};
	}

	return {
		...base,
		display: 'flex',
		gap: settings.gap,
		flexDirection: 'column',
		alignItems: 'stretch'
	};
};

export const applyLayoutPreset = (
	preset: LayoutPreset,
	previous: PageSettings = DEFAULT_SETTINGS
): PageSettings => {
	switch (preset) {
		case 'single-column':
			return {
				...previous,
				layoutPreset: preset,
				layoutMode: 'stack',
				flexDirection: 'column',
				flexWrap: 'nowrap',
				justifyContent: 'flex-start',
				alignItems: 'stretch',
				gridColumns: 1,
				gridMinWidth: 320,
				maxWidth: 960,
				gap: 28,
				padding: 48
			};
		case 'two-column':
			return {
				...previous,
				layoutPreset: preset,
				layoutMode: 'flex',
				flexDirection: 'row',
				flexWrap: 'wrap',
				justifyContent: 'space-between',
				alignItems: 'stretch',
				gridColumns: 2,
				gridMinWidth: 320,
				maxWidth: 1040,
				gap: 32,
				padding: 48
			};
		case 'three-column':
			return {
				...previous,
				layoutPreset: preset,
				layoutMode: 'grid',
				flexDirection: 'row',
				flexWrap: 'wrap',
				justifyContent: 'flex-start',
				alignItems: 'stretch',
				gridColumns: 3,
				gridMinWidth: 260,
				maxWidth: 1120,
				gap: 32,
				padding: 52
			};
		case 'gallery':
		default:
			return {
				...previous,
				layoutPreset: 'gallery',
				layoutMode: 'grid',
				flexDirection: 'row',
				flexWrap: 'wrap',
				justifyContent: 'center',
				alignItems: 'stretch',
				gridColumns: 4,
				gridMinWidth: 220,
				maxWidth: 1280,
				gap: 24,
				padding: 56
			};
	}
};
