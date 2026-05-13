import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { styles } from '../styles';

const BOARD_SIZE = 5;

function DroppableCell({
  row,
  col,
  isDark,
  hoveredCell,
  setHoveredCell,
  placePiece,
  cellSize,
  isDragging,
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: `cell-${row}-${col}`,
  });

  return (
    <div
      ref={setNodeRef}
      onMouseEnter={() => setHoveredCell({ row, col })}
      onMouseLeave={() => {
        if (!isDragging) {
          setHoveredCell(null);
        }
      }}
      onClick={() => placePiece(row, col)}
      style={{
        ...styles.cell,
        width: cellSize,
        height: cellSize,
        left: col * cellSize,
        top: row * cellSize,
        ...(isDark ? styles.darkCell : styles.lightCell),
        ...(hoveredCell?.row === row && hoveredCell?.col === col
          ? styles.hoveredCell
          : {}),
        ...(isOver
          ? {
              outline: '4px solid #ff9800',
              outlineOffset: '-4px',
              zIndex: 3,
            }
          : {}),
      }}
    />
  );
}

function hasNeighbor(cells, row, col) {
  return cells.some(cell => cell.row === row && cell.col === col);
}

function getPieceOutlineStyle(placed) {
  const isWhite = placed.piece.chess.color === 'white';

  if (isWhite) {
    return {
      color: '#ffffff',
      glow:
        '0 0 10px rgba(255,255,255,0.75), 0 6px 14px rgba(0,0,0,0.18)',
    };
  }

  return {
    color: '#111111',
    glow:
      '0 0 8px rgba(0,0,0,0.75), 0 0 4px rgba(255,255,255,0.45), 0 6px 14px rgba(0,0,0,0.22)',
  };
}

function getPlacedCellStyle(cell, placed, cellSize) {
  const cells = placed.cells;
  const inset = Math.max(3, Math.round(cellSize * 0.06));
  const size = cellSize - inset * 2;

  const outline = getPieceOutlineStyle(placed);
  const outlineColor = outline.color;

  const topNeighbor = hasNeighbor(cells, cell.row - 1, cell.col);
  const rightNeighbor = hasNeighbor(cells, cell.row, cell.col + 1);
  const bottomNeighbor = hasNeighbor(cells, cell.row + 1, cell.col);
  const leftNeighbor = hasNeighbor(cells, cell.row, cell.col - 1);

  return {
    ...styles.placedCellOverlay,
    width: size,
    height: size,
    left: cell.col * cellSize + inset,
    top: cell.row * cellSize + inset,

    borderTop: topNeighbor
      ? '2px solid transparent'
      : `4px solid ${outlineColor}`,

    borderRight: rightNeighbor
      ? '2px solid transparent'
      : `4px solid ${outlineColor}`,

    borderBottom: bottomNeighbor
      ? '2px solid transparent'
      : `4px solid ${outlineColor}`,

    borderLeft: leftNeighbor
      ? '2px solid transparent'
      : `4px solid ${outlineColor}`,

    boxShadow: outline.glow,
  };
}

function isConflictCell(conflictCells, row, col) {
  return conflictCells.some(cell => cell.row === row && cell.col === col);
}

function getChessIconStyle(color, cellSize, isConflict = false) {
  const isWhite = color === 'white';

  return {
    color: isWhite ? '#ffffff' : '#111111',
    fontSize: Math.round(cellSize * 0.52),
    fontWeight: 400,
    fontFamily: '"Times New Roman", "Georgia", serif',
    lineHeight: 1,
    textShadow: isWhite
      ? '0 1px 4px rgba(0,0,0,0.65)'
      : '0 1px 4px rgba(255,255,255,0.55)',
    ...(isConflict
      ? {
          color: '#ff0000',
          textShadow:
            '0 0 8px rgba(255,255,255,1), 0 0 16px rgba(255,0,0,0.9)',
        }
      : {}),
  };
}

export default function ChessBoard({
  cellSize,
  pieces,
  hints,
  hoveredCell,
  setHoveredCell,
  placePiece,
  removePiece,
  attackCells = [],
  previewPiece = null,
  isDragging = false,
  conflictCells = [],
}) {
  const boardSize = BOARD_SIZE * cellSize;
  const inset = Math.max(3, Math.round(cellSize * 0.06));
  const innerSize = cellSize - inset * 2;

  return (
    <div
      id="chess-board"
      style={{
        ...styles.board,
        width: boardSize,
        height: boardSize,
      }}
    >
      {Array.from({ length: BOARD_SIZE * BOARD_SIZE }).map((_, i) => {
        const row = Math.floor(i / BOARD_SIZE);
        const col = i % BOARD_SIZE;
        const isDark = (row + col) % 2 === 1;

        return (
          <DroppableCell
            key={i}
            row={row}
            col={col}
            isDark={isDark}
            hoveredCell={hoveredCell}
            setHoveredCell={setHoveredCell}
            placePiece={placePiece}
            cellSize={cellSize}
            isDragging={isDragging}
          />
        );
      })}

      {attackCells.map((cell, i) => (
        <div
          key={`attack-${i}`}
          style={{
            ...styles.attackCell,
            width: cellSize,
            height: cellSize,
            left: cell.col * cellSize,
            top: cell.row * cellSize,
            background: cell.blocked
              ? 'rgba(128,128,128,0.35)'
              : cell.color === 'black'
              ? 'rgba(255,0,0,0.32)'
              : 'rgba(0,120,255,0.32)',
          }}
        />
      ))}

      {conflictCells.map((cell, i) => (
        <div
          key={`conflict-${i}`}
          style={{
            position: 'absolute',
            width: cellSize,
            height: cellSize,
            left: cell.col * cellSize,
            top: cell.row * cellSize,
            boxSizing: 'border-box',
            border: '5px solid rgba(255,0,0,0.95)',
            background: 'rgba(255,0,0,0.18)',
            zIndex: 30,
            pointerEvents: 'none',
          }}
        />
      ))}

      {previewPiece &&
        previewPiece.cells.map((cell, i) => (
          <div
            key={`preview-${i}`}
            style={{
              ...styles.previewPieceCell,
              width: innerSize,
              height: innerSize,
              left: cell.col * cellSize + inset,
              top: cell.row * cellSize + inset,
            }}
          />
        ))}

      {hints.map((hint, i) => (
        <div
          key={i}
          style={{
            ...styles.hint,
            width: cellSize,
            height: cellSize,
            left: hint.col * cellSize,
            top: hint.row * cellSize,
            fontSize: Math.round(cellSize * 0.62),
            zIndex: 18,
            color: hint.color === 'white' ? '#ffffff' : '#111111',
            textShadow:
              hint.color === 'white'
                ? '0 2px 6px rgba(0,0,0,0.75), 0 0 8px rgba(255,255,255,0.45)'
                : '0 2px 6px rgba(255,255,255,0.65), 0 0 8px rgba(0,0,0,0.55)',
          }}
        >
          {hint.icon}
        </div>
      ))}

      {pieces.map((placed, index) => (
        <div key={index}>
          {placed.cells.map((cell, i) => {
            const conflict = isConflictCell(conflictCells, cell.row, cell.col);

            return (
              <div
                key={i}
                onClick={e => {
                  e.stopPropagation();
                  removePiece(placed.piece.id);
                }}
                title={`点击拿下 ${placed.piece.chess.name}`}
                style={{
                  ...getPlacedCellStyle(cell, placed, cellSize),
                  ...(conflict
                    ? {
                        boxShadow:
                          '0 0 18px rgba(255,0,0,0.95), 0 0 28px rgba(255,0,0,0.65)',
                      }
                    : {}),
                }}
              />
            );
          })}

          <div
            onClick={e => {
              e.stopPropagation();
              removePiece(placed.piece.id);
            }}
            title={`点击拿下 ${placed.piece.chess.name}`}
            style={{
              ...styles.pieceIcon,
              width: cellSize,
              height: cellSize,
              left: placed.chessCol * cellSize,
              top: placed.chessRow * cellSize,
              transform: isConflictCell(conflictCells, placed.chessRow, placed.chessCol)
                ? 'scale(1.08)'
                : 'scale(1)',
            }}
          >
            <span
              style={getChessIconStyle(
                placed.piece.chess.color,
                cellSize,
                isConflictCell(conflictCells, placed.chessRow, placed.chessCol)
              )}
            >
              {placed.piece.chess.icon}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}