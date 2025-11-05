// src/services/delivery.js
import config from '../config';

const API_URL = `${config.apiBaseUrl}/admin/orders`;

const handleResponse = async (response) => {
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || data.error || 'An error occurred');
  }

  return data;
};

// ============================================
// VAYA DELIVERY MANAGEMENT
// ============================================

// Get delivery status for a specific order
// GET /admin/orders/:orderId/delivery/status
export const getDeliveryStatus = async (token, orderId) => {
  try {
    const url = `${API_URL}/${orderId}/delivery/status`;
    console.log('Fetching delivery status:', url);

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
    return await handleResponse(response);
  } catch (error) {
    console.error('Get delivery status error:', error);
    return { success: false, message: error.message };
  }
};

// Request delivery for an order
// POST /admin/orders/:orderId/delivery/request
export const requestDelivery = async (token, orderId) => {
  try {
    const url = `${API_URL}/${orderId}/delivery/request`;
    console.log('Requesting delivery:', url);

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
    return await handleResponse(response);
  } catch (error) {
    console.error('Request delivery error:', error);
    return { success: false, message: error.message };
  }
};

// Refresh all delivery statuses
// GET /admin/orders/deliveries/refresh-all
export const refreshAllDeliveries = async (token) => {
  try {
    const url = `${API_URL}/deliveries/refresh-all`;
    console.log('Refreshing all deliveries:', url);

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
    return await handleResponse(response);
  } catch (error) {
    console.error('Refresh all deliveries error:', error);
    return { success: false, message: error.message };
  }
};

// Get all delivery orders with pagination
// GET /admin/orders?deliveryMethod=delivery
export const getDeliveryOrders = async (token, params = {}) => {
  try {
    const queryParams = {
      ...params,
      deliveryMethod: 'delivery',
    };
    const queryString = new URLSearchParams(queryParams).toString();
    const url = `${API_URL}${queryString ? `?${queryString}` : ''}`;

    console.log('Fetching delivery orders:', url);

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
    return await handleResponse(response);
  } catch (error) {
    console.error('Get delivery orders error:', error);
    return { success: false, message: error.message };
  }
};
