import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import * as gymService from '../services/gymService';
import * as sessionService from '../services/sessionService';
import { geocodeAddress, getCurrentLocation } from '../utils/geocoding';
import GymCard from '../components/GymCard';
import MapView from '../components/MapView';

const Home = () => {
  const [gyms, setGyms] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchAddress, setSearchAddress] = useState('');
  const [mapCenter, setMapCenter] = useState([40.7128, -74.0060]); // Default: New York
  const [showMap, setShowMap] = useState(true);

  useEffect(() => {
    loadGymsAndSessions();
    requestLocation();
  }, []);

  const requestLocation = async () => {
    try {
      const location = await getCurrentLocation();
      setMapCenter([location.latitude, location.longitude]);
      loadNearbyGyms(location.latitude, location.longitude);
    } catch (error) {
      console.log('Location access denied, using default location');
    }
  };

  const loadGymsAndSessions = async () => {
    try {
      const [gymsData, sessionsData] = await Promise.all([
        gymService.getGyms(),
        sessionService.getSessions()
      ]);
      setGyms(gymsData.gyms);
      setSessions(sessionsData.sessions);
    } catch (error) {
      toast.error('Failed to load gyms');
    } finally {
      setLoading(false);
    }
  };

  const loadNearbyGyms = async (latitude, longitude) => {
    try {
      const data = await gymService.getNearbyGyms(latitude, longitude);
      setGyms(data.gyms);
    } catch (error) {
      console.error('Failed to load nearby gyms:', error);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchAddress.trim()) return;

    setLoading(true);
    try {
      const location = await geocodeAddress(searchAddress);
      setMapCenter([location.latitude, location.longitude]);
      await loadNearbyGyms(location.latitude, location.longitude);
      toast.success(`Found gyms near ${location.displayName}`);
    } catch (error) {
      toast.error('Address not found. Please try another address.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-xl">Loading gyms...</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Hero Section */}
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-gray-800 mb-4">
          Find Your Perfect Gym Session
        </h1>
        <p className="text-xl text-gray-600 mb-6">
          No monthly commitments. Pay per session with credits.
        </p>

        {/* Search Bar */}
        <form onSubmit={handleSearch} className="max-w-2xl mx-auto">
          <div className="flex gap-2">
            <input
              type="text"
              value={searchAddress}
              onChange={(e) => setSearchAddress(e.target.value)}
              placeholder="Enter your address or city..."
              className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
            <button
              type="submit"
              className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 font-semibold"
            >
              Search
            </button>
          </div>
        </form>
      </div>

      {/* View Toggle */}
      <div className="flex justify-center mb-6">
        <div className="bg-gray-200 rounded-lg p-1 inline-flex">
          <button
            onClick={() => setShowMap(false)}
            className={`px-6 py-2 rounded-md font-semibold transition-all ${
              !showMap ? 'bg-white shadow-md' : 'text-gray-600'
            }`}
          >
            List View
          </button>
          <button
            onClick={() => setShowMap(true)}
            className={`px-6 py-2 rounded-md font-semibold transition-all ${
              showMap ? 'bg-white shadow-md' : 'text-gray-600'
            }`}
          >
            Map View
          </button>
        </div>
      </div>

      {/* Map View */}
      {showMap && gyms.length > 0 && (
        <div className="mb-8">
          <div className="h-96 rounded-lg overflow-hidden shadow-lg">
            <MapView gyms={gyms} center={mapCenter} />
          </div>
        </div>
      )}

      {/* Gyms Grid */}
      <div>
        <h2 className="text-2xl font-bold mb-4">
          {gyms.length} Gyms Available
        </h2>
        {gyms.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {gyms.map((gym) => (
              <GymCard key={gym._id} gym={gym} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-xl text-gray-600">
              No gyms found in this area. Try searching a different location.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;
