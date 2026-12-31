import React, { useState } from 'react';

interface Plan {
  id: string;
  code: string;
  name: string;
  description: string;
  priceMonthly: number;
  priceYearly: number;
  features: Record<string, number | string>;
}

interface SubscriptionFormProps {
  plans: Plan[];
  userId: string;
  onSuccess: () => void;
}

export const SubscriptionForm: React.FC<SubscriptionFormProps> = ({
  plans,
  userId,
  onSuccess,
}) => {
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);
  const [billingCycle, setBillingCycle] = useState<'MONTHLY' | 'YEARLY'>(
    'MONTHLY',
  );
  const [loading, setLoading] = useState(false);

  const handleSubscribe = async () => {
    if (!selectedPlan) return;

    setLoading(true);
    try {
      // Create subscription
      const subscriptionResponse = await fetch('/api/v1/subscription/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          planId: selectedPlan.id,
          billingCycle,
        }),
      });

      const subscription = (await subscriptionResponse.json()) as {
        id: string;
      };

      // Create payment intent
      const amount =
        billingCycle === 'MONTHLY'
          ? selectedPlan.priceMonthly
          : selectedPlan.priceYearly;

      if (amount > 0) {
        const paymentResponse = await fetch('/api/v1/subscription/payment', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            subscriptionId: subscription.id,
            amount,
          }),
        });

        const payment = (await paymentResponse.json()) as {
          client_secret: string;
        };

        // Redirect to Stripe Checkout with actual client secret
        window.location.href = `/checkout?client_secret=${payment.client_secret}`;
      } else {
        onSuccess();
      }
    } catch (error) {
      console.error('Subscription error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="subscription-form">
      <h2>Choose Your Plan</h2>

      <div className="billing-toggle">
        <button
          className={billingCycle === 'MONTHLY' ? 'active' : ''}
          onClick={() => setBillingCycle('MONTHLY')}
        >
          Monthly
        </button>
        <button
          className={billingCycle === 'YEARLY' ? 'active' : ''}
          onClick={() => setBillingCycle('YEARLY')}
        >
          Yearly (Save 20%)
        </button>
      </div>

      <div className="plans-grid">
        {plans.map((plan) => (
          <div
            key={plan.id}
            className={`plan-card ${selectedPlan?.id === plan.id ? 'selected' : ''}`}
            onClick={() => setSelectedPlan(plan)}
          >
            <h3>{plan.name}</h3>
            <p>{plan.description}</p>
            <div className="price">
              $
              {billingCycle === 'MONTHLY'
                ? plan.priceMonthly
                : plan.priceYearly}
              <span>/{billingCycle === 'MONTHLY' ? 'month' : 'year'}</span>
            </div>
            <ul className="features">
              {Object.entries(plan.features).map(
                ([key, value]: [string, number | string]) => (
                  <li key={key}>
                    {key}: {value === -1 ? 'Unlimited' : String(value)}
                  </li>
                ),
              )}
            </ul>
          </div>
        ))}
      </div>

      <button
        onClick={() => void handleSubscribe()}
        disabled={!selectedPlan || loading}
        className="subscribe-btn"
      >
        {loading ? 'Processing...' : 'Subscribe Now'}
      </button>
    </div>
  );
};
