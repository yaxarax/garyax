import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";

/**
 * Creates an empty Tic-Tac-Toe board as a 9-element array.
 * Values: `0` -> empty,
 *         `1` -> Player 1 (`X`),
 *         `2` -> Player 2 (`O`).
 *
 * @returns {number[]} Newly initialized board with all cells set to `0` (no moves played yet).
 */
function createEmptyBoard() {
  return Array(9).fill(0);
}

/**
 * Prints the board as a 3x3 grid alongside a reference grid showing cell numbers 1–9.
 *
 * @param {number[]} board - Current board state.
 */
function printBoardWithIndices(board) {
  const toSymbol = (cellValue) => {
    if (cellValue === 1) return "X";
    if (cellValue === 2) return "O";
    return "·";
  };

  const rows = [0, 1, 2].map((rowIndex) => {
    const start = rowIndex * 3;
    const cells = [
      toSymbol(board[start]),
      toSymbol(board[start + 1]),
      toSymbol(board[start + 2]),
    ];
    const indices = [start + 1, start + 2, start + 3];

    return `  ${cells.join(" │ ")}     ${indices.join(" │ ")}`;
  });

  const divider = "  ──┼───┼──     ──┼───┼──";

  console.log("\n  BOARD        CELLS (1–9)");
  console.log(rows[0]);
  console.log(divider);
  console.log(rows[1]);
  console.log(divider);
  console.log(`${rows[2]}\n`);
}

/**
 * Prompts the player for a move and checks whether the input is a valid integer.
 *
 * @param {import("node:readline/promises").Interface} readlineInterface - Active readline interface for I/O.
 * @returns {Promise<number>} Parsed integer (e.g. `1`–`9`, or `0` to quit), or `-1` if the format is invalid.
 */
async function promptMoveNumber(readlineInterface) {
  const rawInput = (
    await readlineInterface.question(
      "Your turn! Enter a move (1–9, 0 to exit) -> ",
    )
  ).trim();

  // Accepts only plain integers (e.g. "0", "5", "-1") so "5abc" or "3.5" aren't silently coerced to 5 or 3 (JS quirks).
  if (/^-?\d+$/.test(rawInput)) {
    return Number.parseInt(rawInput, 10);
  }

  return -1;
}

/**
 * Places a player's mark on the board.
 *
 * @param {number[]} board - Board to update.
 * @param {number} playerNumber - Player number (`1` or `2`).
 * @param {number} fieldNumber - Selected cell in the range `1` to `9`.
 */
function placePlayerMove(board, playerNumber, fieldNumber) {
  if (fieldNumber >= 1 && fieldNumber <= 9) {
    board[fieldNumber - 1] = playerNumber;
  }
}

/**
 * Checks whether a player has completed a winning line and returns their number,
 * or `0` if there is no winner yet.
 *
 * @param {number[]} board - Current board state.
 * @returns {number} Winning player (`1` or `2`), or `0` if nobody has won yet.
 */
function findWinner(board) {
  const winningLines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ];

  // Checks all winning lines for three matching non-empty marks and returns the winner (1 or 2) immediately.
  for (const [firstIndex, secondIndex, thirdIndex] of winningLines) {
    const firstMark = board[firstIndex];
    // firstMark !== 0 prevents three empty cells from counting as a win.
    if (
      firstMark !== 0 &&
      firstMark === board[secondIndex] &&
      firstMark === board[thirdIndex]
    ) {
      return firstMark; // Winner (1 or 2) immediately.
    }
  }

  return 0;
}

/**
 * Checks whether all cells are occupied (no cell is `0` anymore).
 *
 * @param {number[]} board - Current board state.
 * @returns {boolean} `true` if no cell is `0`, otherwise `false`.
 */
function isBoardCompletelyFilled(board) {
  return board.every((cellValue) => cellValue !== 0);
}

/**
 * Starts and runs the main game loop.
 *
 * @returns {Promise<void>}
 */
async function runGame() {
  const readlineInterface = readline.createInterface({ input, output });
  const board = createEmptyBoard();
  let activePlayer = 1;

  try {
    while (true) {
      printBoardWithIndices(board);
      console.log(`Player ${activePlayer} (${activePlayer === 1 ? "X" : "O"})`);

      const chosenField = await promptMoveNumber(readlineInterface);

      if (chosenField === 0) {
        break; // Exit the game early.
      }

      if (chosenField < 1 || chosenField > 9) {
        console.log("Invalid move! Choose a number between 1 and 9.");
        continue; // Invalid input, try again.
      }

      if (board[chosenField - 1] !== 0) {
        console.log("This cell is already taken!");
        continue; // Reject already occupied cells and retry.
      }

      placePlayerMove(board, activePlayer, chosenField);

      const winner = findWinner(board);
      if (winner !== 0) {
        printBoardWithIndices(board);
        console.log(`Player ${winner} (${winner === 1 ? "X" : "O"}) wins!`);
        break; // End the game because someone won.
      }

      if (isBoardCompletelyFilled(board)) {
        printBoardWithIndices(board);
        console.log("Draw! Nobody won.");
        break; // End on a draw (winner checked first, so a full board means a tie).
      }

      activePlayer = activePlayer === 1 ? 2 : 1;
    }

    console.log("Game over. Ciao cacao! ;-) Bonus faces: 😎🤓🤪🥳🤯");
  } finally {
    readlineInterface.close();
  }
}

runGame();
