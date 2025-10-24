import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import * as gymService from '../services/gymService';
import * as sessionService from '../services/sessionService';
import * as reservationService from '../services/reservationService';
import { useAuth } from '../context/AuthContext';
import MapView from '../components/MapView';
import SessionCard from '../components/SessionCard';

const GymDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, user, updateCredits } = useAuth();
  const [gym, setGym] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadGymDetails();
  }, [id]);

  const loadGymDetails = async () => {
    try {
      const [gymData, sessionsData] = await Promise.all([
        gymService.getGymById(id),
        sessionService.getSessions(id)
      ]);
      setGym(gymData.gym);
      setSessions(sessionsData.sessions);
    } catch (error) {
      toast.error('Failed to load gym details');
    } finally {
      setLoading(false);
    }
  };

  const handleReserve = async (session) => {
    if (!isAuthenticated) {
      toast.error('Please login to reserve a session');
      navigate('/login');
      return;
    }

    if (user.credits < session.creditsCost) {
      toast.error('Insufficient credits. Please purchase more credits.');
      navigate('/dashboard');
      return;
    }

    try {
      const result = await reservationService.createReservation(session._id);
      toast.success('Session reserved successfully!');
      updateCredits(result.remainingCredits);
      loadGymDetails(); // Reload to update available slots
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to reserve session');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  if (!gym) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Gym not found</h2>
          <button
            onClick={() => navigate('/')}
            className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Back Button */}
      <button
        onClick={() => navigate('/')}
        className="mb-4 text-blue-600 hover:text-blue-800 flex items-center"
      >
        ← Back to Gyms
      </button>

      {/* Gym Header */}
      <div className="bg-white rounded-lg shadow-lg overflow-hidden mb-8">
        <div className="h-64 bg-gray-200 flex items-center justify-center">
          {gym.images && gym.images.length > 0 ? (
            <img
              src={gym.images[0]}
              alt={gym.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <span className="text-gray-400 text-6xl">🏋️</span>
          )}
        </div>

        <div className="p-6">
          <h1 className="text-3xl font-bold mb-4">{gym.name}</h1>
          <p className="text-gray-600 mb-4">{gym.description}</p>

          <div className="grid md:grid-cols-2 gap-6 mb-6">
            <div>
              <h3 className="font-semibold mb-2">Address:</h3>
              <p className="text-gray-600">
                {gym.address?.street && `${gym.address.street}, `}
                {gym.address?.city}, {gym.address?.state} {gym.address?.zipCode}
              </p>
            </div>

            {gym.amenities && gym.amenities.length > 0 && (
              <div>
                <h3 className="font-semibold mb-2">Amenities:</h3>
                <div className="flex flex-wrap gap-2">
                  {gym.amenities.map((amenity, index) => (
                    <span
                      key={index}
                      className="bg-blue-100 text-blue-800 text-sm px-3 py-1 rounded"
                    >
                      {amenity}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Map */}
          <div className="h-64 rounded-lg overflow-hidden">
            <MapView
              gyms={[gym]}
              center={[gym.location.coordinates[1], gym.location.coordinates[0]]}
              zoom={15}
            />
          </div>
        </div>
      </div>

      {/* Sessions */}
      <div>
        <h2 className="text-2xl font-bold mb-6">Available Sessions</h2>
        {sessions.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {sessions.map((session) => (
              <SessionCard
                key={session._id}
                session={session}
                onReserve={handleReserve}
              />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <p className="text-gray-600">No sessions available at this time.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default GymDetails;
