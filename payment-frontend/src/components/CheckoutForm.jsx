import React, { useState } from "react";
import { CardElement, useStripe, useElements } from "@stripe/react-stripe-js";
import axios from "axios";

const CheckoutForm = () => {
    const stripe = useStripe();
    const elements = useElements();
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(false);
    const [paymentSuccess, setPaymentSuccess] = useState(false);

    const handleSubmit = async (event) => {
        event.preventDefault();
        if (!stripe || !elements) {
            return;
        }

        setLoading(true);
        setError(null);

        try {
            // Request a PaymentIntent from your Spring Boot backend
            const response = await axios.post("http://localhost:8080/create-payment-intent", {
                amount: 1000, // Amount in cents (e.g., $10.00)
            });

            const { clientSecret } = response.data;

            // Confirm the payment with Stripe
            const { error: stripeError, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
                payment_method: {
                    card: elements.getElement(CardElement),
                },
            });

            if (stripeError) {
                setError(stripeError.message);
            } else if (paymentIntent.status === "succeeded") {
                setPaymentSuccess(true);
            }
        } catch (err) {
            setError(err.response?.data?.message || err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-md mx-auto p-6 bg-white rounded-lg shadow-md">
            <h2 className="text-2xl font-bold mb-4 text-gray-800">Payment Details</h2>
            <form onSubmit={handleSubmit}>
                <div className="mb-4">
                    <label className="block text-gray-700 text-sm font-bold mb-2">Card Information</label>
                    <div className="p-3 border rounded-md border-gray-300">
                        <CardElement
                            className="p-2"
                            options={{
                                style: {
                                    base: {
                                        fontSize: "16px",
                                        color: "#424770",
                                        "::placeholder": {
                                            color: "#aab7c4",
                                        },
                                    },
                                    invalid: {
                                        color: "#9e2146",
                                    },
                                },
                            }}
                        />
                    </div>
                </div>
                {error && <p className="text-red-500 mb-4">{error}</p>}
                {paymentSuccess && (
                    <p className="text-green-500 mb-4 font-bold">Payment succeeded!</p>
                )}
                <button
                    type="submit"
                    disabled={!stripe || loading}
                    className={`w-full py-2 rounded-md text-white font-bold ${loading || !stripe ? "bg-gray-400" : "bg-blue-600 hover:bg-blue-700"
                        }`}
                >
                    {loading ? "Processing..." : "Pay $10.00"}
                </button>
            </form>
        </div>
    );
};

export default CheckoutForm;
