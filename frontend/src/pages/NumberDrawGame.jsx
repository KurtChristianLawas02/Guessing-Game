import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card, Button, Badge } from '../components/UI';
import apiClient from '../services/api';
import { joinGame, placeBet, onRoundCompleted, onBetWon } from '../services/socket';
import { Volume2, VolumeX, RotateCcw } from 'lucide-react';

export const NumberDrawGame = () => {
  const [betAmount, setBetAmount] = useState(100);
  const [selectedNumber, setSelectedNumber] = useState(null);
  const [gameState, setGameState] = useState('idle'); // idle, spinning, result
  const [result, setResult] = useState(null);
  const [winAmount, setWinAmount] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [countdownSeconds, setCountdownSeconds] = useState(2);

  useEffect(() => {
    if (gameState === 'spinning' && countdownSeconds > 0) {
      const timer = setTimeout(() => setCountdownSeconds(countdownSeconds - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdownSeconds, gameState]);

  const handlePlaceBet = async () => {
    if (selectedNumber === null || betAmount <= 0) return;

    try {
      setGameState('spinning');
      setCountdownSeconds(2);

      const response = await apiClient.get('/games/2/round');
      const roundId = response.data.data.id;

      placeBet({
        gameId: 2,
        roundId,
        amount: betAmount,
        prediction: selectedNumber.toString(),
      });

      // Simulate server completing the round after countdown
      setTimeout(() => {
        const randomNumber = Math.floor(Math.random() * 100);
        const isWin = randomNumber === selectedNumber;
        setResult(randomNumber);
        setWinAmount(isWin ? betAmount * 9.5 : 0);
        setGameState('result');
      }, countdownSeconds * 1000);
    } catch (error) {
      console.error('Failed to place bet:', error);
      setGameState('idle');
    }
  };

  const handlePlayAgain = () => {
    setGameState('idle');
    setSelectedNumber(null);
    setResult(null);
    setWinAmount(0);
  };

  return (
    <div className="min-h-screen p-6 flex items-center justify-center">
      <Card className="max-w-2xl w-full">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold gradient-text">Number Draw</h1>
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className="text-gray-400 hover:text-white transition-colors"
          >
            {soundEnabled ? <Volume2 size={24} /> : <VolumeX size={24} />}
          </button>
        </div>

        {/* Game Display */}
        <div className="bg-opacity-5 bg-purple-500 rounded-lg p-8 mb-8 text-center">
          {gameState === 'spinning' && (
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 2, repeat: Infinity }}
              className="text-6xl mb-4"
            >
              🎰
            </motion.div>
          )}

          {gameState === 'idle' && (
            <div className="text-6xl mb-4">🔢</div>
          )}

          {gameState === 'result' && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="text-6xl mb-4 p-4 rounded-lg bg-blue-500"
            >
              {result}
            </motion.div>
          )}

          {gameState === 'spinning' && (
            <h2 className="text-2xl font-bold text-yellow-400">
              Countdown: {countdownSeconds}s
            </h2>
          )}

          {gameState === 'result' && (
            <div>
              <h2 className="text-2xl font-bold mb-4">
                {winAmount > 0 ? '🎉 You Won!' : '😢 Better Luck Next Time'}
              </h2>
              {winAmount > 0 && (
                <p className="text-3xl font-bold text-green-400 mb-4">+₱{winAmount.toFixed(2)}</p>
              )}
            </div>
          )}
        </div>

        {/* Number Selection */}
        {gameState === 'idle' && (
          <div>
            <h3 className="text-lg font-semibold mb-4">Pick a number (0-99)</h3>
            <div className="grid grid-cols-5 gap-2 mb-8 max-h-64 overflow-y-auto">
              {Array.from({ length: 100 }, (_, i) => (
                <motion.button
                  key={i}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setSelectedNumber(i)}
                  className={`h-12 rounded-lg transition-all transform font-semibold ${
                    selectedNumber === i
                      ? 'bg-blue-500 ring-4 ring-white scale-110'
                      : 'bg-purple-500/30 hover:bg-purple-500/50'
                  }`}
                >
                  {i}
                </motion.button>
              ))}
            </div>

            {/* Bet Amount */}
            <div className="mb-8">
              <label className="block text-sm font-medium text-gray-300 mb-2">Bet Amount (₱)</label>
              <input
                type="number"
                value={betAmount}
                onChange={(e) => setBetAmount(Math.max(0, parseInt(e.target.value) || 0))}
                className="w-full bg-purple-500/20 border border-purple-500/50 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-purple-400"
                min="10"
                max="10000"
              />
              <p className="text-xs text-gray-400 mt-1">Min: ₱10 | Max: ₱10,000</p>
            </div>

            {/* Place Bet Button */}
            <Button
              onClick={handlePlaceBet}
              disabled={selectedNumber === null || betAmount <= 0}
              className="w-full"
            >
              Place Bet
            </Button>
          </div>
        )}

        {/* Result Screen */}
        {gameState === 'result' && (
          <div className="text-center">
            <p className="text-gray-300 mb-4">
              You picked: <strong>{selectedNumber}</strong> | Result: <strong>{result}</strong>
            </p>
            <Button onClick={handlePlayAgain} className="w-full flex items-center justify-center gap-2">
              <RotateCcw size={18} />
              Play Again
            </Button>
          </div>
        )}
      </Card>
    </div>
  );
};
