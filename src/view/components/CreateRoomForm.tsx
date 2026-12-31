import React, { useState } from 'react';
import {
  Box,
  Button,
  FormGroup,
  Input,
  Label,
  TextArea,
} from '@adminjs/design-system';
import { ActionProps, ApiClient, useCurrentAdmin, useNotice } from 'adminjs';

const CreateRoomForm: React.FC<ActionProps> = () => {
  const [currentAdmin] = useCurrentAdmin();
  const [formData, setFormData] = useState({
    name: '',
    topic: '',
    description: '',
    privacy: '',
    roomType: '',
    capacity: '',
    focusMinutes: '',
    breakMinutes: '',
    thumbnailUrl: '',
    accessCode: '',
    isFeatured: false,
    creatorId: currentAdmin?.id,
  });

  const [loading, setLoading] = useState(false);
  const addNotice = useNotice();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const api = new ApiClient();
      const room = await api.resourceAction({
        resourceId: 'Room',
        actionName: 'new',
        data: formData,
      });

      if (!room) {
        addNotice({
          message: 'Room created unsuccessfully!',
          type: 'error',
        });
        throw new Error('Room creation failed');
      }

      addNotice({
        message: 'Room created successfully!',
        type: 'success',
      });

      window.location.href = '/admin/resources/Room';
    } catch (error) {
      console.error('Error creating room:', error);
      addNotice({
        message: 'Failed to create room',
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
          <Label required>Room Name</Label>
          <Input
            value={formData.name}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              setFormData({ ...formData, name: e.target.value })
            }
            required
          />
        </FormGroup>

        <FormGroup>
          <Label required>Topic</Label>
          <Input
            value={formData.topic}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              setFormData({ ...formData, topic: e.target.value })
            }
            required
          />
        </FormGroup>

        <FormGroup>
          <Label>Description</Label>
          <TextArea
            value={formData.description}
            onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
              setFormData({ ...formData, description: e.target.value })
            }
            style={{ width: '100%' }}
          />
        </FormGroup>

        <Box display="flex" style={{ gap: '1.5rem' }}>
          <FormGroup>
            <Label required>Privacy</Label>
            <select
              value={formData.privacy}
              onChange={(e) =>
                setFormData({ ...formData, privacy: e.target.value })
              }
              style={{ width: '100%', padding: '8px' }}
            >
              <option value="PUBLIC">Public</option>
              <option value="PRIVATE">Private</option>
            </select>
          </FormGroup>

          <FormGroup>
            <Label required>Room Type</Label>
            <select
              value={formData.roomType}
              onChange={(e) =>
                setFormData({ ...formData, roomType: e.target.value })
              }
              style={{ width: '100%', padding: '8px' }}
            >
              <option value="SOLO_STUDY">Solo Study</option>
              <option value="OPEN_STUDY">Open Study</option>
              <option value="GROUP_STUDY">Group Study</option>
              <option value="POMODORO">Pomodoro</option>
            </select>
          </FormGroup>
        </Box>

        <Box display="flex" style={{ gap: '1.5rem' }}>
          <FormGroup>
            <Label required>Capacity</Label>
            <Input
              type="number"
              min="1"
              value={formData.capacity}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setFormData({ ...formData, capacity: e.target.value })
              }
              required
            />
          </FormGroup>

          <FormGroup>
            <Label required>Focus Minutes</Label>
            <Input
              type="number"
              min="1"
              value={formData.focusMinutes}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setFormData({ ...formData, focusMinutes: e.target.value })
              }
              required
            />
          </FormGroup>

          <FormGroup>
            <Label>Break Minutes</Label>
            <Input
              type="number"
              min="0"
              value={formData.breakMinutes}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setFormData({ ...formData, breakMinutes: e.target.value })
              }
            />
          </FormGroup>
        </Box>

        <FormGroup>
          <Label>Thumbnail URL</Label>
          <Input
            type="url"
            value={formData.thumbnailUrl}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              setFormData({ ...formData, thumbnailUrl: e.target.value })
            }
          />
        </FormGroup>

        <FormGroup>
          <Label>Access Code (for private rooms)</Label>
          <Input
            value={formData.accessCode}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              setFormData({ ...formData, accessCode: e.target.value })
            }
          />
        </FormGroup>

        <FormGroup>
          <Label>
            <input
              type="checkbox"
              checked={formData.isFeatured}
              onChange={(e) =>
                setFormData({ ...formData, isFeatured: e.target.checked })
              }
              style={{ marginRight: '8px' }}
            />
            Featured Room
          </Label>
        </FormGroup>

        <Button type="submit" disabled={loading} variant="outlined">
          {loading ? 'Creating...' : 'Create Room'}
        </Button>
      </form>
    </Box>
  );
};

export default CreateRoomForm;
