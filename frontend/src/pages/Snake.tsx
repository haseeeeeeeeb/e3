<div>
  <meta charSet="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>snk</title>
  <link rel="stylesheet" href="snake.css" />
  <main className="game-page">
    <header className="game-header">
      <h1 className="game-title">SNAKE</h1>
      <p className="game-subtitle">Multiplayer Arena</p>
    </header>
    <section className="game-layout">
      {/* ===== Board Panel (maps to <Board />) ===== */}
      <section className="board-panel">
        <div className="board" role="grid" aria-label="Snake game board">
          {/* Row 1 */}
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          {/* Row 2 */}
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell snake snake-1-body" />
          <div className="cell snake snake-1-body" />
          <div className="cell snake snake-1-body" />
          <div className="cell snake snake-1-body" />
          <div className="cell snake snake-1-head" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          {/* Row 3 */}
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell snake snake-1-body" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell food" />
          <div className="cell empty" />
          <div className="cell empty" />
          {/* Row 4 */}
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell snake snake-1-body" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          {/* Row 5 */}
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell snake snake-1-body" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          {/* Row 6 */}
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          {/* Row 7 */}
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell food" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          {/* Row 8 */}
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          {/* Row 9 */}
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          {/* Row 10 */}
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell snake snake-2-head" />
          <div className="cell snake snake-2-body" />
          <div className="cell snake snake-2-body" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          {/* Row 11 */}
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          {/* Row 12 */}
          <div className="cell food" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          {/* Row 13 */}
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          {/* Row 14 */}
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          {/* Row 15 */}
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
          <div className="cell empty" />
        </div>
        {/* <div class="game-over-overlay">
    <p class="game-over-title">Game over</p>
    <p class="game-over-score">Best: x pts</p>
    <button class="join-button">
      Back to Lobby
    </button>
  </div> */}
      </section>
      {/* ===== Players Panel (maps to <PlayersPanel />) ===== */}
      <aside className="players-panel">
        <h2 className="panel-title">Players</h2>
        <ul className="player-list">
          {/* PlayerCard */}
          <li className="player-card">
            <span className="player-color player-color--1" aria-hidden="true" />
            <div className="player-info">
              <span className="player-name">Player 1</span>
              <span className="player-status status-alive">Alive</span>
              <span className="player-score">Score: x</span>
            </div>
          </li>
          {/* PlayerCard */}
          <li className="player-card">
            <span className="player-color player-color--2" aria-hidden="true" />
            <div className="player-info">
              <span className="player-name">Player 2</span>
              <span className="player-status status-dead">DEAD</span>
              <span className="player-score">Score: x</span>
            </div>
          </li>
        </ul>
      </aside>
    </section>
  </main>
</div>
