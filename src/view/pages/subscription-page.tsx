import React, { useState, useEffect } from 'react';
import { SubscriptionForm } from '../components/SubscriptionForm.js';

interface Plan {
  id: string;
  code: string;
  name: string;
  description: string;
  priceMonthly: number;
  priceYearly: number;
  features: Record<string, number | string>;
}

const SubscriptionPage: React.FC = () => {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void fetchPlans();
  }, []);

  const fetchPlans = async () => {
    try {
      const response = await fetch('/api/v1/plans');
      const data = (await response.json()) as Plan[];
      setPlans(data);
    } catch (error) {
      console.error('Error fetching plans:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSuccess = () => {
    alert('Subscription created successfully!');
  };

  if (loading) {
    return <div>Loading plans...</div>;
  }

  return (
    <>
      <style>{`
        .subscription-form { max-width: 1200px; margin: 0 auto; padding: 20px; }
        .billing-toggle { display: flex; gap: 10px; margin-bottom: 30px; justify-content: center; }
        .billing-toggle button { padding: 10px 20px; border: 2px solid #ddd; background: white; cursor: pointer; border-radius: 5px; }
        .billing-toggle button.active { background: #007bff; color: white; border-color: #007bff; }
        .plans-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 20px; margin-bottom: 30px; }
        .plan-card { border: 2px solid #ddd; border-radius: 10px; padding: 20px; cursor: pointer; transition: all 0.3s ease; }
        .plan-card:hover { border-color: #007bff; box-shadow: 0 4px 12px rgba(0,123,255,0.15); }
        .plan-card.selected { border-color: #007bff; background: #f8f9ff; }
        .plan-card h3 { margin: 0 0 10px 0; color: #333; }
        .plan-card p { color: #666; margin-bottom: 15px; }
        .price { font-size: 24px; font-weight: bold; color: #007bff; margin-bottom: 15px; }
        .price span { font-size: 14px; color: #666; }
        .features { list-style: none; padding: 0; margin: 0; }
        .features li { padding: 5px 0; border-bottom: 1px solid #eee; }
        .subscribe-btn { display: block; width: 200px; margin: 0 auto; padding: 15px 30px; background: #007bff; color: white; border: none; border-radius: 5px; font-size: 16px; cursor: pointer; }
        .subscribe-btn:disabled { background: #ccc; cursor: not-allowed; }
        .subscribe-btn:hover:not(:disabled) { background: #0056b3; }
      `}</style>
      <div style={{ padding: '20px' }}>
        <h1>Subscription Plans</h1>
        <SubscriptionForm
          plans={plans}
          userId="205735aa-2bbc-452d-a856-7076ff102ace"
          onSuccess={handleSuccess}
        />
      </div>
    </>
  );
};

export default SubscriptionPage;
