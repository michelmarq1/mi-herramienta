import type { SavedPage } from './types';

interface SaveHistoryPanelProps {
	pageName: string;
	setPageName: (name: string) => void;
	onSave: () => void;
	onStartRecording: () => void;
	onStopRecording: () => void;
	isRecording: boolean;
	onPlay: () => void;
	onClearHistory: () => void;
	historyCount: number;
	savedPages: SavedPage[];
	onLoadSaved: (id: string) => void;
	onDeleteSaved: (id: string) => void;
}

const SaveHistoryPanel = ({
	pageName,
	setPageName,
	onSave,
	onStartRecording,
	onStopRecording,
	isRecording,
	onPlay,
	onClearHistory,
	historyCount,
	savedPages,
	onLoadSaved,
	onDeleteSaved
}: SaveHistoryPanelProps) => {
	return (
		<section className="html-creator__panel">
			<h2 className="html-creator__panel-title">Guardar y evolución</h2>

			<div className="html-creator__field">
				<label htmlFor="page-name">Nombre de la página</label>
				<input
					id="page-name"
					type="text"
					placeholder="Página sin nombre"
					value={pageName}
					onChange={(e) => setPageName(e.target.value)}
				/>
			</div>

			<div className="html-creator__button-grid">
				{!isRecording ? (
					<button type="button" onClick={onStartRecording}>
						Iniciar seguimiento
					</button>
				) : (
					<button type="button" onClick={onStopRecording}>
						Detener seguimiento
					</button>
				)}
				<button type="button" onClick={onPlay} disabled={historyCount <= 1}>
					Reproducir evolución
				</button>
				<button
					type="button"
					onClick={onClearHistory}
					disabled={historyCount === 0}
				>
					Limpiar historial
				</button>
				<button
					type="button"
					className="html-creator__primary"
					onClick={onSave}
				>
					Guardar página
				</button>
			</div>

			<p className="html-creator__empty">
				Historial actual: {historyCount} instantánea
				{historyCount === 1 ? '' : 's'}.
			</p>

			<p className="html-creator__section-label">Páginas guardadas</p>
			{savedPages.length === 0 ? (
				<p className="html-creator__empty">Aún no hay páginas guardadas.</p>
			) : (
				<div className="html-creator__layout-options">
					{savedPages.map((pg) => (
						<div key={pg.id} className="html-creator__layout-card">
							<div className="html-creator__layout-badge">
								{new Date(pg.updatedAt).toLocaleString()}
							</div>
							<div className="html-creator__layout-title">{pg.name}</div>
							<div className="html-creator__layout-description">
								{pg.history.length} instantánea
								{pg.history.length === 1 ? '' : 's'}
							</div>
							<div
								className="html-creator__button-grid"
								style={{ gridTemplateColumns: 'repeat(2, minmax(0,1fr))' }}
							>
								<button type="button" onClick={() => onLoadSaved(pg.id)}>
									Cargar
								</button>
								<button type="button" onClick={() => onDeleteSaved(pg.id)}>
									Eliminar
								</button>
							</div>
						</div>
					))}
				</div>
			)}
		</section>
	);
};

export default SaveHistoryPanel;
