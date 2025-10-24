import React from 'react';
import { format } from 'date-fns';

const SessionCard = ({ session, onReserve, showGymInfo = false }) => {
  const sessionDate = new Date(session.date);

  return (
    <div className="bg-white rounded-lg shadow-md p-4 hover:shadow-lg transition-shadow">
      {showGymInfo && session.gymId && (
        <div className="mb-3 pb-3 border-b">
          <h4 className="font-semibold text-gray-700">{session.gymId.name}</h4>
          <p className="text-sm text-gray-500">
            {session.gymId.address?.city}, {session.gymId.address?.state}
          </p>
        </div>
      )}

      <div className="flex justify-between items-start mb-3">
        <div className="flex-1">
          <h3 className="text-lg font-bold text-gray-800">{session.title}</h3>
          <p className="text-sm text-gray-600">{session.description}</p>
        </div>
        <span className="bg-green-100 text-green-800 text-xs font-semibold px-2 py-1 rounded ml-2">
          {session.sessionType}
        </span>
      </div>

      <div className="space-y-2 text-sm text-gray-600 mb-4">
        <div className="flex items-center">
          <span className="mr-2">📅</span>
          <span>{format(sessionDate, 'MMMM d, yyyy')}</span>
        </div>
        <div className="flex items-center">
          <span className="mr-2">🕐</span>
          <span>{session.startTime} - {session.endTime}</span>
        </div>
        {session.instructor && (
          <div className="flex items-center">
            <span className="mr-2">👤</span>
            <span>Instructor: {session.instructor}</span>
          </div>
        )}
        <div className="flex items-center">
          <span className="mr-2">👥</span>
          <span>
            {session.availableSlots} / {session.capacity} spots available
          </span>
        </div>
      </div>

      <div className="flex items-center justify-between pt-3 border-t">
        <div className="text-lg font-bold text-blue-600">
          {session.creditsCost} Credits
        </div>

        {onReserve && (
          <button
            onClick={() => onReserve(session)}
            disabled={session.availableSlots === 0}
            className={`px-4 py-2 rounded font-semibold ${
              session.availableSlots === 0
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : 'bg-blue-600 text-white hover:bg-blue-700'
            }`}
          >
            {session.availableSlots === 0 ? 'Full' : 'Reserve'}
          </button>
        )}
      </div>
    </div>
  );
};

export default SessionCard;
