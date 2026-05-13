import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card, Button, Badge } from '../components/UI';
import apiClient from '../services/api';
import { joinGame, placeBet, onRoundCompleted, onBetWon } from '../services/socket';
import { Volume2, VolumeX, RotateCcw } from 'lucide-react';

export const ColorPredictionGame = () => {
  const colors = ['red', 'green', 'blue', 'purple', 'orange', 'yellow'];
  const [betAmount, setBetAmount] = useState(100);
  const [selectedColor, setSelectedColor] = useState(null);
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
    if (!selectedColor || betAmount <= 0) return;

    try {
      setGameState('spinning');
      setCountdownSeconds(2);

      const response = await apiClient.get('/games/1/round');
      const roundId = response.data.data.id;

      placeBet({
        gameId: 1,
        roundId,
        amount: betAmount,
        prediction: selectedColor,
      });

      // Simulate server completing the round after countdown
      setTimeout(() => {
        const randomColor = colors[Math.floor(Math.random() * colors.length)];
        const isWin = randomColor === selectedColor;
        setResult(randomColor);
        setWinAmount(isWin ? betAmount * 1.95 : 0);
        setGameState('result');
      }, countdownSeconds * 1000);
    } catch (error) {
      console.error('Failed to place bet:', error);
      setGameState('idle');
    }
  };

  const handlePlayAgain = () => {
    setGameState('idle');
    setSelectedColor(null);
    setResult(null);
    setWinAmount(0);
  };

  const colorClasses = {
    red: 'bg-red-500',
    green: 'bg-green-500',
    blue: 'bg-blue-500',
    purple: 'bg-purple-500',
    orange: 'bg-orange-500',
    yellow: 'bg-yellow-500',
  };

  return (
    <div className="min-h-screen p-6 flex items-center justify-center">
      <Card className="max-w-2xl w-full">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold gradient-text">Color Prediction</h1>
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
              🎯
            </motion.div>
          )}

          {gameState === 'idle' && (
            <div className="text-6xl mb-4">🎨</div>
          )}

          {gameState === 'result' && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className={`text-6xl mb-4 p-4 rounded-lg ${colorClasses[result]}`}
            >
              ⭐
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

        {/* Color Selection */}
        {gameState === 'idle' && (
          <div>
            <h3 className="text-lg font-semibold mb-4">Select a Color</h3>
            <div className="grid grid-cols-3 gap-4 mb-8">
              {colors.map((color) => (
                <motion.button
                  key={color}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setSelectedColor(color)}
                  className={`h-20 rounded-lg transition-all transform ${colorClasses[color]} ${
                    selectedColor === color ? 'ring-4 ring-white scale-110' : 'opacity-60 hover:opacity-100'
                  }`}
                />
              ))}
            </div>

            {/* Bet Amount */}
            <div className="mb-8">
              <label className="block text-sm font-medium text-gray-300 mb-2">Bet Amount (₱)</label>
              <input
                type="number"
                value={betAmount}
                onChange={(e) => setBetAmount(Math.max(10, Math.min(10000, Number(e.target.value))))}
                min="10"
                max="10000"
                className="w-full px-4 py-3 bg-opacity-10 bg-purple-500 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
              <p className="text-sm text-gray-400 mt-2">Potential Win: ₱{(betAmount * 1.95).toFixed(2)}</p>
            </div>

            {/* Place Bet Button */}
            <Button
              variant="primary"
              size="lg"
              className="w-full"
              onClick={handlePlaceBet}
              disabled={!selectedColor || betAmount <= 0}
            >
              Place Bet - ₱{betAmount}
            </Button>
          </div>
        )}

        {gameState === 'result' && (
          <Button
            variant="primary"
            size="lg"
            className="w-full flex items-center justify-center"
            onClick={handlePlayAgain}
          >
            <RotateCcw size={20} className="mr-2" /> Play Again
          </Button>
        )}
      </Card>
    </div>
  );
};
