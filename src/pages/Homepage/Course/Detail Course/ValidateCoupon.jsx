import React, { useState } from 'react';
import { FaCheckCircle, FaTimesCircle } from 'react-icons/fa';
import { validateCoupon as validateCouponAPI } from '../../../../utils/api/management/coupon';

const ValidateCoupon = ({ onCouponApplied }) => {
  const [couponCode, setCouponCode] = useState('');
  const [couponStatus, setCouponStatus] = useState(null);
  const [couponMessage, setCouponMessage] = useState('');
  const [couponData, setCouponData] = useState(null);
  const [isValidating, setIsValidating] = useState(false);



  const validateCoupon = async () => {
    if (!couponCode.trim()) return;
    
    setIsValidating(true);
    setCouponData(null);
    
    try {
      // Use real backend API
      const response = await validateCouponAPI(couponCode.trim().toUpperCase());
      
      if (response && response.data) {
        const couponData = response.data;
        
        const formattedData = {
          name: couponData.name,
          discount_value: parseInt(couponData.discount_value) || 0,
          discount_type: couponData.type,
          end_date: couponData.end_date,
          code: couponData.code
        };
        
        setCouponStatus('valid');
        setCouponMessage(response.message || 'Kupon berhasil digunakan!');
        setCouponData(formattedData);
        
        if (onCouponApplied) {
          onCouponApplied(formattedData);
        }
      } else {
        setCouponStatus('invalid');
        setCouponMessage('Kupon tidak valid atau sudah tidak berlaku');
      }
    } catch (error) {
      console.error('Error validating coupon:', error);
      
      // Handle different error responses from backend
      if (error.response && error.response.data) {
        setCouponStatus('invalid');
        setCouponMessage(error.response.data.message || 'Kupon tidak valid atau sudah tidak berlaku');
      } else {
        setCouponStatus('error');
        setCouponMessage('Terjadi kesalahan saat memvalidasi kupon');
      }
    } finally {
      setIsValidating(false);
    }
  };

  return (
    <div className="w-full">
      <form 
        onSubmit={(e) => {
          e.preventDefault();
          validateCoupon();
        }}
        className="flex flex-col gap-2 w-full"
      >
        <div className="flex gap-2 w-full">
          <input
            type="text"
            value={couponCode}
            onChange={(e) => setCouponCode(e.target.value)}
            placeholder="Masukkan Kode Kupon"
            className="flex-1 lg:max-w-[200px] border border-gray-300 rounded px-3 h-11 focus:outline-none focus:ring-2 focus:ring-pink-400"
            disabled={isValidating}
          />
          <button
            type="submit"
            disabled={isValidating}
            className="bg-pink-600 text-white px-5 h-11 rounded hover:bg-pink-700 disabled:opacity-50 whitespace-nowrap flex items-center justify-center font-bold"
          >
            {isValidating ? 'Memvalidasi...' : 'Terapkan'}
          </button>
        </div>
      </form>

      {couponStatus && (
        <div className={`mt-2 p-3 rounded ${couponStatus === 'valid' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
          <div className="flex items-center gap-2">
            {couponStatus === 'valid' ? (
              <FaCheckCircle className="text-green-600" />
            ) : (
              <FaTimesCircle className="text-red-600" />
            )}
            <span>{couponMessage}</span>
          </div>
          
          {couponStatus === 'valid' && couponData && (
            <div className="mt-2 text-sm">
              <p className="font-semibold">{couponData.name}</p>
              <p>Diskon: {couponData.discount_type === 'percentage' 
                ? `${couponData.discount_value}%` 
                : `Rp ${couponData.discount_value.toLocaleString('id-ID')}`}
              </p>
              <p>Berlaku hingga: {new Date(couponData.end_date).toLocaleDateString('id-ID', {
                day: 'numeric',
                month: 'long',
                year: 'numeric'
              })}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ValidateCoupon;