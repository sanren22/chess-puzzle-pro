import React, { useEffect, useMemo, useState } from 'react';

import {
  DndContext,
  PointerSensor,
  TouchSensor,
  MouseSensor,
  useSensor,
  useSensors,
  pointerWithin,
  DragOverlay,
} from '@dnd-kit/core';

import ChessBoard from './components/ChessBoard';
import PiecePanel, { PieceVisual } from './components/PiecePanel';
import { styles } from './styles';
import { LEVELS } from './levels';

const BOARD_SIZE = 5;
const DESKTOP_CELL_SIZE = 90;

const PIECES = [
  {
    id: 0,
    code: 'BQ',
    shape: [[0, 0], [1, 0], [1, 1]],
    chessCellIndex: 1,
    chess: { icon: '♛', name: '黑后', color: 'black' },
  },
  {
    id: 1,
    code: 'BK',
    shape: [[0, 0], [0, 1], [1, 0], [1, 1]],
    chessCellIndex: 0,
    chess: { icon: '♚', name: '黑王', color: 'black' },
  },
  {
    id: 2,
    code: 'BB',
    shape: [[0, 0], [0, 1], [1, 0]],
    chessCellIndex: 2,
    chess: { icon: '♝', name: '黑象', color: 'black' },
  },
  {
    id: 3,
    code: 'WR',
    shape: [[0, 0], [0, 1], [0, 2]],
    chessCellIndex: 2,
    chess: { icon: '♖', name: '白车', color: 'white' },
  },
  {
    id: 4,
    code: 'WK',
    shape: [[0, 0], [0, 1], [1, 0]],
    chessCellIndex: 2,
    chess: { icon: '♔', name: '白王', color: 'white' },
  },
  {
    id: 5,
    code: 'WB',
    shape: [[0, 0], [0, 1], [1, 0]],
    chessCellIndex: 1,
    chess: { icon: '♗', name: '白象', color: 'white' },
  },
  {
    id: 6,
    code: 'WN',
    shape: [[0, 0], [0, 1], [1, 0], [2, 0]],
    chessCellIndex: 3,
    chess: { icon: '♘', name: '白马', color: 'white' },
  },
];

function getResponsiveCellSize() {
  if (typeof window === 'undefined') return DESKTOP_CELL_SIZE;

  const safeWidth = window.innerWidth - 24;
  const mobileCellSize = Math.floor(safeWidth / BOARD_SIZE);

  return Math.min(DESKTOP_CELL_SIZE, Math.max(56, mobileCellSize));
}

function rotateShape(shape, rotation) {
  let result = [...shape];

  for (let i = 0; i < rotation; i++) {
    result = result.map(([r, c]) => [c, -r]);

    const minRow = Math.min(...result.map(p => p[0]));
    const minCol = Math.min(...result.map(p => p[1]));

    result = result.map(([r, c]) => [
      r - minRow,
      c - minCol,
    ]);
  }

  return result;
}

function buildPlacedPiece(piece, row, col, rotation) {
  const rotatedShape = rotateShape(piece.shape, rotation);
  const chessCell = rotatedShape[piece.chessCellIndex];

  const anchorRow = row - chessCell[0];
  const anchorCol = col - chessCell[1];

  const cells = rotatedShape.map(([r, c]) => ({
    row: anchorRow + r,
    col: anchorCol + c,
  }));

  return {
    piece,
    cells,
    chessRow: row,
    chessCol: col,
    rotation,
  };
}

function getAttackCells(pieceData, allPieces) {
  const attacks = [];
  const icon = pieceData.piece.chess.icon;
  const color = pieceData.piece.chess.color;
  const row = pieceData.chessRow;
  const col = pieceData.chessCol;

  const blockers = new Set();

  allPieces.forEach(p => {
    p.cells.forEach(cell => {
      blockers.add(`${cell.row}-${cell.col}`);
    });
  });

  pieceData.cells.forEach(cell => {
    blockers.delete(`${cell.row}-${cell.col}`);
  });

  function inside(r, c) {
    return r >= 0 && r < BOARD_SIZE && c >= 0 && c < BOARD_SIZE;
  }

  function add(r, c, blocked = false) {
    if (!inside(r, c)) return false;

    attacks.push({
      row: r,
      col: c,
      color,
      blocked,
    });

    return true;
  }

  function ray(dr, dc) {
    for (let i = 1; i < BOARD_SIZE; i++) {
      const r = row + dr * i;
      const c = col + dc * i;

      if (!inside(r, c)) break;

      const key = `${r}-${c}`;

      if (blockers.has(key)) {
        add(r, c, true);
        break;
      }

      add(r, c, false);
    }
  }

  if (icon === '♖') {
    ray(-1, 0);
    ray(1, 0);
    ray(0, -1);
    ray(0, 1);
  }

  if (icon === '♝' || icon === '♗') {
    ray(-1, -1);
    ray(-1, 1);
    ray(1, -1);
    ray(1, 1);
  }

  if (icon === '♛') {
    ray(-1, 0);
    ray(1, 0);
    ray(0, -1);
    ray(0, 1);
    ray(-1, -1);
    ray(-1, 1);
    ray(1, -1);
    ray(1, 1);
  }

  if (icon === '♚' || icon === '♔') {
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        add(row + dr, col + dc, false);
      }
    }
  }

  if (icon === '♘') {
    const moves = [
      [2, 1],
      [2, -1],
      [-2, 1],
      [-2, -1],
      [1, 2],
      [1, -2],
      [-1, 2],
      [-1, -2],
    ];

    moves.forEach(([dr, dc]) => {
      add(row + dr, col + dc, false);
    });
  }

  return attacks;
}

function validateBoard(placedPieces) {
  const conflicts = [];

  placedPieces.forEach(attacker => {
    const attacks = getAttackCells(attacker, placedPieces);

    attacks.forEach(attack => {
      if (attack.blocked) return;

      const target = placedPieces.find(p => {
        if (p.piece.id === attacker.piece.id) return false;

        return (
          p.chessRow === attack.row &&
          p.chessCol === attack.col
        );
      });

      if (!target) return;

      const attackerColor = attacker.piece.chess.color;
      const targetColor = target.piece.chess.color;

      if (attackerColor !== targetColor) {
        conflicts.push({
          attacker,
          target,
          from: {
            row: attacker.chessRow,
            col: attacker.chessCol,
          },
          to: {
            row: target.chessRow,
            col: target.chessCol,
          },
          message: `${attacker.piece.chess.name} 正在攻击 ${target.piece.chess.name}`,
        });
      }
    });
  });

  return {
    isSafe: conflicts.length === 0,
    conflicts,
  };
}

function getConflictCells(validationResult) {
  const map = new Map();

  validationResult.conflicts.forEach(conflict => {
    map.set(`${conflict.from.row}-${conflict.from.col}`, conflict.from);
    map.set(`${conflict.to.row}-${conflict.to.col}`, conflict.to);
  });

  return Array.from(map.values());
}

function getRuleText(piece) {
  if (!piece) {
    return '拖动或点击一个拼块，可以查看它的攻击范围。';
  }

  switch (piece.chess.icon) {
    case '♛':
      return '黑后：可以横、竖、斜方向一直攻击，直到被其他棋子挡住。';
    case '♖':
      return '白车：只能横向和纵向攻击，遇到其他棋子会被挡住。';
    case '♝':
    case '♗':
      return `${piece.chess.name}：只能沿斜线攻击，遇到其他棋子会被挡住。`;
    case '♘':
      return '白马：走“日”字，可以跳过其他棋子。';
    case '♚':
    case '♔':
      return `${piece.chess.name}：可以攻击周围一格内的所有格子。`;
    default:
      return '';
  }
}

function VictoryOverlay({ onClose }) {
  const confetti = Array.from({ length: 36 }).map((_, i) => ({
    id: i,
    left: `${(i * 29) % 100}%`,
    delay: `${(i % 9) * 0.12}s`,
    duration: `${2.4 + (i % 5) * 0.28}s`,
    emoji: ['🎉', '✨', '⭐', '💫', '♔', '♛'][i % 6],
  }));

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        background:
          'radial-gradient(circle at center, rgba(255,255,255,0.22), rgba(0,0,0,0.62))',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        padding: 20,
      }}
      onClick={onClose}
    >
      <style>
        {`
          @keyframes victoryPop {
            0% {
              transform: scale(0.5) translateY(30px);
              opacity: 0;
            }
            60% {
              transform: scale(1.08) translateY(-6px);
              opacity: 1;
            }
            100% {
              transform: scale(1) translateY(0);
              opacity: 1;
            }
          }

          @keyframes confettiFall {
            0% {
              transform: translateY(-20vh) rotate(0deg) scale(0.8);
              opacity: 0;
            }
            10% {
              opacity: 1;
            }
            100% {
              transform: translateY(120vh) rotate(720deg) scale(1.2);
              opacity: 0;
            }
          }

          @keyframes glowPulse {
            0%, 100% {
              box-shadow:
                0 0 24px rgba(255,255,255,0.65),
                0 0 60px rgba(255,193,7,0.4);
            }
            50% {
              box-shadow:
                0 0 36px rgba(255,255,255,0.95),
                0 0 90px rgba(255,193,7,0.75);
            }
          }

          @keyframes shineMove {
            0% {
              transform: translateX(-120%) rotate(18deg);
            }
            100% {
              transform: translateX(220%) rotate(18deg);
            }
          }
        `}
      </style>

      {confetti.map(item => (
        <div
          key={item.id}
          style={{
            position: 'absolute',
            left: item.left,
            top: '-10%',
            fontSize: 24 + (item.id % 4) * 6,
            animation: `confettiFall ${item.duration} linear ${item.delay} infinite`,
            pointerEvents: 'none',
          }}
        >
          {item.emoji}
        </div>
      ))}

      <div
        style={{
          position: 'relative',
          width: 'min(92vw, 520px)',
          borderRadius: 28,
          padding: '34px 24px 28px',
          background:
            'linear-gradient(145deg, rgba(255,255,255,0.96), rgba(255,246,220,0.94))',
          textAlign: 'center',
          animation: 'victoryPop 0.65s ease-out, glowPulse 1.6s ease-in-out infinite',
          overflow: 'hidden',
          border: '3px solid rgba(255,193,7,0.85)',
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: -40,
            left: -80,
            width: 80,
            height: 240,
            background:
              'linear-gradient(90deg, transparent, rgba(255,255,255,0.9), transparent)',
            animation: 'shineMove 1.8s ease-in-out infinite',
          }}
        />

        <div
          style={{
            fontSize: 64,
            lineHeight: 1,
            marginBottom: 14,
          }}
        >
          🏆
        </div>

        <div
          style={{
            fontSize: 'clamp(28px, 8vw, 44px)',
            fontWeight: 900,
            color: '#2d3436',
            marginBottom: 10,
          }}
        >
          通关成功！
        </div>

        <div
          style={{
            fontSize: 'clamp(17px, 4.4vw, 22px)',
            color: '#6c4f00',
            fontWeight: 700,
            marginBottom: 18,
          }}
        >
          Peace Completed
        </div>

        <div
          style={{
            fontSize: 15,
            color: '#555',
            lineHeight: 1.7,
            marginBottom: 22,
          }}
        >
          所有棋子都已放入棋盘，且黑棋与白棋之间没有互相攻击。
        </div>

        <button
          onClick={e => {
            e.stopPropagation();
            onClose();
          }}
          style={{
            padding: '12px 26px',
            borderRadius: 999,
            border: 'none',
            background:
              'linear-gradient(135deg, #ff9800, #ff5722)',
            color: '#fff',
            fontSize: 16,
            fontWeight: 'bold',
            cursor: 'pointer',
            boxShadow: '0 8px 18px rgba(0,0,0,0.22)',
          }}
        >
          继续查看棋盘
        </button>
      </div>
    </div>
  );
}

export default function App() {
  const [currentLevelId, setCurrentLevelId] = useState(10);

  const currentLevel =
    LEVELS.find(level => level.id === currentLevelId) || LEVELS[0];

  const [cellSize, setCellSize] = useState(getResponsiveCellSize);

  useEffect(() => {
    const handleResize = () => {
      setCellSize(getResponsiveCellSize());
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
    };
  }, []);

  const sensors = useSensors(
    useSensor(MouseSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),

    useSensor(TouchSensor, {
      activationConstraint: {
        delay: 120,
        tolerance: 10,
      },
    }),

    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    })
  );

  const [placedPieces, setPlacedPieces] = useState([]);
  const [history, setHistory] = useState([]);
  const [selectedPieceId, setSelectedPieceId] = useState(null);
  const [draggingPieceId, setDraggingPieceId] = useState(null);
  const [pieceRotations, setPieceRotations] = useState({});
  const [hoveredCell, setHoveredCell] = useState(null);
  const [victoryDismissed, setVictoryDismissed] = useState(false);

  const clearBoard = () => {
    setPlacedPieces([]);
    setHistory([]);
    setSelectedPieceId(null);
    setDraggingPieceId(null);
    setHoveredCell(null);
    setPieceRotations({});
    setVictoryDismissed(false);
  };

  const changeLevel = levelId => {
    setCurrentLevelId(Number(levelId));
    clearBoard();
  };

  const remainingPieces = PIECES.filter(
    piece => !placedPieces.some(p => p.piece.id === piece.id)
  );

  const activePieceId =
    draggingPieceId !== null
      ? draggingPieceId
      : selectedPieceId;

  const selectedPiece = PIECES.find(p => p.id === activePieceId);
  const draggingPiece = PIECES.find(p => p.id === draggingPieceId);

  const validationResult = useMemo(() => {
    return validateBoard(placedPieces);
  }, [placedPieces]);

  const isVictory =
    placedPieces.length === PIECES.length &&
    validationResult.isSafe;

  const showVictory =
    isVictory && !victoryDismissed;

  const conflictCells = useMemo(() => {
    return getConflictCells(validationResult);
  }, [validationResult]);

  const getPieceRotation = pieceId => {
    return pieceRotations[pieceId] || 0;
  };

  const rotatePiece = pieceId => {
    setSelectedPieceId(pieceId);

    setPieceRotations(prev => ({
      ...prev,
      [pieceId]: ((prev[pieceId] || 0) + 1) % 4,
    }));
  };

  const previewPiece = useMemo(() => {
    if (!selectedPiece || !hoveredCell) return null;

    const rotation = getPieceRotation(selectedPiece.id);

    const built = buildPlacedPiece(
      selectedPiece,
      hoveredCell.row,
      hoveredCell.col,
      rotation
    );

    const isOut = built.cells.some(
      cell =>
        cell.row < 0 ||
        cell.row >= BOARD_SIZE ||
        cell.col < 0 ||
        cell.col >= BOARD_SIZE
    );

    if (isOut) return null;

    return built;
  }, [selectedPiece, hoveredCell, pieceRotations]);

  const attackCells = useMemo(() => {
    if (!previewPiece) return [];

    const allPieces = [...placedPieces, previewPiece];

    return getAttackCells(previewPiece, allPieces);
  }, [placedPieces, previewPiece]);

  const placePieceById = (pieceId, row, col) => {
    const piece = PIECES.find(p => p.id === pieceId);

    if (!piece) return;

    const rotation = getPieceRotation(pieceId);
    const built = buildPlacedPiece(piece, row, col, rotation);

    const isOut = built.cells.some(
      cell =>
        cell.row < 0 ||
        cell.row >= BOARD_SIZE ||
        cell.col < 0 ||
        cell.col >= BOARD_SIZE
    );

    if (isOut) return;

    const overlap = built.cells.some(cell =>
      placedPieces.some(piece =>
        piece.cells.some(
          c => c.row === cell.row && c.col === cell.col
        )
      )
    );

    if (overlap) return;

    setHistory(prev => [...prev, placedPieces]);

    setPlacedPieces(prev => [
      ...prev,
      built,
    ]);

    setVictoryDismissed(false);
    setSelectedPieceId(null);
    setDraggingPieceId(null);
    setHoveredCell(null);
  };

  const placePiece = (row, col) => {
    if (selectedPieceId === null) return;

    placePieceById(selectedPieceId, row, col);
  };

  const removePiece = pieceId => {
    setHistory(prev => [...prev, placedPieces]);

    setPlacedPieces(prev =>
      prev.filter(p => p.piece.id !== pieceId)
    );

    setVictoryDismissed(false);
  };

  const undo = () => {
    if (history.length === 0) return;

    const previous = history[history.length - 1];

    setPlacedPieces(previous);
    setHistory(prev => prev.slice(0, -1));
    setSelectedPieceId(null);
    setDraggingPieceId(null);
    setHoveredCell(null);
    setVictoryDismissed(false);
  };

  const resetBoard = () => {
    clearBoard();
  };

  const getCellFromOver = over => {
    if (
      !over ||
      typeof over.id !== 'string' ||
      !over.id.startsWith('cell-')
    ) {
      return null;
    }

    const [row, col] = over.id
      .replace('cell-', '')
      .split('-')
      .map(Number);

    return { row, col };
  };

  const handleDragStart = event => {
    const { active } = event;

    if (!active) return;

    const pieceId = Number(
      active.id.replace('piece-', '')
    );

    setDraggingPieceId(pieceId);
    setSelectedPieceId(pieceId);
  };

  const handleDragOver = event => {
    const cell = getCellFromOver(event.over);

    if (cell) {
      setHoveredCell(cell);
    }
  };

  const handleDragEnd = event => {
    const { active, over } = event;

    const cell = getCellFromOver(over);

    if (!active || !cell) {
      setDraggingPieceId(null);
      setHoveredCell(null);
      return;
    }

    const pieceId = Number(
      active.id.replace('piece-', '')
    );

    placePieceById(pieceId, cell.row, cell.col);
  };

  const handleDragCancel = () => {
    setDraggingPieceId(null);
    setHoveredCell(null);
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={pointerWithin}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
      onDragCancel={handleDragCancel}
    >
      <div style={styles.app}>
        <h1 style={styles.title}>♜ 象棋拼图挑战 ♞</h1>

        <p style={styles.subtitle}>
          {currentLevel.name} · 阻挡验证版
        </p>

        <div style={styles.topBar}>
          <select
            value={currentLevelId}
            onChange={e => changeLevel(e.target.value)}
            style={{
              padding: '10px 18px',
              borderRadius: 12,
              border: 'none',
              fontSize: 15,
              fontWeight: 'bold',
              color: '#333',
              background: '#fff',
              boxShadow: '0 6px 16px rgba(0,0,0,0.22)',
              cursor: 'pointer',
              outline: 'none',
            }}
          >
            {LEVELS.map(level => (
              <option key={level.id} value={level.id}>
                {level.name}
              </option>
            ))}
          </select>

          <button style={styles.button} onClick={undo}>
            ↩️ 撤销
          </button>

          <button style={styles.button} onClick={resetBoard}>
            🗑️ 重置
          </button>
        </div>

        <div style={styles.ruleCard}>
          <strong>攻击提示：</strong>
          <span>{getRuleText(selectedPiece)}</span>
        </div>

        <div style={styles.legend}>
          <span style={styles.legendItem}>
            <i
              style={{
                ...styles.legendDot,
                background: 'rgba(255,0,0,0.35)',
              }}
            />
            黑棋攻击
          </span>

          <span style={styles.legendItem}>
            <i
              style={{
                ...styles.legendDot,
                background: 'rgba(0,120,255,0.35)',
              }}
            />
            白棋攻击
          </span>

          <span style={styles.legendItem}>
            <i
              style={{
                ...styles.legendDot,
                background: 'rgba(128,128,128,0.35)',
              }}
            />
            被阻挡
          </span>
        </div>

        {placedPieces.length > 0 && (
          <div
            style={{
              maxWidth: 760,
              margin: '0 auto 14px auto',
              padding: '12px 16px',
              borderRadius: 14,
              background: validationResult.isSafe
                ? 'rgba(46, 204, 113, 0.92)'
                : 'rgba(231, 76, 60, 0.94)',
              color: '#fff',
              fontWeight: 'bold',
              textAlign: 'center',
              boxShadow: '0 8px 18px rgba(0,0,0,0.22)',
            }}
          >
            {validationResult.isSafe ? (
              isVictory ? (
                <span>🏆 通关成功：所有棋子安全和平！</span>
              ) : (
                <span>✅ 当前安全：还没有棋子互相攻击</span>
              )
            ) : (
              <div>
                <div>
                  ❌ 发现 {validationResult.conflicts.length} 处攻击冲突
                </div>

                <div
                  style={{
                    marginTop: 8,
                    fontSize: 14,
                    lineHeight: 1.5,
                    fontWeight: 500,
                  }}
                >
                  {validationResult.conflicts.slice(0, 3).map((conflict, index) => (
                    <div key={index}>
                      {conflict.message}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        <div style={styles.boardWrapper}>
          <ChessBoard
            cellSize={cellSize}
            pieces={placedPieces}
            hints={currentLevel.hints}
            hoveredCell={hoveredCell}
            setHoveredCell={setHoveredCell}
            placePiece={placePiece}
            removePiece={removePiece}
            attackCells={attackCells}
            previewPiece={previewPiece}
            isDragging={draggingPieceId !== null}
            conflictCells={conflictCells}
          />
        </div>

        <PiecePanel
          cellSize={Math.round(cellSize * 0.48)}
          pieces={remainingPieces}
          selectedPieceId={selectedPieceId}
          rotatePiece={rotatePiece}
          pieceRotations={pieceRotations}
          rotateShape={rotateShape}
        />
      </div>

      <DragOverlay dropAnimation={null}>
        {draggingPiece ? (
          <PieceVisual
            cellSize={Math.round(cellSize * 0.48)}
            piece={draggingPiece}
            selected
            rotation={getPieceRotation(draggingPiece.id)}
            rotateShape={rotateShape}
            isDraggingOverlay
          />
        ) : null}
      </DragOverlay>

      {showVictory && (
        <VictoryOverlay
          onClose={() => setVictoryDismissed(true)}
        />
      )}
    </DndContext>
  );
}