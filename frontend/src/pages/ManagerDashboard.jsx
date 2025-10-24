import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import * as gymService from '../services/gymService';
import * as sessionService from '../services/sessionService';
import { geocodeAddress } from '../utils/geocoding';

const ManagerDashboard = () => {
  const { user } = useAuth();
  const [gyms, setGyms] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('gyms');
  const [showGymForm, setShowGymForm] = useState(false);
  const [showSessionForm, setShowSessionForm] = useState(false);
  const [editingGym, setEditingGym] = useState(null);

  const [gymFormData, setGymFormData] = useState({
    name: '',
    description: '',
    address: {
      street: '',
      city: '',
      state: '',
      zipCode: '',
      country: 'USA'
    },
    amenities: ''
  });

  const [sessionFormData, setSessionFormData] = useState({
    gymId: '',
    title: '',
    description: '',
    date: '',
    startTime: '',
    endTime: '',
    creditsCost: 1,
    capacity: 10,
    sessionType: 'group',
    instructor: ''
  });

  useEffect(() => {
    loadManagerData();
  }, []);

  const loadManagerData = async () => {
    try {
      const gymsData = await gymService.getManagerGyms();
      setGyms(gymsData.gyms);

      if (gymsData.gyms.length > 0) {
        const allSessions = await Promise.all(
          gymsData.gyms.map(gym => sessionService.getSessions(gym._id))
        );
        const flatSessions = allSessions.flatMap(data => data.sessions);
        setSessions(flatSessions);
      }
    } catch (error) {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleGymFormChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith('address.')) {
      const addressField = name.split('.')[1];
      setGymFormData({
        ...gymFormData,
        address: {
          ...gymFormData.address,
          [addressField]: value
        }
      });
    } else {
      setGymFormData({ ...gymFormData, [name]: value });
    }
  };

  const handleSubmitGym = async (e) => {
    e.preventDefault();

    try {
      // Geocode the address
      const fullAddress = `${gymFormData.address.street}, ${gymFormData.address.city}, ${gymFormData.address.state} ${gymFormData.address.zipCode}`;
      const location = await geocodeAddress(fullAddress);

      const gymData = {
        ...gymFormData,
        address: {
          ...gymFormData.address,
          fullAddress: location.displayName
        },
        location: {
          type: 'Point',
          coordinates: [location.longitude, location.latitude]
        },
        amenities: gymFormData.amenities.split(',').map(a => a.trim()).filter(a => a)
      };

      if (editingGym) {
        await gymService.updateGym(editingGym._id, gymData);
        toast.success('Gym updated successfully');
      } else {
        await gymService.createGym(gymData);
        toast.success('Gym created successfully');
      }

      setShowGymForm(false);
      setEditingGym(null);
      resetGymForm();
      loadManagerData();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to save gym');
    }
  };

  const handleEditGym = (gym) => {
    setEditingGym(gym);
    setGymFormData({
      name: gym.name,
      description: gym.description,
      address: gym.address || {
        street: '',
        city: '',
        state: '',
        zipCode: '',
        country: 'USA'
      },
      amenities: gym.amenities ? gym.amenities.join(', ') : ''
    });
    setShowGymForm(true);
  };

  const handleDeleteGym = async (gymId) => {
    if (!window.confirm('Are you sure you want to delete this gym?')) return;

    try {
      await gymService.deleteGym(gymId);
      toast.success('Gym deleted successfully');
      loadManagerData();
    } catch (error) {
      toast.error('Failed to delete gym');
    }
  };

  const resetGymForm = () => {
    setGymFormData({
      name: '',
      description: '',
      address: {
        street: '',
        city: '',
        state: '',
        zipCode: '',
        country: 'USA'
      },
      amenities: ''
    });
  };

  const handleSessionFormChange = (e) => {
    const { name, value } = e.target;
    setSessionFormData({ ...sessionFormData, [name]: value });
  };

  const handleSubmitSession = async (e) => {
    e.preventDefault();

    try {
      await sessionService.createSession(sessionFormData);
      toast.success('Session created successfully');
      setShowSessionForm(false);
      setSessionFormData({
        gymId: '',
        title: '',
        description: '',
        date: '',
        startTime: '',
        endTime: '',
        creditsCost: 1,
        capacity: 10,
        sessionType: 'group',
        instructor: ''
      });
      loadManagerData();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to create session');
    }
  };

  const handleDeleteSession = async (sessionId) => {
    if (!window.confirm('Are you sure you want to delete this session?')) return;

    try {
      await sessionService.deleteSession(sessionId);
      toast.success('Session deleted successfully');
      loadManagerData();
    } catch (error) {
      toast.error('Failed to delete session');
    }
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
        <h1 className="text-3xl font-bold mb-2">Manager Dashboard</h1>
        <p className="text-gray-600">Welcome, {user.name}!</p>
        <div className="mt-4 flex gap-4">
          <div className="bg-blue-100 text-blue-800 px-4 py-2 rounded">
            <span className="font-semibold">{gyms.length}</span> Gyms
          </div>
          <div className="bg-green-100 text-green-800 px-4 py-2 rounded">
            <span className="font-semibold">{sessions.length}</span> Sessions
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="mb-6">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => setActiveTab('gyms')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'gyms'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              My Gyms
            </button>
            <button
              onClick={() => setActiveTab('sessions')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'sessions'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Sessions
            </button>
          </nav>
        </div>
      </div>

      {/* Gyms Tab */}
      {activeTab === 'gyms' && (
        <div>
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold">My Gyms</h2>
            <button
              onClick={() => {
                setShowGymForm(true);
                setEditingGym(null);
                resetGymForm();
              }}
              className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700"
            >
              + Add New Gym
            </button>
          </div>

          {showGymForm && (
            <div className="bg-white rounded-lg shadow-md p-6 mb-6">
              <h3 className="text-xl font-bold mb-4">
                {editingGym ? 'Edit Gym' : 'Add New Gym'}
              </h3>
              <form onSubmit={handleSubmitGym}>
                <div className="grid md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Gym Name</label>
                    <input
                      type="text"
                      name="name"
                      value={gymFormData.name}
                      onChange={handleGymFormChange}
                      required
                      className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Street Address</label>
                    <input
                      type="text"
                      name="address.street"
                      value={gymFormData.address.street}
                      onChange={handleGymFormChange}
                      required
                      className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">City</label>
                    <input
                      type="text"
                      name="address.city"
                      value={gymFormData.address.city}
                      onChange={handleGymFormChange}
                      required
                      className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">State</label>
                    <input
                      type="text"
                      name="address.state"
                      value={gymFormData.address.state}
                      onChange={handleGymFormChange}
                      required
                      className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Zip Code</label>
                    <input
                      type="text"
                      name="address.zipCode"
                      value={gymFormData.address.zipCode}
                      onChange={handleGymFormChange}
                      required
                      className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Amenities (comma separated)
                    </label>
                    <input
                      type="text"
                      name="amenities"
                      value={gymFormData.amenities}
                      onChange={handleGymFormChange}
                      placeholder="WiFi, Showers, Parking"
                      className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-2">Description</label>
                  <textarea
                    name="description"
                    value={gymFormData.description}
                    onChange={handleGymFormChange}
                    required
                    rows="3"
                    className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700"
                  >
                    {editingGym ? 'Update Gym' : 'Create Gym'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowGymForm(false);
                      setEditingGym(null);
                      resetGymForm();
                    }}
                    className="bg-gray-300 text-gray-700 px-6 py-2 rounded hover:bg-gray-400"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          {gyms.length > 0 ? (
            <div className="grid md:grid-cols-2 gap-6">
              {gyms.map((gym) => (
                <div key={gym._id} className="bg-white rounded-lg shadow-md p-6">
                  <h3 className="text-xl font-bold mb-2">{gym.name}</h3>
                  <p className="text-gray-600 mb-3">{gym.description}</p>
                  <p className="text-sm text-gray-500 mb-4">
                    {gym.address?.city}, {gym.address?.state}
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEditGym(gym)}
                      className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeleteGym(gym._id)}
                      className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-lg shadow-md p-8 text-center">
              <p className="text-gray-600 mb-4">You haven't added any gyms yet.</p>
              <button
                onClick={() => setShowGymForm(true)}
                className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700"
              >
                Add Your First Gym
              </button>
            </div>
          )}
        </div>
      )}

      {/* Sessions Tab */}
      {activeTab === 'sessions' && (
        <div>
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold">Sessions</h2>
            <button
              onClick={() => setShowSessionForm(true)}
              disabled={gyms.length === 0}
              className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              + Add New Session
            </button>
          </div>

          {gyms.length === 0 && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
              <p className="text-yellow-800">
                You need to add a gym before creating sessions.
              </p>
            </div>
          )}

          {showSessionForm && (
            <div className="bg-white rounded-lg shadow-md p-6 mb-6">
              <h3 className="text-xl font-bold mb-4">Add New Session</h3>
              <form onSubmit={handleSubmitSession}>
                <div className="grid md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Select Gym</label>
                    <select
                      name="gymId"
                      value={sessionFormData.gymId}
                      onChange={handleSessionFormChange}
                      required
                      className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Choose a gym...</option>
                      {gyms.map((gym) => (
                        <option key={gym._id} value={gym._id}>
                          {gym.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Session Title</label>
                    <input
                      type="text"
                      name="title"
                      value={sessionFormData.title}
                      onChange={handleSessionFormChange}
                      required
                      className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Date</label>
                    <input
                      type="date"
                      name="date"
                      value={sessionFormData.date}
                      onChange={handleSessionFormChange}
                      required
                      className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Session Type</label>
                    <select
                      name="sessionType"
                      value={sessionFormData.sessionType}
                      onChange={handleSessionFormChange}
                      className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="group">Group</option>
                      <option value="personal">Personal</option>
                      <option value="open-gym">Open Gym</option>
                      <option value="class">Class</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Start Time</label>
                    <input
                      type="time"
                      name="startTime"
                      value={sessionFormData.startTime}
                      onChange={handleSessionFormChange}
                      required
                      className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">End Time</label>
                    <input
                      type="time"
                      name="endTime"
                      value={sessionFormData.endTime}
                      onChange={handleSessionFormChange}
                      required
                      className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Credits Cost</label>
                    <input
                      type="number"
                      name="creditsCost"
                      value={sessionFormData.creditsCost}
                      onChange={handleSessionFormChange}
                      min="1"
                      required
                      className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Capacity</label>
                    <input
                      type="number"
                      name="capacity"
                      value={sessionFormData.capacity}
                      onChange={handleSessionFormChange}
                      min="1"
                      required
                      className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Instructor (optional)
                    </label>
                    <input
                      type="text"
                      name="instructor"
                      value={sessionFormData.instructor}
                      onChange={handleSessionFormChange}
                      className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-2">
                    Description (optional)
                  </label>
                  <textarea
                    name="description"
                    value={sessionFormData.description}
                    onChange={handleSessionFormChange}
                    rows="2"
                    className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700"
                  >
                    Create Session
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowSessionForm(false)}
                    className="bg-gray-300 text-gray-700 px-6 py-2 rounded hover:bg-gray-400"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          {sessions.length > 0 ? (
            <div className="space-y-4">
              {sessions.map((session) => (
                <div key={session._id} className="bg-white rounded-lg shadow-md p-6">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <h3 className="text-xl font-bold mb-2">{session.title}</h3>
                      <p className="text-gray-600 mb-3">{session.description}</p>
                      <div className="grid md:grid-cols-2 gap-2 text-sm text-gray-600">
                        <p>
                          📅 {new Date(session.date).toLocaleDateString()}
                        </p>
                        <p>
                          🕐 {session.startTime} - {session.endTime}
                        </p>
                        <p>💳 {session.creditsCost} credits</p>
                        <p>
                          👥 {session.availableSlots}/{session.capacity} available
                        </p>
                        <p>Type: {session.sessionType}</p>
                        {session.instructor && <p>Instructor: {session.instructor}</p>}
                      </div>
                    </div>
                    <button
                      onClick={() => handleDeleteSession(session._id)}
                      className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-lg shadow-md p-8 text-center">
              <p className="text-gray-600">No sessions created yet.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ManagerDashboard;
