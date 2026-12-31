import React, { useState } from 'react';
import { Box, Button, FormGroup, Input, Label } from '@adminjs/design-system';
import { ActionProps, ApiClient, useNotice } from 'adminjs';

const CreateRoomForm: React.FC<ActionProps> = () => {
  const [formData, setFormData] = useState({
    code: '',
    title: '',
    subtitle: '',
    price: '',
    period: '',
    badge: '',
    second_badge: '',
    features: '',
    buttonText: '',
    isActive: true,
  });

  const [loading, setLoading] = useState(false);
  const addNotice = useNotice();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const api = new ApiClient();
      await api.resourceAction({
        resourceId: 'SubscriptionPlan',
        actionName: 'new',
        data: formData,
      });

      addNotice({
        message: 'Plan created successfully!',
        type: 'success',
      });

      window.location.href = '/admin/resources/SubscriptionPlan';
    } catch (error) {
      console.error('Error creating plan:', error);
      addNotice({
        message: 'Failed to create plan',
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box variant="white" p="xl">
      <form
        onSubmit={(e) => {
          void handleSubmit(e);
        }}
      >
        <FormGroup>
          <Label required>Plan Code</Label>
          <Input
            value={formData.code}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              setFormData({ ...formData, code: e.target.value })
            }
            required
          />
        </FormGroup>

        <FormGroup>
          <Label required>Title</Label>
          <Input
            value={formData.title}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              setFormData({ ...formData, title: e.target.value })
            }
            required
          />
        </FormGroup>

        <FormGroup>
          <Label required>Subtitle</Label>
          <Input
            value={formData.subtitle}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              setFormData({ ...formData, subtitle: e.target.value })
            }
            required
          />
        </FormGroup>

        <FormGroup>
          <Label required>Price</Label>
          <Input
            type="number"
            step="0.01"
            value={formData.price}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              setFormData({ ...formData, price: e.target.value })
            }
            required
          />
        </FormGroup>

        <FormGroup>
          <Label required>Period</Label>
          <select
            value={formData.period}
            onChange={(e) =>
              setFormData({ ...formData, period: e.target.value })
            }
            style={{ width: '100%', padding: '8px' }}
          >
            <option value="month">Monthly</option>
            <option value="year">Yearly</option>
          </select>
        </FormGroup>

        <Box display="flex" style={{ gap: '1.5rem' }}>
          <FormGroup>
            <Label>Badge</Label>
            <Input
              value={formData.badge}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setFormData({ ...formData, badge: e.target.value })
              }
            />
          </FormGroup>

          <FormGroup>
            <Label>Second Badge</Label>
            <Input
              value={formData.second_badge}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setFormData({ ...formData, second_badge: e.target.value })
              }
            />
          </FormGroup>
        </Box>

        <FormGroup>
          <Label>Features (comma-separated)</Label>
          <Input
            value={formData.features}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              setFormData({ ...formData, features: e.target.value })
            }
            placeholder="Feature 1, Feature 2, Feature 3"
          />
        </FormGroup>

        <FormGroup>
          <Label required>Button Text</Label>
          <Input
            value={formData.buttonText}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              setFormData({ ...formData, buttonText: e.target.value })
            }
            required
          />
        </FormGroup>

        <Button type="submit" disabled={loading} variant="outlined">
          {loading ? 'Creating...' : 'Create Plan'}
        </Button>
      </form>
    </Box>
  );
};

export default CreateRoomForm;
