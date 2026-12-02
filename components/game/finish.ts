/** Level ends when the runner's front crosses the finish, at any height. */
export function crossedFinish(playerX: number, playerW: number, finishX: number): boolean {
  return playerX + playerW >= finishX;
}

/** The runner stops on the line and cannot travel past it. */
export function clampToFinish(playerX: number, playerW: number, finishX: number): number {
  const stop = finishX - playerW;
  return playerX > stop ? stop : playerX;
}

function assertFinishRules() {
  if (crossedFinish(87, 12, 100)) throw new Error("finish tripped early");
  if (!crossedFinish(88, 12, 100)) throw new Error("finish missed a crossing");
  if (!crossedFinish(400, 12, 100)) throw new Error("a high jump must still cross the finish");

  const stopped = clampToFinish(400, 12, 100);
  if (stopped + 12 > 100) throw new Error("runner continued past the finish");
  if (stopped + 12 < 100) throw new Error("runner stopped short of the finish");

  for (let i = 0; i < 4; i++) {
    if (!crossedFinish(120, 12, 100)) throw new Error("finish depended on jump height");
  }
}

assertFinishRules();
