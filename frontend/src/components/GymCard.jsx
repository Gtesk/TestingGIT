import React from 'react';
import { Link } from 'react-router-dom';

const GymCard = ({ gym }) => {
  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-shadow">
      <div className="h-48 bg-gray-200 flex items-center justify-center">
        {gym.images && gym.images.length > 0 ? (
          <img
            src={gym.images[0]}
            alt={gym.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <span className="text-gray-400 text-4xl">🏋️</span>
        )}
      </div>

      <div className="p-4">
        <h3 className="text-xl font-bold mb-2">{gym.name}</h3>
        <p className="text-gray-600 text-sm mb-3 line-clamp-2">
          {gym.description}
        </p>

        <div className="text-sm text-gray-500 mb-3">
          <p>{gym.address?.city}, {gym.address?.state}</p>
        </div>

        {gym.amenities && gym.amenities.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-3">
            {gym.amenities.slice(0, 3).map((amenity, index) => (
              <span
                key={index}
                className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded"
              >
                {amenity}
              </span>
            ))}
          </div>
        )}

        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <span className="text-yellow-500">⭐</span>
            <span className="ml-1 text-sm">
              {gym.rating || 'No reviews'}
              {gym.totalReviews > 0 && ` (${gym.totalReviews})`}
            </span>
          </div>

          <Link
            to={`/gym/${gym._id}`}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            View Details
          </Link>
        </div>
      </div>
    </div>
  );
};

export default GymCard;
