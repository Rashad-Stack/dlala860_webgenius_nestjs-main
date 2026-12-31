import React, { useState, useEffect } from 'react';
import {
  Box,
  Input,
  Label,
  Button,
  Select,
  Icon,
} from '@adminjs/design-system';

const CRITERIA_TYPES = [
  { value: 'TASKS_COMPLETED', label: 'Tasks Completed' },
  { value: 'GOALS_COMPLETED', label: 'Goals Completed' },
  { value: 'STUDY_HOURS', label: 'Study Hours' },
  { value: 'COURSES_COMPLETED', label: 'Courses Completed' },
  { value: 'TASK_COMPLETION_RATE', label: 'Task Completion Rate (%)' },
  { value: 'GOAL_COMPLETION_RATE', label: 'Goal Completion Rate (%)' },
];

interface CriteriaEditProps {
  onChange: (value: any) => void;
  value: string | object;
}

const AchievementCriteriaEdit: React.FC<CriteriaEditProps> = ({
  onChange,
  value,
}) => {
  const [criteria, setCriteria] = useState<
    Array<{ type: string; value: number }>
  >([{ type: 'TASKS_COMPLETED', value: 0 }]);

  useEffect(() => {
    if (Array.isArray(value)) {
      setCriteria(value);
    } else if (typeof value === 'string' && value) {
      try {
        const parsed = JSON.parse(value);
        setCriteria(Array.isArray(parsed) ? parsed : [parsed]);
      } catch {
        setCriteria([{ type: 'TASKS_COMPLETED', value: 0 }]);
      }
    } else if (value && typeof value === 'object') {
      setCriteria([value as { type: string; value: number }]);
    }
  }, [value]);

  useEffect(() => {
    onChange(JSON.stringify(criteria));
  }, [criteria, onChange]);

  const handleTypeChange = (index: number, selected: any) => {
    const newCriteria = [...criteria];
    newCriteria[index].type = selected;
    setCriteria(newCriteria);
  };

  const handleValueChange = (index: number, val: number) => {
    const newCriteria = [...criteria];
    newCriteria[index].value = val;
    setCriteria(newCriteria);
  };

  const addCriteria = () => {
    setCriteria([...criteria, { type: 'TASKS_COMPLETED', value: 0 }]);
  };

  const removeCriteria = (index: number) => {
    setCriteria(criteria.filter((_, i) => i !== index));
  };

  return (
    <Box width="100%">
      <Box display="flex" justifyContent="flex-end">
        <Button variant="primary" type="button" onClick={addCriteria}>
          <Icon icon="Plus" mr="sm" />
          Add Criteria
        </Button>
      </Box>

      <Box>
        {criteria.map((crit, index) => (
          <Box
            key={index}
            mb="lg"
            display="flex"
            alignItems="end"
            style={{ gap: '1.5rem' }}
          >
            <Box width="100%">
              <Label>Criteria Type</Label>
              <Select
                options={CRITERIA_TYPES}
                value={crit.type}
                onChange={(selected) => handleTypeChange(index, selected)}
              />
            </Box>
            <Box width="100%">
              <Label>Value</Label>
              <Input
                type="number"
                value={crit.value}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  handleValueChange(index, parseInt(e.target.value, 10) || 0)
                }
                min="0"
                width="100%"
              />
            </Box>
            <Button
              type="button"
              variant="danger"
              onClick={() => removeCriteria(index)}
            >
              Remove
            </Button>
          </Box>
        ))}
      </Box>
    </Box>
  );
};

export default AchievementCriteriaEdit;
