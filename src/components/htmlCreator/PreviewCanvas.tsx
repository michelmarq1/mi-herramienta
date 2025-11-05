import type { HtmlBlock, PageSettings } from './types';
import type { MouseEvent, KeyboardEvent } from 'react';
import { alignToFlex } from './utils';

interface PreviewCanvasProps {
	blocks: HtmlBlock[];
	selectedId: string | null;
	onSelectBlock: (blockId: string | null) => void;
	pageSettings: PageSettings;
	previewLayoutStyle: React.CSSProperties;
	flexDirectionData?: string;
	onMoveBlockById?: (blockId: string, direction: 'up' | 'down') => void;
}

const PreviewCanvas = ({
	blocks,
	pageSettings,
	selectedId,
	onSelectBlock,
	previewLayoutStyle,
	flexDirectionData,
	onMoveBlockById
}: PreviewCanvasProps) => {
	const renderShellLinks = (links: string[]) =>
		links
			.filter((item) => item.trim().length > 0)
			.map((item, index) => (
				<span key={`${item}-${index}`} className="html-creator__shell-link">
					{item}
				</span>
			));

	const renderBlock = (block: HtmlBlock) => {
		const isSelected = selectedId === block.id;
		const wrapperProps = {
			className: `html-creator__block${isSelected ? ' is-selected' : ''}`,
			tabIndex: 0,
			role: 'button' as const,
			onClick: (event: MouseEvent) => {
				event.stopPropagation();
				onSelectBlock(block.id);
			},
			onKeyDown: (event: KeyboardEvent) => {
				if (event.key === 'Enter' || event.key === ' ') {
					event.preventDefault();
					onSelectBlock(block.id);
				}
			}
		};

		const Controls = (
			<div
				className="html-creator__block-controls"
				onClick={(e) => e.stopPropagation()}
			>
				<button
					type="button"
					aria-label="Mover arriba"
					onClick={() => onMoveBlockById?.(block.id, 'up')}
				>
					↑
				</button>
				<button
					type="button"
					aria-label="Mover abajo"
					onClick={() => onMoveBlockById?.(block.id, 'down')}
				>
					↓
				</button>
			</div>
		);

		if (block.type === 'flex') {
			return (
				<div key={block.id} {...wrapperProps}>
					{Controls}
					<div
						style={{
							display: 'flex',
							gap: block.gap ?? 16,
							flexDirection: block.flexDirection ?? 'row',
							flexWrap: block.flexWrap ?? 'wrap',
							justifyContent: block.justifyContent ?? 'flex-start',
							alignItems: block.alignItems ?? 'stretch'
						}}
						onClick={(e: MouseEvent) => {
							e.stopPropagation();
							onSelectBlock(block.id);
						}}
					>
						{(block.children ?? []).map((child) => renderBlock(child))}
					</div>
				</div>
			);
		}

		if (block.type === 'grid') {
			return (
				<div key={block.id} {...wrapperProps}>
					{Controls}
					<div
						style={{
							display: 'grid',
							gap: block.gap ?? 16,
							gridTemplateColumns: `repeat(${Math.max(
								1,
								block.gridColumns ?? 3
							)}, minmax(${block.gridMinWidth ?? 220}px, 1fr))`,
							alignItems: 'stretch',
							justifyItems: 'stretch'
						}}
						onClick={(e: MouseEvent) => {
							e.stopPropagation();
							onSelectBlock(block.id);
						}}
					>
						{(block.children ?? []).map((child) => renderBlock(child))}
					</div>
				</div>
			);
		}

		if (block.type === 'heading') {
			const headingStyle = {
				textAlign: block.align ?? 'left',
				color: block.color ?? pageSettings.textColor,
				margin: 0 as const
			};
			const level = block.level ?? 2;
			return (
				<div key={block.id} {...wrapperProps}>
					{Controls}
					{level === 1 ? (
						<h1 style={headingStyle}>{block.text}</h1>
					) : level === 2 ? (
						<h2 style={headingStyle}>{block.text}</h2>
					) : level === 3 ? (
						<h3 style={headingStyle}>{block.text}</h3>
					) : level === 4 ? (
						<h4 style={headingStyle}>{block.text}</h4>
					) : level === 5 ? (
						<h5 style={headingStyle}>{block.text}</h5>
					) : (
						<h6 style={headingStyle}>{block.text}</h6>
					)}
				</div>
			);
		}

		if (block.type === 'paragraph') {
			return (
				<div key={block.id} {...wrapperProps}>
					{Controls}
					<p
						style={{
							textAlign: block.align ?? 'left',
							color: block.color ?? pageSettings.textColor,
							margin: 0,
							maxWidth: '75ch'
						}}
					>
						{block.text}
					</p>
				</div>
			);
		}

		if (block.type === 'image') {
			return (
				<div key={block.id} {...wrapperProps}>
					{Controls}
					<div
						style={{
							display: 'flex',
							justifyContent: alignToFlex[block.align ?? 'center']
						}}
					>
						<img
							src={block.url}
							alt={block.alt}
							style={{
								width: block.width ? `${block.width}px` : '100%',
								borderRadius: `${block.borderRadius ?? 0}px`,
								maxWidth: '100%'
							}}
						/>
					</div>
				</div>
			);
		}

		if (block.type === 'button') {
			return (
				<div key={block.id} {...wrapperProps}>
					{Controls}
					<div style={{ textAlign: block.align ?? 'left' }}>
						<a
							href={block.href}
							onClick={(event) => {
								event.preventDefault();
								event.stopPropagation();
								onSelectBlock(block.id);
							}}
							style={{
								display: 'inline-block',
								backgroundColor: block.backgroundColor,
								color: block.color,
								borderRadius: `${block.borderRadius ?? 6}px`,
								padding: '14px 28px',
								textDecoration: 'none',
								fontWeight: 600,
								letterSpacing: '0.02em'
							}}
							target={block.targetBlank ? '_blank' : undefined}
							rel={block.targetBlank ? 'noopener' : undefined}
						>
							{block.text}
						</a>
					</div>
				</div>
			);
		}

		if (block.type === 'list') {
			return (
				<div key={block.id} {...wrapperProps}>
					{Controls}
					<ul
						style={{
							textAlign: block.align ?? 'left',
							color: block.color ?? pageSettings.textColor,
							margin: 0,
							paddingLeft: block.align === 'left' ? '1.5rem' : 0,
							listStylePosition: 'inside'
						}}
					>
						{(block.items ?? [])
							.filter((item) => item.trim().length > 0)
							.map((item, index) => (
								<li key={`${block.id}-${index}`}>{item}</li>
							))}
					</ul>
				</div>
			);
		}

		// divider
		return (
			<div key={block.id} {...wrapperProps}>
				{Controls}
				<hr
					style={{
						border: 'none',
						borderBottom: `${block.thickness ?? 1}px solid ${
							block.color ?? '#e5e7eb'
						}`,
						margin: '0'
					}}
				/>
			</div>
		);
	};

	return (
		<div className="html-creator__preview" onClick={() => onSelectBlock(null)}>
			<div
				className="html-creator__canvas"
				style={{ backgroundColor: pageSettings.backgroundColor }}
			>
				<div className="html-creator__canvas-inner">
					{pageSettings.showHeader && (
						<header
							className="html-creator__shell html-creator__shell--header"
							style={{
								backgroundColor: pageSettings.headerBackgroundColor,
								color: pageSettings.headerTextColor,
								padding: `${pageSettings.headerPadding}px 0`
							}}
							onClick={(event) => event.stopPropagation()}
						>
							<div
								className="html-creator__shell-content html-creator__shell-content--header"
								style={{
									maxWidth: pageSettings.maxWidth,
									padding: `0 ${pageSettings.padding}px`
								}}
								onClick={(event) => event.stopPropagation()}
							>
								<span className="html-creator__shell-brand">
									{pageSettings.headerTitle}
								</span>
								{pageSettings.headerLinks.length > 0 && (
									<nav className="html-creator__shell-links">
										{renderShellLinks(pageSettings.headerLinks)}
									</nav>
								)}
							</div>
						</header>
					)}

					<main
						className="html-creator__main"
						data-layout={pageSettings.layoutMode}
						data-flex-direction={flexDirectionData}
						style={previewLayoutStyle}
					>
						{blocks.length === 0 ? (
							<div className="html-creator__placeholder">
								<h2>Comienza con un diseño</h2>
								<p>
									Elige un bloque a la izquierda para empezar a crear tu página.
								</p>
							</div>
						) : (
							blocks.map((block) => renderBlock(block))
						)}
					</main>

					{pageSettings.showFooter && (
						<footer
							className="html-creator__shell html-creator__shell--footer"
							style={{
								backgroundColor: pageSettings.footerBackgroundColor,
								color: pageSettings.footerTextColor,
								padding: `${pageSettings.footerPadding}px 0`
							}}
							onClick={(event) => event.stopPropagation()}
						>
							<div
								className="html-creator__shell-content html-creator__shell-content--footer"
								style={{
									maxWidth: pageSettings.maxWidth,
									padding: `0 ${pageSettings.padding}px`
								}}
								onClick={(event) => event.stopPropagation()}
							>
								<p className="html-creator__shell-copy">
									{pageSettings.footerText}
								</p>
								{pageSettings.footerLinks.length > 0 && (
									<nav className="html-creator__shell-links html-creator__shell-links--footer">
										{renderShellLinks(pageSettings.footerLinks)}
									</nav>
								)}
							</div>
						</footer>
					)}
				</div>
			</div>
		</div>
	);
};

export default PreviewCanvas;
