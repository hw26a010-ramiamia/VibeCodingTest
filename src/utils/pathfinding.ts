/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CellType, GridCell } from '../types';

interface Point {
  x: number;
  y: number;
}

/**
 * Find the next coordinate on the shortest path from start to target.
 * We use Breadth-First Search (BFS) for optimal shortest path on an unweighted grid.
 */
export function getNextPathStep(
  start: Point,
  target: Point,
  grid: GridCell[][],
  width: number,
  height: number
): Point | null {
  // If already at target
  if (start.x === target.x && start.y === target.y) {
    return start;
  }

  const queue: Point[][] = [[start]];
  const visited = new Set<string>();
  visited.add(`${start.x},${start.y}`);

  const directions = [
    { x: 0, y: -1 }, // Up
    { x: 0, y: 1 },  // Down
    { x: -1, y: 0 }, // Left
    { x: 1, y: 0 },  // Right
  ];

  while (queue.length > 0) {
    const path = queue.shift()!;
    const current = path[path.length - 1];

    if (current.x === target.x && current.y === target.y) {
      // Return the NEXT step (the element after start in the path)
      return path[1] || null;
    }

    for (const dir of directions) {
      const nextX = current.x + dir.x;
      const nextY = current.y + dir.y;
      const key = `${nextX},${nextY}`;

      if (
        nextX >= 0 &&
        nextX < width &&
        nextY >= 0 &&
        nextY < height &&
        !visited.has(key)
      ) {
        const cell = grid[nextY] && grid[nextY][nextX];
        // BFS path ignores Walls. Melted traps are passable, but they trap the unit when they step in them!
        // We'll treat Melted, Floor, and Cake as passable for pathfinding.
        // Wall acts as block.
        if (cell && cell.type !== CellType.Wall) {
          visited.add(key);
          queue.push([...path, { x: nextX, y: nextY }]);
        }
      }
    }
  }

  // If BFS failed because there's no path due to rock-solid caramel walls,
  // let's do a simple taxicab move (best-effort move towards cake if open) so they don't break.
  const candidates: Point[] = [];
  for (const dir of directions) {
    const nextX = start.x + dir.x;
    const nextY = start.y + dir.y;
    if (nextX >= 0 && nextX < width && nextY >= 0 && nextY < height) {
      const cell = grid[nextY] && grid[nextY][nextX];
      if (cell && cell.type !== CellType.Wall) {
        candidates.push({ x: nextX, y: nextY });
      }
    }
  }

  if (candidates.length > 0) {
    // Sort by distance to target
    candidates.sort((a, b) => {
      const distA = Math.abs(a.x - target.x) + Math.abs(a.y - target.y);
      const distB = Math.abs(b.x - target.x) + Math.abs(b.y - target.y);
      return distA - distB;
    });
    return candidates[0];
  }

  return null;
}
