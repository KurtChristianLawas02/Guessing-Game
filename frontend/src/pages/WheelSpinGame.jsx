import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card, Button, Badge } from '../components/UI';
import apiClient from '../services/api';
import { joinGame, placeBet, onRoundCompleted, onBetWon } from '../services/socket';
import { Volume2, VolumeX, RotateCcw } from 'lucide-react';

export const WheelSpinGame = () => {
  const segments = [
    { id: 0, multiplier: 1, color: 'bg-red-500' },
    { id: 1, multiplier: 2, color: 'bg-blue-500' },
    { id: 2, multiplier: 3, color: 'bg-green-500' },
    { id: 3, multiplier: 2.5, color: 'bg-yellow-500' },
    { id: 4, multiplier: 4, color: 'bg-purple-500' },
    { id: 5, multiplier: 1.5, color: 'bg-pink-500' },
    { id: 6, multiplier: 3.5, color: 'bg-indigo-500' },
    { id: 7, multiplier: 2, color: 'bg-cyan-500' },
  ];

  const [betAmount, setBetAmount] = useState(100);
  const [gameState, setGameState] = useState('idle'); // idle, spinning, result
  const [result, setResult] = useState(null);
  const [winAmount, setWinAmount] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [countdownSeconds, setCountdownSeconds] = useState(2);
  const [isSpinning, setIsSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);

  useEffect(() => {
    if (gameState === 'spinning' && countdownSeconds > 0) {
      const timer = setTimeout(() => setCountdownSeconds(countdownSeconds - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdownSeconds, gameState]);

  const handleSpin = async () => {
    if (betAmount <= 0 || isSpinning) return;

    try {
      setGameState('spinning');
      setCountdownSeconds(2);
      setIsSpinning(true);

      const response = await apiClient.get('/games/4/round');
      const roundId = response.data.data.id;

      placeBet({
        gameId: 4,
        roundId,
        amount: betAmount,
        prediction: 'spin',
      });

      // Simulate server completing the round after countdown
      setTimeout(() => {
        const randomSegment = Math.floor(Math.random() * segments.length);
        const segment = segments[randomSegment];
        const finalRotation = 360 * 5 + (randomSegment * (360 / segments.length));
        
        setRotation(finalRotation);
        setResult(segment);
        setWinAmount(betAmount * segment.multiplier);
        setGameState('result');
        setIsSpinning(false);
      }, countdownSeconds * 1000);
    } catch (error) {
      console.error('Failed to spin:', error);
      setGameState('idle');
      setIsSpinning(false);
    }
  };

  const handlePlayAgain = () => {
    setGameState('idle');
    setResult(null);
    setWinAmount(0);
    setRotation(0);
  };

  return (
    <div className="min-h-screen p-6 flex items-center justify-center">
      <Card className="max-w-2xl w-full">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold gradient-text">Wheel Spin</h1>
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className="text-gray-400 hover:text-white transition-colors"
          >
            {soundEnabled ? <Volume2 size={24} /> : <VolumeX size={24} />}
          </button>
        </div>

        {/* Game Display */}
        <div className="bg-opacity-5 bg-purple-500 rounded-lg p-8 mb-8 text-center">
          {gameState === 'idle' || gameState === 'spinning' ? (
            <div className="flex flex-col items-center justify-center">
              {/* Wheel */}
              <div className="mb-8 relative">
                {/* Pointer */}
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-8 border-r-8 border-t-8 border-l-transparent border-r-transparent border-t-yellow-400 z-10"></div>
                
                {/* Wheel */}
                <motion.div
                  animate={{ rotate: isSpinning ? rotation : 0 }}
                  transition={{ duration: countdownSeconds, ease: 'easeOut' }}
                  className="w-48 h-48 rounded-full shadow-lg flex items-center justify-center bg-gradient-to-br from-purple-600 to-purple-900 overflow-hidden"
                >
                  <div className="grid grid-cols-2 gap-0 w-full h-full rounded-full overflow-hidden">
                    {segments.map((seg, idx) => (
                      <div
                        key={idx}
                        className={`flex items-center justify-center font-bold text-white ${seg.color} opacity-80`}
                        style={{
                          gridColumn: idx % 2 === 0 ? 1 : 2,
                          gridRow: Math.floor(idx / 2) + 1,
                        }}
                      >
                        {seg.multiplier}x
                      </div>
                    ))}
                  </div>
                </motion.div>
              </div>

              {gameState === 'spinning' && (
                <h2 className="text-2xl font-bold text-yellow-400">
                  Countdown: {countdownSeconds}s
                </h2>
              )}
            </div>
          ) : null}

          {gameState === 'result' && (
            <div>
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="text-6xl mb-4 p-4 rounded-lg bg-green-500"
              >
                ⭐
              </motion.div>
              <h2 className="text-2xl font-bold mb-4">🎉 You won!</h2>
              <p className="text-3xl font-bold text-green-400 mb-4">+₱{winAmount.toFixed(2)}</p>
              <p className="text-gray-300">Multiplier: {result.multiplier}x</p>
            </div>
          )}
        </div>

        {/* Controls */}
        {gameState === 'idle' && (
          <div>
            <h3 className="text-lg font-semibold mb-4">Place your bet to spin the wheel</h3>

            {/* Bet Amount */}
            <div className="mb-8">
              <label className="block text-sm font-medium text-gray-300 mb-2">Bet Amount (₱)</label>
              <input
                type="number"
                value={betAmount}
                onChange={(e) => setBetAmount(Math.max(0, parseInt(e.target.value) || 0))}
                className="w-full bg-purple-500/20 border border-purple-500/50 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-purple-400"
                min="5"
                max="5000"
              />
              <p className="text-xs text-gray-400 mt-1">Min: ₱5 | Max: ₱5,000</p>
            </div>

            {/* Spin Button */}
            <Button
              onClick={handleSpin}
              disabled={betAmount <= 0}
              className="w-full text-lg py-3"
            >
              🎡 Spin the Wheel
            </Button>
          </div>
        )}

        {/* Result Screen */}
        {gameState === 'result' && (
          <div className="text-center">
            <Button onClick={handlePlayAgain} className="w-full flex items-center justify-center gap-2">
              <RotateCcw size={18} />
              Spin Again
            </Button>
          </div>
        )}
      </Card>
    </div>
  );
};
