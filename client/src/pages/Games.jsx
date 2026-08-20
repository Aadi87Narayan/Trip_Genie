import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import "./GamesDark.css";
import "./GamesLight.css";

const Games = () => {
  const [difficulty, setDifficulty] = useState("Medium");
  const [activeGame, setActiveGame] = useState(null);

  const difficulties = ["Easy", "Medium", "Hard", "Genie"];

  const gameList = [
    { id: "tictactoe", name: "Tic Tac Toe", icon: "⭕", description: "Classic X vs O battle." },
    { id: "memory", name: "Memory Match", icon: "🧠", description: "Find matching pairs of emojis." },
    { id: "snake", name: "Snake", icon: "🐍", description: "Eat to grow, don't hit walls." },
    { id: "whackamole", name: "Whack-a-Mole", icon: "🔨", description: "Hit the moles as they pop up." },
    { id: "2048", name: "2048", icon: "🔢", description: "Join numbers to reach 2048." },
    { id: "simon", name: "Simon Says", icon: "🎨", description: "Repeat the color sequence." },
    { id: "rps", name: "Rock Paper Scissors", icon: "✊", description: "Classic hand game." },
    { id: "hangman", name: "Travel Hangman", icon: "🪂", description: "Guess the travel destination." },
    { id: "wordle", name: "TripWord", icon: "📝", description: "5-letter travel word puzzle." },
    { id: "guessnum", name: "Number Guess", icon: "🎲", description: "Guess the hidden number." },
    { id: "minesweeper", name: "Minesweeper", icon: "💣", description: "Clear the field without boom." },
    { id: "reaction", name: "Reaction Time", icon: "⚡", description: "How fast can you click?" },
    { id: "typing", name: "Typing Test", icon: "⌨️", description: "Test your typing speed." },
    { id: "trivia", name: "Travel Trivia", icon: "🌍", description: "Test your world knowledge." },
    { id: "puzzle", name: "Slide Puzzle", icon: "🧩", description: "Rearrange the tiles." },
  ];

  const renderGame = () => {
    switch (activeGame) {
      case "tictactoe": return <TicTacToe difficulty={difficulty} onBack={() => setActiveGame(null)} />;
      case "memory": return <MemoryMatch difficulty={difficulty} onBack={() => setActiveGame(null)} />;
      case "snake": return <Snake difficulty={difficulty} onBack={() => setActiveGame(null)} />;
      case "whackamole": return <WhackAMole difficulty={difficulty} onBack={() => setActiveGame(null)} />;
      case "simon": return <SimonSays difficulty={difficulty} onBack={() => setActiveGame(null)} />;
      case "rps": return <RockPaperScissors difficulty={difficulty} onBack={() => setActiveGame(null)} />;
      case "guessnum": return <NumberGuess difficulty={difficulty} onBack={() => setActiveGame(null)} />;
      case "reaction": return <ReactionTime difficulty={difficulty} onBack={() => setActiveGame(null)} />;
      case "typing": return <TypingTest difficulty={difficulty} onBack={() => setActiveGame(null)} />;
      case "hangman": return <Hangman difficulty={difficulty} onBack={() => setActiveGame(null)} />;
      case "trivia": return <TravelTrivia difficulty={difficulty} onBack={() => setActiveGame(null)} />;
      case "wordle": return <TripWord difficulty={difficulty} onBack={() => setActiveGame(null)} />;
      default: return null;
    }
  };

  return (
    <div className="games-page">
      <div className="games-hero">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="games-header"
        >
          <span className="eyebrow">Interactive Entertainment</span>
          <h1>TripGenie <span className="text-gradient">Arcade</span></h1>
          <p>Take a break from planning and challenge yourself with our travel-themed mini-games.</p>
        </motion.div>

        <div className="difficulty-selector-wrapper">
          <span className="selector-label">Choose Difficulty:</span>
          <div className="difficulty-selector">
            {difficulties.map((d) => (
              <button
                key={d}
                className={`difficulty-btn ${difficulty === d ? "active" : ""} ${d.toLowerCase()}`}
                onClick={() => setDifficulty(d)}
              >
                {d}
              </button>
            ))}
          </div>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {!activeGame ? (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="games-grid"
          >
            {gameList.map((game, index) => (
              <motion.div
                key={game.id}
                className="game-card glass"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                onClick={() => setActiveGame(game.id)}
              >
                <div className="game-icon">{game.icon}</div>
                <h3>{game.name}</h3>
                <p>{game.description}</p>
                <button className="play-btn">Play Now</button>
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="active-game-container glass"
          >
            {renderGame() || (
              <div className="placeholder-game">
                <h2>{gameList.find(g => g.id === activeGame)?.name}</h2>
                <p>Game logic for <strong>{activeGame}</strong> is coming soon in this session!</p>
                <button className="btn-glow" onClick={() => setActiveGame(null)}>Go Back</button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// --- GAME COMPONENTS ---

const TicTacToe = ({ difficulty, onBack }) => {
  const [board, setBoard] = useState(Array(9).fill(null));
  const [isXNext, setIsXNext] = useState(true);
  const winner = calculateWinner(board);

  const handleClick = (i) => {
    if (winner || board[i]) return;
    const newBoard = [...board];
    newBoard[i] = "X";
    setBoard(newBoard);
    setIsXNext(false);
  };

  useEffect(() => {
    if (!isXNext && !winner && board.includes(null)) {
      const timer = setTimeout(() => {
        const move = getComputerMove(board, difficulty);
        const newBoard = [...board];
        newBoard[move] = "O";
        setBoard(newBoard);
        setIsXNext(true);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [isXNext, board, winner, difficulty]);

  return (
    <div className="game-wrapper">
      <div className="game-header-row">
        <h2>Tic Tac Toe</h2>
        <button onClick={onBack}>Exit</button>
      </div>
      <div className="ttt-board">
        {board.map((cell, i) => (
          <div key={i} className={`ttt-cell ${cell}`} onClick={() => handleClick(i)}>
            {cell}
          </div>
        ))}
      </div>
      <div className="game-status">
        {winner ? `Winner: ${winner}` : board.includes(null) ? `Next: ${isXNext ? 'X' : 'O'}` : "Draw!"}
      </div>
      <button className="btn-glow" onClick={() => setBoard(Array(9).fill(null))}>Reset</button>
    </div>
  );
};

const MemoryMatch = ({ difficulty, onBack }) => {
  const emojis = ["✈️", "🚢", "🏔️", "🏖️", "🗽", "🗼", "🏰", "🗺️"];
  const [cards, setCards] = useState([]);
  const [flipped, setFlipped] = useState([]);
  const [solved, setSolved] = useState([]);

  useEffect(() => {
    const shuffled = [...emojis, ...emojis].sort(() => Math.random() - 0.5);
    setCards(shuffled.map((emoji, i) => ({ id: i, emoji })));
  }, []);

  const handleCardClick = (id) => {
    if (flipped.length === 2 || solved.includes(id) || flipped.includes(id)) return;
    const newFlipped = [...flipped, id];
    setFlipped(newFlipped);

    if (newFlipped.length === 2) {
      if (cards[newFlipped[0]].emoji === cards[newFlipped[1]].emoji) {
        setSolved([...solved, ...newFlipped]);
        setFlipped([]);
      } else {
        setTimeout(() => setFlipped([]), 1000);
      }
    }
  };

  return (
    <div className="game-wrapper">
      <div className="game-header-row">
        <h2>Memory Match</h2>
        <button onClick={onBack}>Exit</button>
      </div>
      <div className="memory-grid">
        {cards.map((card) => (
          <div 
            key={card.id} 
            className={`memory-card ${flipped.includes(card.id) || solved.includes(card.id) ? "flipped" : ""}`}
            onClick={() => handleCardClick(card.id)}
          >
            <div className="card-inner">
              <div className="card-front">?</div>
              <div className="card-back">{card.emoji}</div>
            </div>
          </div>
        ))}
      </div>
      {solved.length === cards.length && cards.length > 0 && <div className="win-msg">You matched them all!</div>}
    </div>
  );
};

const Snake = ({ difficulty, onBack }) => {
  const [snake, setSnake] = useState([{ x: 10, y: 10 }]);
  const [food, setFood] = useState({ x: 5, y: 5 });
  const [dir, setDir] = useState({ x: 0, y: -1 });
  const [gameOver, setGameOver] = useState(false);
  const gridSize = 20;

  useEffect(() => {
    const moveSnake = () => {
      if (gameOver) return;
      const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
      
      if (head.x < 0 || head.x >= gridSize || head.y < 0 || head.y >= gridSize || snake.some(s => s.x === head.x && s.y === head.y)) {
        setGameOver(true);
        return;
      }

      const newSnake = [head, ...snake];
      if (head.x === food.x && head.y === food.y) {
        setFood({ x: Math.floor(Math.random() * gridSize), y: Math.floor(Math.random() * gridSize) });
      } else {
        newSnake.pop();
      }
      setSnake(newSnake);
    };

    const speed = difficulty === "Easy" ? 200 : difficulty === "Medium" ? 150 : difficulty === "Hard" ? 100 : 60;
    const interval = setInterval(moveSnake, speed);
    return () => clearInterval(interval);
  }, [snake, dir, food, gameOver, difficulty]);

  useEffect(() => {
    const handleKey = (e) => {
      switch(e.key) {
        case "ArrowUp": if (dir.y === 0) setDir({ x: 0, y: -1 }); break;
        case "ArrowDown": if (dir.y === 0) setDir({ x: 0, y: 1 }); break;
        case "ArrowLeft": if (dir.x === 0) setDir({ x: -1, y: 0 }); break;
        case "ArrowRight": if (dir.x === 0) setDir({ x: 1, y: 0 }); break;
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [dir]);

  return (
    <div className="game-wrapper">
      <div className="game-header-row">
        <h2>Travel Snake</h2>
        <button onClick={onBack}>Exit</button>
      </div>
      <div className="snake-board" style={{ gridTemplateColumns: `repeat(${gridSize}, 1fr)` }}>
        {Array.from({ length: gridSize * gridSize }).map((_, i) => {
          const x = i % gridSize;
          const y = Math.floor(i / gridSize);
          const isSnake = snake.some(s => s.x === x && s.y === y);
          const isFood = food.x === x && food.y === y;
          return <div key={i} className={`snake-cell ${isSnake ? "snake" : ""} ${isFood ? "food" : ""}`} />;
        })}
      </div>
      {gameOver && <div className="game-over">Game Over! <button onClick={() => { setSnake([{x:10,y:10}]); setGameOver(false); }}>Restart</button></div>}
    </div>
  );
};

// --- HELPER FUNCTIONS ---

function calculateWinner(squares) {
  const lines = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6],
  ];
  for (let i = 0; i < lines.length; i++) {
    const [a, b, c] = lines[i];
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) return squares[a];
  }
  return null;
}

function getComputerMove(board, difficulty) {
  const empty = board.map((v, i) => v === null ? i : null).filter(v => v !== null);
  if (difficulty === "Easy") return empty[Math.floor(Math.random() * empty.length)];
  
  // Medium/Hard could use minimax, but for simplicity let's do a basic check
  for (let i of empty) {
    const b = [...board]; b[i] = "O";
    if (calculateWinner(b) === "O") return i;
  }
  for (let i of empty) {
    const b = [...board]; b[i] = "X";
    if (calculateWinner(b) === "X") return i;
  }
  return empty[Math.floor(Math.random() * empty.length)];
}

const WhackAMole = ({ difficulty, onBack }) => {
  const [moles, setMoles] = useState(Array(9).fill(false));
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);

  useEffect(() => {
    if (timeLeft <= 0) return;
    const interval = setInterval(() => {
      const newMoles = Array(9).fill(false);
      newMoles[Math.floor(Math.random() * 9)] = true;
      setMoles(newMoles);
    }, difficulty === "Easy" ? 1000 : difficulty === "Medium" ? 800 : difficulty === "Hard" ? 600 : 400);
    return () => clearInterval(interval);
  }, [difficulty, timeLeft]);

  useEffect(() => {
    if (timeLeft <= 0) return;
    const timer = setInterval(() => setTimeLeft(t => t - 1), 1000);
    return () => clearInterval(timer);
  }, [timeLeft]);

  return (
    <div className="game-wrapper">
      <div className="game-header-row">
        <h2>Whack-a-Mole</h2>
        <button onClick={onBack}>Exit</button>
      </div>
      <div className="game-stats-row">
        <span>Score: {score}</span>
        <span>Time: {timeLeft}s</span>
      </div>
      <div className="mole-grid">
        {moles.map((isUp, i) => (
          <div key={i} className="mole-hole" onClick={() => { if(isUp) { setScore(s => s + 1); setMoles(m => { const m2=[...m]; m2[i]=false; return m2; }); } }}>
            {isUp && <div className="mole">🦦</div>}
          </div>
        ))}
      </div>
      {timeLeft <= 0 && <div className="game-over">Final Score: {score} <button onClick={() => { setScore(0); setTimeLeft(30); }}>Restart</button></div>}
    </div>
  );
};

const SimonSays = ({ difficulty, onBack }) => {
  const [sequence, setSequence] = useState([]);
  const [userSequence, setUserSequence] = useState([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeColor, setActiveColor] = useState(null);
  const colors = ["red", "blue", "green", "yellow"];

  const playSequence = (seq) => {
    setIsPlaying(true);
    seq.forEach((color, i) => {
      setTimeout(() => {
        setActiveColor(color);
        setTimeout(() => setActiveColor(null), 300);
        if (i === seq.length - 1) setIsPlaying(false);
      }, (i + 1) * 600);
    });
  };

  const startNew = () => {
    const first = colors[Math.floor(Math.random() * 4)];
    setSequence([first]);
    setUserSequence([]);
    playSequence([first]);
  };

  const handleColorClick = (color) => {
    if (isPlaying) return;
    const nextUserSeq = [...userSequence, color];
    setUserSequence(nextUserSeq);

    if (color !== sequence[userSequence.length]) {
      alert("Game Over! Score: " + (sequence.length - 1));
      setSequence([]);
      return;
    }

    if (nextUserSeq.length === sequence.length) {
      const nextColor = colors[Math.floor(Math.random() * 4)];
      const nextSeq = [...sequence, nextColor];
      setSequence(nextSeq);
      setUserSequence([]);
      setTimeout(() => playSequence(nextSeq), 1000);
    }
  };

  return (
    <div className="game-wrapper">
      <div className="game-header-row">
        <h2>Simon Says</h2>
        <button onClick={onBack}>Exit</button>
      </div>
      <div className="simon-grid">
        {colors.map(c => (
          <div 
            key={c} 
            className={`simon-btn ${c} ${activeColor === c ? "active" : ""}`} 
            onClick={() => handleColorClick(c)}
          />
        ))}
      </div>
      {!sequence.length && <button className="btn-glow" onClick={startNew}>Start Game</button>}
      {sequence.length > 0 && <div className="game-status">Score: {sequence.length - 1}</div>}
    </div>
  );
};

const RockPaperScissors = ({ onBack }) => {
  const [userChoice, setUserChoice] = useState(null);
  const [compChoice, setCompChoice] = useState(null);
  const [result, setResult] = useState("");
  const choices = ["✊", "✋", "✌️"];

  const play = (choice) => {
    const comp = choices[Math.floor(Math.random() * 3)];
    setUserChoice(choice);
    setCompChoice(comp);
    if (choice === comp) setResult("It's a Tie!");
    else if (
      (choice === "✊" && comp === "✌️") ||
      (choice === "✋" && comp === "✊") ||
      (choice === "✌️" && comp === "✋")
    ) setResult("You Win!");
    else setResult("Computer Wins!");
  };

  return (
    <div className="game-wrapper">
      <div className="game-header-row">
        <h2>Rock Paper Scissors</h2>
        <button onClick={onBack}>Exit</button>
      </div>
      <div className="rps-choices">
        {choices.map(c => <button key={c} onClick={() => play(c)}>{c}</button>)}
      </div>
      {userChoice && (
        <div className="rps-result">
          <p>You: {userChoice} vs Comp: {compChoice}</p>
          <h3>{result}</h3>
        </div>
      )}
    </div>
  );
};

const NumberGuess = ({ difficulty, onBack }) => {
  const [target, setTarget] = useState(Math.floor(Math.random() * 100) + 1);
  const [guess, setGuess] = useState("");
  const [msg, setMsg] = useState("Guess a number between 1 and 100");
  const [attempts, setAttempts] = useState(0);

  const handleGuess = () => {
    const n = parseInt(guess);
    if (isNaN(n)) return;
    setAttempts(a => a + 1);
    if (n === target) setMsg(`Correct! It was ${target}. Attempts: ${attempts + 1}`);
    else if (n < target) setMsg("Higher!");
    else setMsg("Lower!");
    setGuess("");
  };

  return (
    <div className="game-wrapper">
      <div className="game-header-row">
        <h2>Number Guess</h2>
        <button onClick={onBack}>Exit</button>
      </div>
      <p>{msg}</p>
      <div className="input-row">
        <input type="number" value={guess} onChange={e => setGuess(e.target.value)} placeholder="0-100" />
        <button onClick={handleGuess}>Guess</button>
      </div>
      <button className="btn-glow" onClick={() => { setTarget(Math.floor(Math.random() * 100) + 1); setMsg("New number generated!"); setAttempts(0); }}>Reset</button>
    </div>
  );
};

const ReactionTime = ({ onBack }) => {
  const [state, setState] = useState("waiting"); // waiting, ready, clicked
  const [startTime, setStartTime] = useState(0);
  const [result, setResult] = useState(null);

  const start = () => {
    setState("ready");
    setResult(null);
    const delay = Math.random() * 3000 + 2000;
    setTimeout(() => {
      setState("now");
      setStartTime(Date.now());
    }, delay);
  };

  const click = () => {
    if (state === "now") {
      const time = Date.now() - startTime;
      setResult(time);
      setState("waiting");
    } else if (state === "ready") {
      alert("Too early!");
      setState("waiting");
    }
  };

  return (
    <div className="game-wrapper">
      <div className="game-header-row">
        <h2>Reaction Time</h2>
        <button onClick={onBack}>Exit</button>
      </div>
      <div 
        className={`reaction-area ${state}`} 
        onClick={state === "waiting" ? start : click}
      >
        {state === "waiting" ? "Click to Start" : state === "ready" ? "Wait for Green..." : "CLICK NOW!"}
      </div>
      {result && <p>Your time: <strong>{result}ms</strong></p>}
    </div>
  );
};

const TypingTest = ({ onBack }) => {
  const quote = "Travel is the only thing you buy that makes you richer.";
  const [input, setInput] = useState("");
  const [startTime, setStartTime] = useState(null);
  const [wpm, setWpm] = useState(0);

  const handleChange = (e) => {
    const val = e.target.value;
    if (!startTime) setStartTime(Date.now());
    setInput(val);

    if (val === quote) {
      const time = (Date.now() - startTime) / 60000;
      setWpm(Math.round(quote.split(" ").length / time));
    }
  };

  return (
    <div className="game-wrapper">
      <div className="game-header-row">
        <h2>Typing Test</h2>
        <button onClick={onBack}>Exit</button>
      </div>
      <p className="typing-quote">{quote}</p>
      <textarea 
        value={input} 
        onChange={handleChange} 
        placeholder="Start typing..." 
        disabled={input === quote}
      />
      {wpm > 0 && <div className="win-msg">Completed! Speed: {wpm} WPM</div>}
    </div>
  );
};

const Hangman = ({ difficulty, onBack }) => {
  const words = ["TOKYO", "PARIS", "LONDON", "BERLIN", "MUMBAI", "SYDNEY", "DUBAI", "ROME"];
  const [word, setWord] = useState("");
  const [guessed, setGuessed] = useState([]);
  const [mistakes, setMistakes] = useState(0);
  const maxMistakes = 6;

  useEffect(() => {
    setWord(words[Math.floor(Math.random() * words.length)]);
  }, []);

  const handleGuess = (letter) => {
    if (guessed.includes(letter) || mistakes >= maxMistakes) return;
    setGuessed([...guessed, letter]);
    if (!word.includes(letter)) setMistakes(m => m + 1);
  };

  const isWin = word && word.split("").every(l => guessed.includes(l));

  return (
    <div className="game-wrapper">
      <div className="game-header-row">
        <h2>Travel Hangman</h2>
        <button onClick={onBack}>Exit</button>
      </div>
      <div className="hangman-word">
        {word.split("").map((l, i) => <span key={i}>{guessed.includes(l) ? l : "_"}</span>)}
      </div>
      <div className="hangman-stats">Mistakes: {mistakes} / {maxMistakes}</div>
      <div className="keyboard">
        {"ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").map(l => (
          <button key={l} onClick={() => handleGuess(l)} disabled={guessed.includes(l)}>{l}</button>
        ))}
      </div>
      {(isWin || mistakes >= maxMistakes) && (
        <div className="game-over">
          {isWin ? "You Won!" : `Game Over! Word was ${word}`}
          <button onClick={() => { setWord(words[Math.floor(Math.random() * words.length)]); setGuessed([]); setMistakes(0); }}>Restart</button>
        </div>
      )}
    </div>
  );
};

const TravelTrivia = ({ onBack }) => {
  const questions = [
    { q: "Which city is known as the City of Love?", a: "Paris" },
    { q: "What is the capital of Japan?", a: "Tokyo" },
    { q: "Which country has the most natural lakes?", a: "Canada" },
    { q: "What is the smallest country in the world?", a: "Vatican City" },
    { q: "Which mountain is the highest in the world?", a: "Everest" }
  ];
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  const answer = (ans) => {
    if (ans.toLowerCase() === questions[idx].a.toLowerCase()) setScore(s => s + 1);
    if (idx < questions.length - 1) setIdx(idx + 1);
    else setDone(true);
  };

  return (
    <div className="game-wrapper">
      <div className="game-header-row">
        <h2>Travel Trivia</h2>
        <button onClick={onBack}>Exit</button>
      </div>
      {!done ? (
        <div className="trivia-q">
          <p>{questions[idx].q}</p>
          <div className="input-row">
            <input id="trivia-input" type="text" placeholder="Your answer..." onKeyDown={e => { if(e.key==="Enter") { answer(e.target.value); e.target.value=""; } }} />
            <button onClick={() => { const inp = document.getElementById("trivia-input"); answer(inp.value); inp.value=""; }}>Submit</button>
          </div>
        </div>
      ) : (
        <div className="win-msg">Final Score: {score} / {questions.length}</div>
      )}
    </div>
  );
};

const TripWord = ({ onBack }) => {
  const secret = "TRIPS";
  const [guesses, setGuesses] = useState([]);
  const [current, setCurrent] = useState("");

  const submit = () => {
    if (current.length !== 5) return;
    setGuesses([...guesses, current.toUpperCase()]);
    setCurrent("");
  };

  return (
    <div className="game-wrapper">
      <div className="game-header-row">
        <h2>TripWord (Wordle)</h2>
        <button onClick={onBack}>Exit</button>
      </div>
      <div className="wordle-grid">
        {guesses.map((g, i) => (
          <div key={i} className="wordle-row">
            {g.split("").map((l, j) => (
              <span key={j} className={`wordle-cell ${l === secret[j] ? "correct" : secret.includes(l) ? "present" : "absent"}`}>{l}</span>
            ))}
          </div>
        ))}
      </div>
      {guesses[guesses.length-1] !== secret && guesses.length < 6 && (
        <div className="input-row">
          <input maxLength={5} value={current} onChange={e => setCurrent(e.target.value)} placeholder="5 letters" />
          <button onClick={submit}>Enter</button>
        </div>
      )}
      {guesses.includes(secret) && <div className="win-msg">You found it!</div>}
      {guesses.length >= 6 && !guesses.includes(secret) && <div className="game-over">Word was {secret}</div>}
    </div>
  );
};

export default Games;
