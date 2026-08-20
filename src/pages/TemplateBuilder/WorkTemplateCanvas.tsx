import React from 'react';
import { FormBuilder, BuilderView } from '@react-form-builder/designer';
import { rSuiteComponents } from '@react-form-builder/components-rsuite';
import { FormViewer, createView } from '@react-form-builder/core';

import '@react-form-builder/core/assets/styles.css';
import 'rsuite/dist/rsuite.min.css';
import './WorkTemplateCanvas.css';

// Initialize FormEngine views with RSuite components
const builderView = new BuilderView(rSuiteComponents.map(c => c.build()));
const viewerView = createView(rSuiteComponents.map(c => c.build().model));

interface WorkTemplateCanvasProps {
  tasks: any;
  isEditMode: boolean;
  onChange: (tasks: any) => void;
}

const WorkTemplateCanvas: React.FC<WorkTemplateCanvasProps> = ({
  tasks,
  isEditMode,
  onChange
}) => {
  // Convert legacy tasks to a basic form string if it's not a string yet
  const getInitialForm = (): string => {
    if (typeof tasks === 'string' && tasks.trim().startsWith('{')) {
      return tasks;
    }
    // Fallback empty form schema
    return JSON.stringify({
      version: "1",
      form: {
        key: "Screen",
        type: "Screen",
        props: {},
        children: []
      }
    });
  };

  if (!isEditMode) {
    return (
      <div className="work-template-canvas-viewer">
        <FormViewer
          view={viewerView}
          getForm={() => getInitialForm()}
        />
      </div>
    );
  }

  return (
    <div className="work-template-canvas-container" style={{ height: 'calc(100vh - 120px)', display: 'flex', flexDirection: 'column' }}>
      <div style={{ flex: 1, border: '1px solid #e2e8f0', borderRadius: '8px', overflow: 'hidden' }}>
        <FormBuilder
          view={builderView}
          getForm={() => getInitialForm()}
          onFormSchemaChange={(schema) => onChange(schema)}
        />
      </div>
    </div>
  );
};

export default WorkTemplateCanvas;
