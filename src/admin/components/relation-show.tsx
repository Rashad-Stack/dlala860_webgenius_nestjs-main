import React from 'react';
import { ShowPropertyProps } from 'adminjs';

const RelationShow: React.FC<ShowPropertyProps> = ({ property, record }) => {
  const value = record.params[property.path] as any[];

  if (!value || (Array.isArray(value) && value.length === 0)) {
    return (
      <div style={{ color: '#999', fontStyle: 'italic' }}>
        No data available
      </div>
    );
  }

  // Handle array of objects (like memberships, goals)
  if (Array.isArray(value)) {
    return (
      <div
        style={{
          border: '1px solid #e0e0e0',
          borderRadius: '4px',
          padding: '12px',
        }}
      >
        <h4 style={{ margin: '0 0 12px 0', color: '#333' }}>
          {property.label} ({value.length} items)
        </h4>
        <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
          {value.slice(0, 10).map((item, index) => (
            <div
              key={index}
              style={{
                marginBottom: '8px',
                padding: '8px',
                backgroundColor: '#f8f9fa',
                borderRadius: '3px',
                fontSize: '13px',
              }}
            >
              {Object.entries(value).map(([key, val]) => (
                <div key={key} style={{ marginBottom: '4px' }}>
                  <strong>{key}:</strong>
                  {key === 'status' ? (
                    <span
                      style={{
                        marginLeft: '8px',
                        padding: '2px 6px',
                        borderRadius: '3px',
                        backgroundColor:
                          val === 'ACTIVE' ? '#d4edda' : '#f8d7da',
                        color: val === 'ACTIVE' ? '#155724' : '#721c24',
                        fontSize: '11px',
                      }}
                    >
                      {String(val)}
                    </span>
                  ) : (
                    <span style={{ marginLeft: '8px' }}>{String(val)}</span>
                  )}
                </div>
              ))}
            </div>
          ))}
        </div>
        {value.length > 10 && (
          <div style={{ color: '#666', fontSize: '12px', marginTop: '8px' }}>
            Showing first 10 of {value.length} items
          </div>
        )}
      </div>
    );
  }

  // Handle single object
  return (
    <div
      style={{
        border: '1px solid #e0e0e0',
        borderRadius: '4px',
        padding: '12px',
      }}
    >
      {Object.entries(value).map(([key, val]) => (
        <div key={key} style={{ marginBottom: '8px' }}>
          <strong>{key}:</strong>{' '}
          <span style={{ marginLeft: '8px' }}>{String(val)}</span>
        </div>
      ))}
    </div>
  );
};

export default RelationShow;
