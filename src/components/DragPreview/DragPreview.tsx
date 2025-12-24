import React from 'react';

interface DragPreviewProps {
  title: string;
  count?: number;
}

const DragPreview: React.FC<DragPreviewProps> = ({ title, count }) => {
  return (
    <div
      style={{
        padding: '6px 10px',
        borderRadius: 4,
        background: '#ffffff',
        boxShadow: '0 4px 8px rgba(0, 0, 0, 0.16)',
        fontSize: 12,
        minWidth: 200,
        maxWidth: 600,
        minHeight: 40,
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        border: '1px solid #E5E5E5',
        boxSizing: 'border-box',
      }}
    >
      {/* Small handle indicator / icon area */}
      <div
        style={{
          width: 4,
          alignSelf: 'stretch',
          borderRadius: 999,
          background: '#E23151',
          flexShrink: 0,
        }}
      />
      <div
        style={{
          flex: 1,
          minWidth: 0,
        }}
      >
        <div
          style={{
            fontWeight: 500,
            wordBreak: 'break-word',
            whiteSpace: 'normal',
          }}
        >
          {title}
        </div>
        {count && count > 1 && (
          <div
            style={{
              marginTop: 2,
              fontSize: 11,
              color: '#888',
            }}
          >
            +{count - 1} more selected
          </div>
        )}
      </div>
    </div>
  );
};

export default DragPreview;

