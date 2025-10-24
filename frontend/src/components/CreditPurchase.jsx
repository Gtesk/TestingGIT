import React, { useState, useEffect } from 'react';
import { useStripe, useElements, CardElement } from '@stripe/react-stripe-js';
import toast from 'react-hot-toast';
import * as creditService from '../services/creditService';
import { useAuth } from '../context/AuthContext';

const CreditPurchase = ({ onSuccess }) => {
  const stripe = useStripe();
  const elements = useElements();
  const { updateCredits } = useAuth();
  const [packages, setPackages] = useState({});
  const [selectedPackage, setSelectedPackage] = useState('medium');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadPackages();
  }, []);

  const loadPackages = async () => {
    try {
      const data = await creditService.getCreditPackages();
      setPackages(data.packages);
    } catch (error) {
      toast.error('Failed to load credit packages');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setLoading(true);

    try {
      const cardElement = elements.getElement(CardElement);
      const { paymentMethod, error } = await stripe.createPaymentMethod({
        type: 'card',
        card: cardElement,
      });

      if (error) {
        toast.error(error.message);
        setLoading(false);
        return;
      }

      const result = await creditService.purchaseCredits(
        selectedPackage,
        paymentMethod.id
      );

      updateCredits(result.totalCredits);
      toast.success(`Successfully purchased ${result.credits} credits!`);

      if (onSuccess) {
        onSuccess(result);
      }

      cardElement.clear();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Purchase failed');
    } finally {
      setLoading(false);
    }
  };

  const selectedPackageInfo = packages[selectedPackage];

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-2xl font-bold mb-6">Purchase Credits</h2>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {Object.entries(packages).map(([key, pkg]) => (
          <button
            key={key}
            onClick={() => setSelectedPackage(key)}
            className={`p-4 rounded-lg border-2 transition-all ${
              selectedPackage === key
                ? 'border-blue-600 bg-blue-50'
                : 'border-gray-200 hover:border-blue-300'
            }`}
          >
            <div className="text-3xl font-bold text-blue-600">
              {pkg.credits}
            </div>
            <div className="text-sm text-gray-600">Credits</div>
            <div className="text-lg font-semibold mt-2">
              ${(pkg.price / 100).toFixed(2)}
            </div>
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit}>
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Card Details
          </label>
          <div className="border border-gray-300 rounded-md p-3">
            <CardElement
              options={{
                style: {
                  base: {
                    fontSize: '16px',
                    color: '#424770',
                    '::placeholder': {
                      color: '#aab7c4',
                    },
                  },
                  invalid: {
                    color: '#9e2146',
                  },
                },
              }}
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={!stripe || loading}
          className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          {loading ? (
            'Processing...'
          ) : (
            selectedPackageInfo &&
            `Purchase ${selectedPackageInfo.credits} Credits for $${(selectedPackageInfo.price / 100).toFixed(2)}`
          )}
        </button>
      </form>

      <p className="text-xs text-gray-500 mt-4 text-center">
        Secure payment powered by Stripe. Your payment information is encrypted.
      </p>
    </div>
  );
};

export default CreditPurchase;
