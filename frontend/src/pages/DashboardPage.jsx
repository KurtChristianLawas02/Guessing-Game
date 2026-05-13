import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import apiClient from '../services/api';
import { Card, Button, Badge } from '../components/UI';
import { Wallet, TrendingUp, Trophy, Zap, Gamepad2, LogOut } from 'lucide-react';

const money = (n) => `₱${Number(n ?? 0).toFixed(2)}`;

const pathForGame = (g) => {
  if (!g) return null;
  if (Number(g.id) === 1 || g.slug === 'color-prediction' || String(g.name || '').toLowerCase().includes('color')) {
    return '/games/color-prediction';
  }
  if (Number(g.id) === 2 || g.slug === 'number-draw' || String(g.name || '').toLowerCase().includes('number')) {
    return '/games/number-draw';
  }
  if (Number(g.id) === 3 || g.slug === 'card-match' || String(g.name || '').toLowerCase().includes('card')) {
    return '/games/card-match';
  }
  if (Number(g.id) === 4 || g.slug === 'wheel-spin' || String(g.name || '').toLowerCase().includes('wheel')) {
    return '/games/wheel-spin';
  }
  return null;
};

const DEFAULT_FEATURED = [
  { id: 1, name: 'Color Prediction', description: 'Pick a color and win', path: '/games/color-prediction' },
  { id: null, name: 'Number Draw', description: 'Coming soon', path: null },
  { id: null, name: 'Card Match', description: 'Coming soon', path: null },
  { id: null, name: 'Wheel Spin', description: 'Coming soon', path: null },
];

export const DashboardPage = () => {
  const { user, logout } = useAuth();
  const [walletData, setWalletData] = useState(null);
  const [historyData, setHistoryData] = useState(null);
  const [gamesFromApi, setGamesFromApi] = useState(null);
  const [banner, setBanner] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setBanner(null);

      const walletP = apiClient.get('/user/wallet').then(
        (r) => ({ ok: true, data: r.data?.data }),
        (e) => ({ ok: false, err: e })
      );
      const historyP = apiClient.get('/user/game-history?limit=5').then(
        (r) => ({ ok: true, data: r.data?.data }),
        (e) => ({ ok: false, err: e })
      );
      const gamesP = apiClient.get('/games').then(
        (r) => ({ ok: true, data: r.data?.data }),
        (e) => ({ ok: false, err: e })
      );

      const [wRes, hRes, gRes] = await Promise.all([walletP, historyP, gamesP]);

      if (cancelled) return;

      if (wRes.ok) {
        setWalletData(wRes.data);
      } else {
        setWalletData({ balance: 0, totalWinnings: 0, totalLosses: 0, bonusBalance: 0 });
        const msg = wRes.err?.response?.data?.message || wRes.err?.message;
        setBanner((b) => b || `Wallet could not be loaded (${msg || 'error'}). Showing ₱0 until it is fixed.`);
      }

      if (hRes.ok) {
        setHistoryData(hRes.data);
      } else {
        setHistoryData({ bets: [], pagination: { total: 0 } });
        const msg = hRes.err?.response?.data?.message || hRes.err?.message;
        setBanner((b) => b || `Game history unavailable (${msg || 'error'}).`);
      }

      if (gRes.ok && Array.isArray(gRes.data)) {
        setGamesFromApi(gRes.data);
      } else {
        setGamesFromApi([]);
      }

      setLoading(false);
    };

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const featuredGames = useMemo(() => {
    if (gamesFromApi && gamesFromApi.length > 0) {
      return gamesFromApi.map((g) => ({
        id: g.id,
        name: g.name,
        description: g.description || 'Play now',
        path: pathForGame(g),
      }));
    }
    return DEFAULT_FEATURED;
  }, [gamesFromApi]);

  const bets = historyData?.bets ?? [];
  const balance = walletData?.balance ?? 0;
  const wins = walletData?.totalWinnings ?? 0;
  const losses = walletData?.totalLosses ?? 0;
  const wagered = Number(wins) + Number(losses);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-7xl mx-auto">
        <nav className="flex flex-wrap items-center justify-between gap-4 mb-8 pb-4 border-b border-purple-500/20">
          <div className="flex flex-wrap items-center gap-4">
            <Link to="/dashboard" className="text-white font-semibold flex items-center gap-2">
              <Gamepad2 size={20} className="text-purple-400" />
              My dashboard
            </Link>
            <Link
              to="/games/color-prediction"
              className="text-purple-300 hover:text-white text-sm font-medium underline-offset-2 hover:underline"
            >
              Color prediction
            </Link>
            {user?.isAdmin && (
              <Link
                to="/admin"
                className="text-purple-300 hover:text-white text-sm font-medium underline-offset-2 hover:underline"
              >
                Admin
              </Link>
            )}
          </div>
          <button
            type="button"
            onClick={() => logout()}
            className="flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-colors"
          >
            <LogOut size={16} />
            Log out
          </button>
        </nav>

        {banner && (
          <div className="mb-6 rounded-lg border border-yellow-500/40 bg-yellow-500/10 px-4 py-3 text-sm text-yellow-100">
            {banner}
          </div>
        )}

        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="text-4xl font-bold gradient-text mb-2">Welcome back, {user?.username || 'player'}!</h1>
          <p className="text-gray-400">
            VIP:{' '}
            <Badge variant="primary">{String(user?.vipLevel ?? 'bronze').toUpperCase()}</Badge>
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 20 }} transition={{ delay: 0.1 }}>
            <Card className="flex items-center">
              <div className="p-3 bg-purple-500/20 rounded-lg mr-4">
                <Wallet className="text-purple-400" size={24} />
              </div>
              <div>
                <p className="text-gray-400 text-sm">Balance</p>
                <p className="text-2xl font-bold">{money(balance)}</p>
              </div>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 20 }} transition={{ delay: 0.2 }}>
            <Card className="flex items-center">
              <div className="p-3 bg-green-500/20 rounded-lg mr-4">
                <TrendingUp className="text-green-400" size={24} />
              </div>
              <div>
                <p className="text-gray-400 text-sm">Winnings</p>
                <p className="text-2xl font-bold">{money(wins)}</p>
              </div>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 20 }} transition={{ delay: 0.3 }}>
            <Card className="flex items-center">
              <div className="p-3 bg-red-500/20 rounded-lg mr-4">
                <Zap className="text-red-400" size={24} />
              </div>
              <div>
                <p className="text-gray-400 text-sm">Total wagered</p>
                <p className="text-2xl font-bold">{money(wagered)}</p>
              </div>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 20 }} transition={{ delay: 0.4 }}>
            <Card className="flex items-center">
              <div className="p-3 bg-yellow-500/20 rounded-lg mr-4">
                <Trophy className="text-yellow-400" size={24} />
              </div>
              <div>
                <p className="text-gray-400 text-sm">Recent bets</p>
                <p className="text-2xl font-bold">{bets.length}</p>
              </div>
            </Card>
          </motion.div>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 20 }} transition={{ delay: 0.5 }}>
          <Card className="mb-8">
            <h2 className="text-2xl font-bold mb-6 gradient-text">Play games</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {featuredGames.map((game) => (
                <motion.div
                  key={game.id ?? game.name}
                  whileHover={{ scale: 1.02 }}
                  className="bg-opacity-10 bg-purple-500 p-4 rounded-lg border border-purple-500/20"
                >
                  <h3 className="font-bold mb-1">{game.name}</h3>
                  <p className="text-gray-400 text-sm mb-4">{game.description}</p>
                  {game.path ? (
                    <Link to={game.path} className="block">
                      <Button variant="secondary" size="sm" className="w-full">
                        Play now
                      </Button>
                    </Link>
                  ) : (
                    <Button variant="ghost" size="sm" className="w-full opacity-50 cursor-not-allowed" disabled>
                      Coming soon
                    </Button>
                  )}
                </motion.div>
              ))}
            </div>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 20 }} transition={{ delay: 0.55 }}>
          <Card>
            <h2 className="text-xl font-bold mb-4 gradient-text">Recent game activity</h2>
            {bets.length === 0 ? (
              <p className="text-gray-400 text-sm">
                No bets yet. Open <strong>Color prediction</strong> above and place your first bet.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="border-b border-purple-500/30">
                    <tr>
                      <th className="text-left py-2 px-3 text-gray-300">Game</th>
                      <th className="text-left py-2 px-3 text-gray-300">Amount</th>
                      <th className="text-left py-2 px-3 text-gray-300">Result</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bets.map((b) => (
                      <tr key={b.id} className="border-b border-purple-500/10">
                        <td className="py-2 px-3">{b.game_name || 'Game'}</td>
                        <td className="py-2 px-3">{money(b.amount)}</td>
                        <td className="py-2 px-3">
                          <Badge variant={b.result === 'won' ? 'success' : b.result === 'lost' ? 'danger' : 'warning'}>
                            {String(b.result || '—').toUpperCase()}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </motion.div>
      </div>
    </div>
  );
};
