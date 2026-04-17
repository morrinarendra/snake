import React, { useState, useEffect, useRef, useCallback } from 'react';

const TRACKS = [
  { id: 1, title: 'SYS.WAV_01', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3', duration: '6:12' },
  { id: 2, title: 'MEM_CORRUPT_02', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3', duration: '7:05' },
  { id: 3, title: 'PRTCL_BREACH_03', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3', duration: '5:44' },
];

const GRID_SIZE = 20;
const INITIAL_SNAKE = [[10, 10]];
const INITIAL_DIRECTION = [0, -1];
const BASE_SPEED = 120;

function useInterval(callback: () => void, delay: number | null) {
  const savedCallback = useRef(callback);

  useEffect(() => {
    savedCallback.current = callback;
  }, [callback]);

  useEffect(() => {
    if (delay !== null) {
      const id = setInterval(() => savedCallback.current(), delay);
      return () => clearInterval(id);
    }
  }, [delay]);
}

function MusicPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [isMuted, setIsMuted] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  const currentTrack = TRACKS[currentTrackIndex];

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play().catch(e => console.error("Playback blocked:", e));
      }
      setIsPlaying(!isPlaying);
    }
  };

  const nextTrack = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
    setIsPlaying(true);
  };

  const prevTrack = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
    setIsPlaying(true);
  };

  useEffect(() => {
    if (audioRef.current && isPlaying) {
      audioRef.current.play().catch(e => {
        console.error("Auto-play blocked:", e);
        setIsPlaying(false);
      });
    }
  }, [currentTrackIndex]);

  return (
    <div className="flex flex-col h-full w-[450px] border-r-4 border-[#ff00ff] bg-[#020005]/80 relative z-20">
      
      <div className="p-8 pb-6 flex-1">
        <div className="mb-10 border-l-[10px] border-[#00ffff] pl-4 box-glitch">
          <h2 className="text-[64px] font-normal uppercase leading-[0.8] text-[#ff00ff] glitch" data-text="A-V_NODE">A-V_NODE</h2>
          <span className="text-[#00ffff] text-xl tracking-widest block mt-2 text-shadow-cyan tear-effect">STATUS: ONLINE</span>
        </div>

        <ul className="list-none flex flex-col gap-4 mt-12 overflow-y-auto max-h-[300px] pr-4">
          {TRACKS.map((track, idx) => (
            <li 
              key={track.id} 
              className={`py-3 px-4 border-2 border-dashed flex justify-between items-center cursor-pointer transition-all ${idx === currentTrackIndex ? 'border-[#00ffff] text-[#00ffff] bg-[#00ffff]/10' : 'border-[#444] text-[#888] hover:border-[#ff00ff] hover:text-[#ff00ff]'}`}
              onClick={() => {
                setCurrentTrackIndex(idx);
                setIsPlaying(true);
              }}
            >
              <span className="text-2xl font-normal tracking-wide">{idx === currentTrackIndex ? '> ' : ''}{track.title}</span>
              <span className="text-xl opacity-70">[{track.duration}]</span>
            </li>
          ))}
        </ul>

        {/* Audio Visualizer / Static block */}
        <div className="mt-12 relative w-full h-[150px] border-4 border-[#ff00ff] bg-[#000] flex flex-col items-center justify-end overflow-hidden box-glitch p-2">
           {isPlaying && (
             <div className="absolute inset-0 noise-bg opacity-30 mix-blend-screen" />
           )}
           <div className="flex items-end justify-between w-full h-full gap-1 z-10 opacity-80">
             {[...Array(16)].map((_, i) => (
                <div 
                  key={i} 
                  className="flex-1 bg-[#00ffff]" 
                  style={{ 
                    height: isPlaying ? `${Math.random() * 90 + 10}%` : '5%',
                    animationName: isPlaying ? 'pulse' : 'none',
                    animationDuration: `${0.2 + Math.random() * 0.5}s`,
                    animationIterationCount: 'infinite',
                    animationDirection: 'alternate'
                  }} 
                />
             ))}
           </div>
           {!isPlaying && <div className="absolute inset-0 flex items-center justify-center text-[#ff00ff] text-2xl tracking-widest z-20 text-shadow-magenta animate-pulse">[ SIGNAL LOST ]</div>}
        </div>
      </div>

      <div className="mt-auto border-t-4 border-[#00ffff] p-8 flex flex-col justify-center bg-[#110011]">
        
        <div className="flex items-center gap-4 w-full mb-6">
          <button onClick={() => setIsMuted(!isMuted)} className="text-2xl text-[#00ffff] hover:text-[#ff00ff]">
            {isMuted || volume === 0 ? '[MUTED]' : '[VOL]'}
          </button>
          <input 
            type="range" 
            min="0" 
            max="1" 
            step="0.01" 
            value={isMuted ? 0 : volume}
            onChange={(e) => {
              setVolume(parseFloat(e.target.value));
              if (isMuted) setIsMuted(false);
            }}
            className="flex-1 h-3 bg-[#333] appearance-none cursor-pointer accent-[#ff00ff] border-y border-[#ff00ff]"
          />
        </div>

        <div className="flex flex-col w-full gap-4">
          <div className="flex flex-col mb-2">
            <span className="text-lg uppercase tracking-widest text-[#ff00ff] animate-flicker">EXEC: {currentTrack.title}</span>
          </div>

          <div className="flex items-center justify-between">
            <button onClick={prevTrack} className="px-4 py-2 border-2 border-[#00ffff] text-[#00ffff] hover:bg-[#00ffff] hover:text-black transition-colors text-2xl font-bold">
              {'<<'} 
            </button>
            <button 
              onClick={togglePlay} 
              className="px-6 py-2 border-2 border-[#ff00ff] text-[#ff00ff] hover:bg-[#ff00ff] hover:text-black transition-colors text-3xl font-bold box-glitch"
            >
              {isPlaying ? '||' : '>'}
            </button>
            <button onClick={nextTrack} className="px-4 py-2 border-2 border-[#00ffff] text-[#00ffff] hover:bg-[#00ffff] hover:text-black transition-colors text-2xl font-bold">
              {'>>'}
            </button>
          </div>
        </div>
      </div>
      <audio ref={audioRef} src={currentTrack.url} onEnded={nextTrack} className="hidden" />
    </div>
  );
}

function generateFood(currentSnake: number[][]): number[] {
  let newFood: number[];
  while (true) {
    newFood = [
      Math.floor(Math.random() * GRID_SIZE),
      Math.floor(Math.random() * GRID_SIZE)
    ];
    if (!currentSnake.some(segment => segment[0] === newFood[0] && segment[1] === newFood[1])) {
      break;
    }
  }
  return newFood;
}

function SnakeGame() {
  const [snake, setSnake] = useState<number[][]>(INITIAL_SNAKE);
  const [direction, setDirection] = useState<number[]>(INITIAL_DIRECTION);
  const [nextDirection, setNextDirection] = useState<number[]>(INITIAL_DIRECTION);
  const [food, setFood] = useState<number[]>([5, 5]);
  const [isGameOver, setIsGameOver] = useState<boolean>(false);
  const [isPaused, setIsPaused] = useState<boolean>(true);
  const [score, setScore] = useState<number>(0);
  const [highScore, setHighScore] = useState<number>(0);
  const [speed, setSpeed] = useState<number>(BASE_SPEED);

  useEffect(() => {
    const savedHighScore = localStorage.getItem('snakeHighScoreGlitch');
    if (savedHighScore) {
      setHighScore(parseInt(savedHighScore, 10));
    }
    setFood(generateFood(INITIAL_SNAKE));
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }

      if (e.key === ' ' || e.key === 'Enter') {
        if (isGameOver) {
          resetGame();
        } else {
          setIsPaused(p => !p);
        }
        return;
      }

      if (isPaused || isGameOver) return;

      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          if (direction[1] !== 1) setNextDirection([0, -1]);
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          if (direction[1] !== -1) setNextDirection([0, 1]);
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          if (direction[0] !== 1) setNextDirection([-1, 0]);
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          if (direction[0] !== -1) setNextDirection([1, 0]);
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [direction, isPaused, isGameOver]);

  const gameLoop = useCallback(() => {
    if (isPaused || isGameOver) return;

    setSnake(prevSnake => {
      const head = prevSnake[0];
      const newHead = [head[0] + nextDirection[0], head[1] + nextDirection[1]];
      setDirection(nextDirection);

      if (
        newHead[0] < 0 ||
        newHead[0] >= GRID_SIZE ||
        newHead[1] < 0 ||
        newHead[1] >= GRID_SIZE
      ) {
        handleGameOver();
        return prevSnake;
      }

      if (prevSnake.some(segment => segment[0] === newHead[0] && segment[1] === newHead[1])) {
        handleGameOver();
        return prevSnake;
      }

      const newSnake = [newHead, ...prevSnake];

      if (newHead[0] === food[0] && newHead[1] === food[1]) {
        setScore(s => s + 10);
        setFood(generateFood(newSnake));
        setSpeed(s => Math.max(s * 0.95, 40));
      } else {
        newSnake.pop(); 
      }

      return newSnake;
    });
  }, [nextDirection, food, isPaused, isGameOver]);

  useInterval(gameLoop, !isPaused && !isGameOver ? speed : null);

  const handleGameOver = () => {
    setIsGameOver(true);
    if (score > highScore) {
      setHighScore(score);
      localStorage.setItem('snakeHighScoreGlitch', score.toString());
    }
  };

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setNextDirection(INITIAL_DIRECTION);
    setFood(generateFood(INITIAL_SNAKE));
    setIsGameOver(false);
    setIsPaused(false);
    setScore(0);
    setSpeed(BASE_SPEED);
  };

  return (
    <div className="flex-1 flex flex-col relative z-20">
      
      <div className="px-12 py-8 flex justify-between items-start border-b-4 border-[#00ffff] bg-[#001111]">
        <div className="flex flex-col tear-effect">
          <h1 className="text-[90px] font-normal leading-[0.8] tracking-widest text-[#fff] glitch" data-text="DATA_RECOVERY">
            DATA_RECOVERY
          </h1>
          <h2 className="text-[40px] text-[#00ffff] leading-none mt-2">PROTOCOL v9.9.9</h2>
        </div>
        
        <div className="flex flex-col gap-6 text-right pt-2 border-r-4 border-[#ff00ff] pr-4 box-glitch">
            <div className="text-[#00ffff] text-[28px] leading-none text-shadow-cyan">
              <span className="text-[#ff00ff] mr-4">MEM_ALLOC:</span> 
              {score.toString().padStart(6, '0')}B
            </div>
            <div className="text-[#444] text-[24px] leading-none">
              <span className="text-[#666] mr-4">MAX_ALLOC:</span> 
              {highScore.toString().padStart(6, '0')}B
            </div>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-8 w-full max-w-[1200px] mx-auto gap-12">
        
        <div className="hidden xl:flex flex-col gap-8 w-[200px]">
           <div className="border-2 border-[#ff00ff] p-4 text-[#ff00ff] box-glitch animate-flicker bg-[#110011]">
             <h3 className="text-2xl border-b-2 border-[#ff00ff] mb-2 pb-1 text-center">CONTROLS</h3>
             <ul className="text-xl space-y-2 text-center mt-4">
               <li>[W] UP</li>
               <li>[A] LEFT</li>
               <li>[S] DOWN</li>
               <li>[D] RIGHT</li>
             </ul>
             <div className="mt-6 pt-4 border-t-2 border-[#ff00ff] text-center text-[#fff]">
               [SPACE] PAUSE
             </div>
           </div>

           <div className="border-2 border-[#00ffff] p-4 text-[#00ffff] object-cover bg-black relative overflow-hidden h-[150px]">
              <div className="absolute inset-0 noise-bg opacity-50 mix-blend-screen" />
              <div className="text-2xl mb-2 z-10 relative">SYS_LOG:</div>
              <div className="text-lg opacity-80 z-10 relative tear-effect">
                {isGameOver ? 'ERR: DATA CORRUPTION' : isPaused ? 'STATUS: STANDBY' : 'STATUS: EXTRACTING...'}
              </div>
           </div>
        </div>
        
        <div 
          className="relative bg-black border-4 border-[#fff] box-glitch overflow-hidden shrink-0 tear-effect flex items-center justify-center"
          style={{
             width: `${GRID_SIZE * 25}px`,
             height: `${GRID_SIZE * 25}px`,
           }}
        >
          {/* Subtle grid logic */}
          <div className="absolute inset-0 bg-[linear-gradient(rgba(0,255,255,0.05)_2px,transparent_2px),linear-gradient(90deg,rgba(0,255,255,0.05)_2px,transparent_2px)] bg-[size:25px_25px] pointer-events-none z-0"></div>

          <div 
            className="absolute bg-[#ffffff] animate-flicker z-10"
            style={{
              width: '25px',
              height: '25px',
              left: `${food[0] * 25}px`,
              top: `${food[1] * 25}px`,
              boxShadow: '0 0 15px #fff',
            }}
          />

          {snake.map((segment, index) => {
            const isHead = index === 0;
            return (
              <div 
                key={index}
                className={`absolute z-10 ${isHead ? 'bg-[#00ffff] z-20' : 'bg-[#ff00ff]'}`}
                style={{
                  width: '25px',
                  height: '25px',
                  left: `${segment[0] * 25}px`,
                  top: `${segment[1] * 25}px`,
                  border: isHead ? '2px solid #fff' : '2px solid #020005',
                }}
              />
            )
          })}

          {(isGameOver || isPaused) && (
            <div className="absolute inset-0 bg-[#000]/90 flex flex-col items-center justify-center z-30 border-4 border-[#ff00ff] m-4">
              <div className="absolute inset-0 noise-bg opacity-30" />
              {isGameOver ? (
                <div className="z-40 flex flex-col items-center text-center">
                  <h2 className="text-[60px] text-[#ff00ff] mb-2 leading-none uppercase glitch" data-text="FATAL ERROR">FATAL ERROR</h2>
                  <p className="text-[#00ffff] mb-12 text-3xl">DATA LOSS: COMPLETE</p>
                  <button 
                    onClick={resetGame}
                    className="px-8 py-4 border-4 border-[#fff] text-[#fff] text-3xl font-bold uppercase hover:bg-[#fff] hover:text-[#000] transition-colors cursor-pointer box-glitch"
                  >
                    [ REBOOT SEQUENCE ]
                  </button>
                </div>
              ) : (
                <div className="z-40 text-center flex flex-col items-center">
                  <h2 className="text-[60px] text-[#00ffff] mb-[40px] uppercase leading-none glitch animate-flicker" data-text="AWAITING INPUT">AWAITING INPUT</h2>
                  <button 
                    onClick={() => setIsPaused(false)}
                    className="px-8 py-4 border-4 border-[#ff00ff] text-[#ff00ff] text-3xl font-bold uppercase hover:bg-[#ff00ff] hover:text-[#000] transition-colors cursor-pointer box-glitch"
                  >
                    [ INITIALIZE ]
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <>
      <div className="noise-bg" />
      <div className="flex flex-row h-full w-full bg-transparent overflow-hidden">
        <MusicPlayer />
        <SnakeGame />
      </div>
    </>
  );
}
