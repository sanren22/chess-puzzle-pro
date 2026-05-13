export const styles = {
  app: {
    minHeight: '100vh',
    background:
      'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    padding: '14px 10px 30px',
    fontFamily: '"Segoe UI", sans-serif',
    boxSizing: 'border-box',
    overflowX: 'hidden',
    touchAction: 'manipulation',
  },

  title: {
    textAlign: 'center',
    fontSize: 'clamp(24px, 7vw, 42px)',
    color: '#fff',
    margin: '4px 0 6px',
    textShadow: '0 4px 10px rgba(0,0,0,0.3)',
  },

  subtitle: {
    textAlign: 'center',
    color: '#eee',
    margin: '0 0 14px',
    fontSize: 'clamp(13px, 4vw, 18px)',
  },

  topBar: {
    display: 'flex',
    justifyContent: 'center',
    gap: 10,
    marginBottom: 14,
    flexWrap: 'wrap',
  },

  button: {
    padding: '10px 18px',
    border: 'none',
    borderRadius: 12,
    background:
      'linear-gradient(135deg, #ff9800, #ff5722)',
    color: '#fff',
    fontSize: 15,
    fontWeight: 'bold',
    cursor: 'pointer',
    boxShadow:
      '0 6px 16px rgba(0,0,0,0.25)',
    touchAction: 'manipulation',
  },

  ruleCard: {
    maxWidth: 760,
    margin: '0 auto 10px auto',
    padding: '10px 14px',
    borderRadius: 14,
    background: 'rgba(255,255,255,0.9)',
    color: '#333',
    fontSize: 'clamp(13px, 3.6vw, 16px)',
    display: 'flex',
    gap: 6,
    alignItems: 'center',
    justifyContent: 'center',
    textAlign: 'center',
    flexWrap: 'wrap',
  },

  legend: {
    display: 'flex',
    justifyContent: 'center',
    gap: 10,
    marginBottom: 12,
    flexWrap: 'wrap',
  },

  legendItem: {
    display: 'flex',
    alignItems: 'center',
    gap: 5,
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 13,
  },

  legendDot: {
    width: 16,
    height: 16,
    display: 'inline-block',
    borderRadius: 4,
    border: '1px solid rgba(255,255,255,0.6)',
  },

  boardWrapper: {
    display: 'flex',
    justifyContent: 'center',
    marginBottom: 18,
    width: '100%',
    overflow: 'visible',
    touchAction: 'none',
  },

  board: {
    position: 'relative',
    borderRadius: 16,
    overflow: 'hidden',
    boxShadow:
      '0 16px 34px rgba(0,0,0,0.34)',
    background: '#2c1a0e',
    touchAction: 'none',
    userSelect: 'none',
  },

  cell: {
    position: 'absolute',
    border:
      '1px solid rgba(0,0,0,0.08)',
    boxSizing: 'border-box',
    transition: '0.12s',
    touchAction: 'none',
  },

  darkCell: {
    background:
      'linear-gradient(145deg,#8a6749,#7a583e)',
  },

  lightCell: {
    background:
      'linear-gradient(145deg,#f7e7cb,#ecd6b3)',
  },

  hoveredCell: {
    outline: '4px solid rgba(255,152,0,0.9)',
    outlineOffset: '-4px',
    zIndex: 3,
  },

  hint: {
    position: 'absolute',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    opacity: 0.18,
    pointerEvents: 'none',
    zIndex: 4,
    color: '#000',
    textShadow:
      '0 2px 8px rgba(255,255,255,0.45)',
  },

  attackCell: {
    position: 'absolute',
    pointerEvents: 'none',
    zIndex: 5,
    boxSizing: 'border-box',
    border: '2px solid rgba(255,255,255,0.3)',
  },

  previewPieceCell: {
    position: 'absolute',
    borderRadius: 12,
    background: 'rgba(255,255,255,0.18)',
    border: '2px dashed rgba(255,255,255,0.8)',
    pointerEvents: 'none',
    zIndex: 7,
    boxSizing: 'border-box',
  },

  placedCellOverlay: {
    position: 'absolute',
    borderRadius: 12,
    background:
      'rgba(255,255,255,0.28)',
    border:
      '2px solid rgba(255,255,255,0.55)',
    backdropFilter: 'blur(6px)',
    boxSizing: 'border-box',
    boxShadow:
      '0 6px 14px rgba(0,0,0,0.18)',
    zIndex: 8,
    touchAction: 'none',
    cursor: 'pointer',
  },

  pieceIcon: {
    position: 'absolute',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    zIndex: 12,
    userSelect: 'none',
    color: '#111',
    textShadow:
      '0 2px 8px rgba(255,255,255,0.6)',
    touchAction: 'none',
  },

  pieceArea: {
    display: 'flex',
    gap: 18,
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
    paddingBottom: 90,
    touchAction: 'none',
    userSelect: 'none',
  },

  realPiece: {
    position: 'relative',
    cursor: 'grab',
    transition: '0.2s',
    flexShrink: 0,
    touchAction: 'none',
    userSelect: 'none',
    WebkitUserSelect: 'none',
    WebkitTouchCallout: 'none',
  },

  realPieceSelected: {
    filter:
      'drop-shadow(0 0 14px rgba(255,152,0,0.95))',
  },

  dragOverlayPiece: {
    pointerEvents: 'none',
    transform: 'scale(1.04)',
    filter:
      'drop-shadow(0 16px 24px rgba(0,0,0,0.35))',
  },

  realBlock: {
    position: 'absolute',
    background:
      'rgba(255,255,255,0.32)',
    border:
      '2px solid rgba(255,255,255,0.65)',
    backdropFilter: 'blur(6px)',
    boxSizing: 'border-box',
    boxShadow:
      '0 4px 12px rgba(0,0,0,0.16)',
    touchAction: 'none',
    userSelect: 'none',
  },

  realChess: {
    position: 'absolute',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#111',
    pointerEvents: 'none',
    userSelect: 'none',
    WebkitUserSelect: 'none',
    textShadow:
      '0 2px 6px rgba(255,255,255,0.7)',
  },
};