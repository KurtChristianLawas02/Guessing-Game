import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card, Button, Badge } from '../components/UI';
import apiClient from '../services/api';
import { joinGame, placeBet, onRoundCompleted, onBetWon } from '../services/socket';
import { Volume2, VolumeX, RotateCcw } from 'lucide-react';

export const CardMatchGame = () => {
  const cards = ['♠️', '♣️', '♥️', '♦️'];
  const [betAmount, setBetAmount] = useState(100);
  const [selectedCard, setSelectedCard] = useState(null);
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
    if (selectedCard === null || betAmount <= 0) return;

    try {
      setGameState('spinning');
      setCountdownSeconds(2);

      const response = await apiClient.get('/games/3/round');
      const roundId = response.data.data.id;

      placeBet({
        gameId: 3,
        roundId,
        amount: betAmount,
        prediction: cards[selectedCard],
      });

      // Simulate server completing the round after countdown
      setTimeout(() => {
        const randomCard = Math.floor(Math.random() * cards.length);
        const isWin = randomCard === selectedCard;
        setResult(randomCard);
        setWinAmount(isWin ? betAmount * 1.9 : 0);
        setGameState('result');
      }, countdownSeconds * 1000);
    } catch (error) {
      console.error('Failed to place bet:', error);
      setGameState('idle');
    }
  };

  const handlePlayAgain = () => {
    setGameState('idle');
    setSelectedCard(null);
    setResult(null);
    setWinAmount(0);
  };

  const cardEmojis = {
    0: '♠️',
    1: '♣️',
    2: '♥️',
    3: '♦️',
  };

  const cardLabels = {
    0: 'Spades',
    1: 'Clubs',
    2: 'Hearts',
    3: 'Diamonds',
  };

  return (
    <div className="min-h-screen p-6 flex items-center justify-center">
      <Card className="max-w-2xl w-full">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold gradient-text">Card Match</h1>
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
              🎴
            </motion.div>
          )}

          {gameState === 'idle' && (
            <div className="text-6xl mb-4">🃏</div>
          )}

          {gameState === 'result' && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="text-6xl mb-4 p-4 rounded-lg bg-pink-500"
            >
              {cardEmojis[result]}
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

        {/* Card Selection */}
        {gameState === 'idle' && (
          <div>
            <h3 className="text-lg font-semibold mb-4">Pick a card suit</h3>
            <div className="grid grid-cols-2 gap-4 mb-8">
              {cards.map((card, idx) => (
                <motion.button
                  key={idx}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setSelectedCard(idx)}
                  className={`p-6 rounded-lg transition-all transform text-4xl font-bold ${
                    selectedCard === idx
                      ? 'bg-pink-500 ring-4 ring-white scale-105'
                      : 'bg-purple-500/30 hover:bg-purple-500/50'
                  }`}
                >
                  {card}
                  <p className="text-sm font-normal text-gray-300 mt-2">{cardLabels[idx]}</p>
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
                min="20"
                max="5000"
              />
              <p className="text-xs text-gray-400 mt-1">Min: ₱20 | Max: ₱5,000</p>
            </div>

            {/* Place Bet Button */}
            <Button
              onClick={handlePlaceBet}
              disabled={selectedCard === null || betAmount <= 0}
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
              You picked: <strong>{cardLabels[selectedCard]}</strong> | Result: <strong>{cardLabels[result]}</strong>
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
