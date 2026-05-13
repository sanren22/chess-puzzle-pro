import React from 'react';

import { useDraggable } from '@dnd-kit/core';

import { styles } from '../styles';

function rotateShape(shape, rotation) {
  let result = [...shape];

  for (let i = 0; i < rotation; i++) {
    result = result.map(([r, c]) => [c, -r]);
  }

  const minRow = Math.min(
    ...result.map((p) => p[0])
  );

  const minCol = Math.min(
    ...result.map((p) => p[1])
  );

  return result.map(([r, c]) => [
    r - minRow,
    c - minCol,
  ]);
}

export default function DraggablePiece({
  piece,
  selected,
  rotation,
  onClick,
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
  } = useDraggable({
    id: `piece-${piece.id}`,
  });

  const style = {
    transform: transform
      ? `translate3d(${transform.x}px, ${transform.y}px, 0)`
      : undefined,
    zIndex: transform ? 999 : 1,
  };

  const previewShape = rotateShape(
    piece.shape,
    selected ? rotation : 0
  );

  const shape = piece.shape;

  const chessCell =
    previewShape[piece.chessCellIndex];

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      onClick={onClick}
      style={{
        ...styles.pieceCard,
        ...(selected
          ? styles.pieceCardSelected
          : {}),
        ...style,
      }}
    >
      <div style={styles.piecePreview}>
        {previewShape.map(([r, c], i) => (
          <div
            key={i}
            style={{
              ...styles.previewBlock,
              left: 26 + c * 34,
              top: 26 + r * 34,
            }}
          />
        ))}

        <div
          style={{
            ...styles.previewIcon,
            left: 18 + chessCell[1] * 34,
            top: 18 + chessCell[0] * 34,
          }}
        >
          {piece.chess.icon}
        </div>
      </div>
          <div
  style={{
    ...styles.realChess,
    left:
      (shape[piece.chessCellIndex]?.[1] || 0) *
      42,
    top:
      (shape[piece.chessCellIndex]?.[0] || 0) *
      42,
  }}
>
  {piece.chess.icon}
</div>
      <div style={styles.pieceInfo}>
        <span>{piece.chess.name}</span>

        <span style={styles.pieceShape}>
          {piece.shape.length}格
        </span>
      </div>
    </div>
  );
}