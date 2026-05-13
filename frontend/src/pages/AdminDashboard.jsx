import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Card, Button, Badge } from '../components/UI';
import apiClient from '../services/api';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Users, TrendingUp, DollarSign, AlertCircle } from 'lucide-react';

export const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [userPagination, setUserPagination] = useState(null);
  const [pendingRequests, setPendingRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);

  useEffect(() => {
    const fetchAdminData = async () => {
      try {
        setLoadError(null);
        const [statsRes, usersRes, requestsRes] = await Promise.all([
          apiClient.get('/admin/dashboard'),
          apiClient.get('/admin/users?limit=50'),
          apiClient.get('/admin/requests/pending'),
        ]);

        setStats(statsRes.data?.data ?? null);
        setUsers(usersRes.data?.data?.users ?? []);
        setUserPagination(usersRes.data?.data?.pagination ?? null);
        setPendingRequests(requestsRes.data?.data?.requests ?? []);
      } catch (error) {
        console.error('Failed to fetch admin data:', error);
        const status = error.response?.status;
        const msg = error.response?.data?.message || error.message;
        if (status === 403) {
          setLoadError({
            title: 'Admin access required',
            body: 'Your account is signed in but is not linked in the admins table. Open a terminal in the backend folder and run: npm run create-admin — then log in with the printed email (or username admin) and password.',
          });
        } else {
          setLoadError({
            title: 'Could not load admin data',
            body: msg || 'Check that the API server is running and the database is set up.',
          });
        }
      } finally {
        setLoading(false);
      }
    };

    fetchAdminData();
  }, []);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  if (loadError) {
    return (
      <div className="min-h-screen p-6 flex items-center justify-center">
        <Card className="max-w-lg w-full">
          <div className="flex items-start gap-3 mb-4">
            <AlertCircle className="text-yellow-400 shrink-0" size={28} />
            <div>
              <h1 className="text-xl font-bold text-white mb-2">{loadError.title}</h1>
              <p className="text-gray-400 text-sm leading-relaxed">{loadError.body}</p>
            </div>
          </div>
          <Link to="/dashboard">
            <Button variant="primary" className="w-full">
              Back to dashboard
            </Button>
          </Link>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-6 bg-gradient-dark">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="text-4xl font-bold gradient-text mb-2">Admin Dashboard</h1>
          <p className="text-gray-400">Platform management and analytics</p>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 20 }} transition={{ delay: 0.1 }}>
            <Card>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">Total Users</p>
                  <p className="text-3xl font-bold">{stats?.totalUsers ?? 0}</p>
                </div>
                <Users className="text-purple-400" size={32} />
              </div>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 20 }} transition={{ delay: 0.2 }}>
            <Card>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">Active Today</p>
                  <p className="text-3xl font-bold">{stats?.active?.activeToday || 0}</p>
                </div>
                <TrendingUp className="text-green-400" size={32} />
              </div>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 20 }} transition={{ delay: 0.3 }}>
            <Card>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">Total Deposits</p>
                  <p className="text-3xl font-bold">₱{Number(stats?.revenue?.totalDeposits ?? 0).toFixed(0)}</p>
                </div>
                <DollarSign className="text-green-400" size={32} />
              </div>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 20 }} transition={{ delay: 0.4 }}>
            <Card>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">Pending Requests</p>
                  <p className="text-3xl font-bold text-yellow-400">{pendingRequests?.length || 0}</p>
                </div>
                <AlertCircle className="text-yellow-400" size={32} />
              </div>
            </Card>
          </motion.div>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <Card>
            <h2 className="text-xl font-bold mb-4 gradient-text">User Growth</h2>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={stats?.userGrowth || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#444" />
                <XAxis dataKey="date" stroke="#888" />
                <YAxis stroke="#888" />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="total" stroke="#8b5cf6" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </Card>

          <Card>
            <h2 className="text-xl font-bold mb-4 gradient-text">Revenue</h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={[{ name: 'Revenue', value: Number(stats?.revenue?.totalDeposits ?? 0) }]}>
                <CartesianGrid strokeDasharray="3 3" stroke="#444" />
                <XAxis dataKey="name" stroke="#888" />
                <YAxis stroke="#888" />
                <Tooltip />
                <Bar dataKey="value" fill="#8b5cf6" />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </div>

        {/* Registered users */}
        <Card className="mb-8">
          <h2 className="text-xl font-bold mb-2 gradient-text">Registered users</h2>
          <p className="text-gray-400 text-sm mb-4">
            {userPagination != null
              ? `Showing ${users.length} of ${userPagination.total} user(s) — page ${userPagination.page} of ${Math.max(
                  userPagination.pages,
                  1
                )}`
              : null}
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-purple-500/30">
                <tr>
                  <th className="text-left py-2 px-4 text-gray-300">ID</th>
                  <th className="text-left py-2 px-4 text-gray-300">Username</th>
                  <th className="text-left py-2 px-4 text-gray-300">Email</th>
                  <th className="text-left py-2 px-4 text-gray-300">VIP</th>
                  <th className="text-left py-2 px-4 text-gray-300">Status</th>
                  <th className="text-left py-2 px-4 text-gray-300">Joined</th>
                </tr>
              </thead>
              <tbody>
                {users.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 px-4 text-center text-gray-400">
                      No users returned. If you just registered accounts, confirm they exist in the MySQL{' '}
                      <code className="text-purple-300">users</code> table and that the API is using the same database
                      as in <code className="text-purple-300">backend/.env</code>.
                    </td>
                  </tr>
                ) : (
                  users.map((u) => (
                    <motion.tr
                      key={u.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="border-b border-purple-500/10 hover:bg-purple-500/5"
                    >
                      <td className="py-3 px-4 font-mono text-gray-300">{u.id}</td>
                      <td className="py-3 px-4 font-semibold">{u.username}</td>
                      <td className="py-3 px-4 text-gray-300">{u.email}</td>
                      <td className="py-3 px-4">
                        <Badge variant="primary">{String(u.vip_level ?? '—').toUpperCase()}</Badge>
                      </td>
                      <td className="py-3 px-4">
                        <Badge
                          variant={
                            u.status === 'active' ? 'success' : u.status === 'suspended' ? 'warning' : 'danger'
                          }
                        >
                          {String(u.status ?? 'unknown').toUpperCase()}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-gray-400">
                        {u.created_at ? new Date(u.created_at).toLocaleString() : '—'}
                      </td>
                    </motion.tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Pending Requests */}
        <Card>
          <h2 className="text-xl font-bold mb-4 gradient-text">Pending Requests</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-purple-500/30">
                <tr>
                  <th className="text-left py-2 px-4 text-gray-300">Type</th>
                  <th className="text-left py-2 px-4 text-gray-300">User ID</th>
                  <th className="text-left py-2 px-4 text-gray-300">Amount</th>
                  <th className="text-left py-2 px-4 text-gray-300">Date</th>
                  <th className="text-left py-2 px-4 text-gray-300">Action</th>
                </tr>
              </thead>
              <tbody>
                {pendingRequests?.length ? (
                  pendingRequests.map((request, idx) => (
                    <motion.tr
                      key={idx}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="border-b border-purple-500/10 hover:bg-purple-500/5"
                    >
                      <td className="py-3 px-4">
                        <Badge variant={request.type === 'deposit' ? 'success' : 'danger'}>
                          {request.type?.toUpperCase()}
                        </Badge>
                      </td>
                      <td className="py-3 px-4">{request.user_id}</td>
                      <td className="py-3 px-4 font-semibold">₱{Number(request.amount ?? 0).toFixed(2)}</td>
                      <td className="py-3 px-4 text-gray-400">
                        {new Date(request.created_at).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex gap-2">
                          <Button variant="primary" size="sm">
                            Approve
                          </Button>
                          <Button variant="ghost" size="sm">
                            Reject
                          </Button>
                        </div>
                      </td>
                    </motion.tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="py-6 px-4 text-center text-gray-400">
                      No pending deposit or withdrawal requests.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
};
