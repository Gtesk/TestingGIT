import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { useAuth } from '../context/AuthContext';
import * as reservationService from '../services/reservationService';
import * as creditService from '../services/creditService';
import CreditPurchase from '../components/CreditPurchase';

const UserDashboard = () => {
  const { user, updateCredits } = useAuth();
  const [reservations, setReservations] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('reservations');

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const [reservationsData, transactionsData] = await Promise.all([
        reservationService.getUserReservations(),
        creditService.getTransactionHistory()
      ]);
      setReservations(reservationsData.reservations);
      setTransactions(transactionsData.transactions);
    } catch (error) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelReservation = async (reservationId) => {
    if (!window.confirm('Are you sure you want to cancel this reservation?')) {
      return;
    }

    try {
      const result = await reservationService.cancelReservation(reservationId);
      toast.success(`Reservation cancelled. ${result.refundedCredits} credits refunded.`);
      updateCredits(result.currentCredits);
      loadDashboardData();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to cancel reservation');
    }
  };

  const handleCreditPurchase = () => {
    loadDashboardData();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-8">
        <h1 className="text-3xl font-bold mb-2">Welcome, {user.name}!</h1>
        <div className="flex items-center space-x-4">
          <div className="bg-blue-100 text-blue-800 px-6 py-3 rounded-lg">
            <span className="text-sm font-medium">Available Credits</span>
            <div className="text-3xl font-bold">{user.credits}</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="mb-6">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => setActiveTab('reservations')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'reservations'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              My Reservations
            </button>
            <button
              onClick={() => setActiveTab('credits')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'credits'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Purchase Credits
            </button>
            <button
              onClick={() => setActiveTab('transactions')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'transactions'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Transaction History
            </button>
          </nav>
        </div>
      </div>

      {/* Reservations Tab */}
      {activeTab === 'reservations' && (
        <div>
          <h2 className="text-2xl font-bold mb-6">My Reservations</h2>
          {reservations.length > 0 ? (
            <div className="space-y-4">
              {reservations.map((reservation) => (
                <div
                  key={reservation._id}
                  className="bg-white rounded-lg shadow-md p-6"
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <h3 className="text-xl font-bold mb-2">
                        {reservation.sessionId?.title}
                      </h3>
                      <p className="text-gray-600 mb-2">
                        {reservation.gymId?.name}
                      </p>
                      <div className="space-y-1 text-sm text-gray-600">
                        <p>📅 {format(new Date(reservation.sessionId?.date), 'MMMM d, yyyy')}</p>
                        <p>🕐 {reservation.sessionId?.startTime} - {reservation.sessionId?.endTime}</p>
                        <p>💳 {reservation.creditsUsed} credits</p>
                        <p>
                          Status:{' '}
                          <span
                            className={`font-semibold ${
                              reservation.status === 'confirmed'
                                ? 'text-green-600'
                                : reservation.status === 'cancelled'
                                ? 'text-red-600'
                                : 'text-gray-600'
                            }`}
                          >
                            {reservation.status.toUpperCase()}
                          </span>
                        </p>
                      </div>
                    </div>

                    {reservation.status === 'confirmed' && (
                      <button
                        onClick={() => handleCancelReservation(reservation._id)}
                        className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-lg shadow-md p-8 text-center">
              <p className="text-gray-600 mb-4">You have no reservations yet.</p>
              <a href="/" className="text-blue-600 hover:text-blue-800 font-medium">
                Browse gyms and book a session →
              </a>
            </div>
          )}
        </div>
      )}

      {/* Credits Tab */}
      {activeTab === 'credits' && (
        <CreditPurchase onSuccess={handleCreditPurchase} />
      )}

      {/* Transactions Tab */}
      {activeTab === 'transactions' && (
        <div>
          <h2 className="text-2xl font-bold mb-6">Transaction History</h2>
          {transactions.length > 0 ? (
            <div className="bg-white rounded-lg shadow-md overflow-hidden">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Type
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Description
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Credits
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Amount
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {transactions.map((transaction) => (
                    <tr key={transaction._id}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {format(new Date(transaction.createdAt), 'MMM d, yyyy')}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            transaction.type === 'purchase'
                              ? 'bg-green-100 text-green-800'
                              : transaction.type === 'refund'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {transaction.type}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">
                        {transaction.description}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        {transaction.type === 'spend' ? '-' : '+'}
                        {transaction.credits}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {transaction.amount
                          ? `$${(transaction.amount / 100).toFixed(2)}`
                          : '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="bg-white rounded-lg shadow-md p-8 text-center">
              <p className="text-gray-600">No transactions yet.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default UserDashboard;
