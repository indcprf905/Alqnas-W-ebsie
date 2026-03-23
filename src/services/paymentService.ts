/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface PaymentRequest {
  amount: number;
  currency: 'USD';
  pay_currency: 'BTC' | 'USDT';
  order_id: string;
  order_description: string;
}

export interface PaymentResponse {
  payment_id: string;
  payment_status: string;
  pay_address: string;
  pay_amount: number;
  pay_currency: string;
}

export const createPayment = async (request: PaymentRequest): Promise<PaymentResponse | null> => {
  try {
    const response = await fetch('/api/payment', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        price_amount: request.amount,
        price_currency: 'usd',
        pay_currency: request.pay_currency.toLowerCase(),
        order_id: request.order_id,
        order_description: request.order_description,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error('Payment creation failed:', errorData);
      return null;
    }

    return await response.json();
  } catch (error) {
    console.error('Error creating payment:', error);
    return null;
  }
};

export const checkPaymentStatus = async (paymentId: string): Promise<PaymentResponse | null> => {
  try {
    const response = await fetch(`/api/payment/${paymentId}`, {
      method: 'GET',
    });

    if (!response.ok) {
      return null;
    }

    return await response.json();
  } catch (error) {
    console.error('Error checking payment status:', error);
    return null;
  }
};
