import React from 'react';
import { useDraggable } from '@dnd-kit/core';
import { styles } from '../styles';

function getPieceBoxSize(shape, cellSize) {
  const maxRow = Math.max(...shape.map(([r]) => r));
  const maxCol = Math.max(...shape.map(([, c]) => c));

  return {
    width: (maxCol + 1) * cellSize,
    height: (maxRow + 1) * cellSize,
  };
}

function getChessIconStyle(color, cellSize) {
  const isWhite = color === 'white';

  return {
    color: isWhite ? '#ffffff' : '#111111',
    fontSize: Math.round(cellSize * 0.58),
    fontWeight: 400,
    fontFamily: '"Times New Roman", "Georgia", serif',
    lineHeight: 1,
    textShadow: isWhite
      ? '0 1px 4px rgba(0,0,0,0.65)'
      : '0 1px 4px rgba(255,255,255,0.55)',
  };
}

export function PieceVisual({
  cellSize,
  piece,
  selected,
  rotation,
  rotateShape,
  isDraggingOverlay = false,
}) {
  const shape = rotateShape(piece.shape, rotation);
  const chessCell = shape[piece.chessCellIndex];
  const boxSize = getPieceBoxSize(shape, cellSize);

  return (
    <div
      style={{
        ...styles.realPiece,
        width: boxSize.width,
        height: boxSize.height,
        ...(selected ? styles.realPieceSelected : {}),
        ...(isDraggingOverlay ? styles.dragOverlayPiece : {}),
      }}
    >
      {shape.map(([r, c], i) => (
        <div
          key={i}
          style={{
            ...styles.realBlock,
            width: cellSize,
            height: cellSize,
            borderRadius: Math.round(cellSize * 0.24),
            left: c * cellSize,
            top: r * cellSize,
          }}
        />
      ))}

      <div
        style={{
          ...styles.realChess,
          width: cellSize,
          height: cellSize,
          left: chessCell[1] * cellSize,
          top: chessCell[0] * cellSize,
        }}
      >
        <span
          style={getChessIconStyle(
            piece.chess.color,
            cellSize
          )}
        >
          {piece.chess.icon}
        </span>
      </div>
    </div>
  );
}

function DraggablePiece({
  cellSize,
  piece,
  selected,
  rotation,
  rotateShape,
  onRotate,
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    isDragging,
  } = useDraggable({
    id: `piece-${piece.id}`,
  });

  const handleClick = event => {
    event.preventDefault();
    event.stopPropagation();

    if (!isDragging) {
      onRotate();
    }
  };

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      onClick={handleClick}
      style={{
        opacity: isDragging ? 0.35 : 1,
        touchAction: 'none',
      }}
    >
      <PieceVisual
        cellSize={cellSize}
        piece={piece}
        selected={selected}
        rotation={rotation}
        rotateShape={rotateShape}
      />
    </div>
  );
}

export default function PiecePanel({
  cellSize,
  pieces,
  selectedPieceId,
  rotatePiece,
  pieceRotations,
  rotateShape,
}) {
  return (
    <div style={styles.pieceArea}>
      {pieces.map(piece => (
        <DraggablePiece
          key={piece.id}
          cellSize={cellSize}
          piece={piece}
          selected={selectedPieceId === piece.id}
          rotation={pieceRotations[piece.id] || 0}
          rotateShape={rotateShape}
          onRotate={() => rotatePiece(piece.id)}
        />
      ))}
    </div>
  );
}