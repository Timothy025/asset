import React, { useEffect, useState, useMemo } from 'react';
import {
  Designer,
  Workbench,
  ViewPanel,
  DesignerToolsWidget,
  ViewToolsWidget,
  HistoryWidget,
  OutlineTreeWidget,
  ResourceWidget,
  StudioPanel,
  CompositePanel,
  WorkspacePanel,
  ToolbarPanel,
  ViewportPanel,
  SettingsPanel,
  ComponentTreeWidget,
} from '@antd5-designable/designable-react';
import { SettingsForm, setNpmCDNRegistry } from '@antd5-designable/designable-react-settings-form';
import {
  createDesigner,
  GlobalRegistry,
} from '@antd5-designable/designable-core';
import {
  transformToSchema,
  transformToTreeNode,
} from '@antd5-designable/designable-formily-transformer';
import {
  Form,
  Field,
  Input,
  Select,
  Radio,
  Checkbox,
  DatePicker,
  NumberPicker,
  Password,
  Switch,
  TimePicker,
  Card,
  ArrayCards,
  ArrayTable,
  Space,
  Text,
  Upload,
  AllLocales,
} from '@antd5-designable/designable-formily-antd';
import { createForm } from '@formily/core';
import { FormProvider, createSchemaField } from '@formily/react';
import { FormItem, FormLayout, Input as FormilyInput, Select as FormilySelect, Radio as FormilyRadio, Checkbox as FormilyCheckbox, DatePicker as FormilyDatePicker, NumberPicker as FormilyNumberPicker, Password as FormilyPassword, Switch as FormilySwitch, TimePicker as FormilyTimePicker, Upload as FormilyUpload, ArrayItems as FormilyArrayItems, Space as FormilySpace } from '@formily/antd-v5';


import '@antd5-designable/designable-react/dist/theme.less';
import '@antd5-designable/designable-react-settings-form/dist/styles.less';

setNpmCDNRegistry('//unpkg.com');

GlobalRegistry.registerDesignerLocales(AllLocales);
GlobalRegistry.setDesignerLanguage('en-us');

const SchemaField = createSchemaField({
  components: {
    FormItem,
    FormLayout,
    Input: FormilyInput,
    Select: FormilySelect,
    Radio: FormilyRadio,
    Checkbox: FormilyCheckbox,
    DatePicker: FormilyDatePicker,
    NumberPicker: FormilyNumberPicker,
    Password: FormilyPassword,
    Switch: FormilySwitch,
    TimePicker: FormilyTimePicker,
    Upload: FormilyUpload,
    ArrayItems: FormilyArrayItems,
    Space: FormilySpace,
  },
});

interface WorkTemplateCanvasProps {
  tasks: any;
  isEditMode: boolean;
  onChange: (tasks: any) => void;
}

const WorkTemplateCanvas: React.FC<WorkTemplateCanvasProps> = ({
  tasks,
  isEditMode,
  onChange,
}) => {
  const [schema, setSchema] = useState<any>(null);

  const engine = useMemo(() => createDesigner({
    shortcuts: [],
    rootComponentName: 'Form',
  }), []);

  // Sync tasks to engine
  useEffect(() => {
    let initialSchema = {
      type: 'object',
      properties: {},
    };
    if (typeof tasks === 'string' && tasks.trim().startsWith('{')) {
      try {
        initialSchema = JSON.parse(tasks);
      } catch (e) {
        // ignore
      }
    }
    
    setSchema(initialSchema);
    
    if (isEditMode) {
      engine.setCurrentTree(transformToTreeNode(initialSchema as any));
    }
  }, [tasks, isEditMode, engine]);

  // Subscribe to engine changes
  useEffect(() => {
    if (!isEditMode) return;
    
    let debounceTimer: NodeJS.Timeout;
    
    // Engine has a global subscribe method
    const unsubscribe = engine.subscribe(() => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        const newSchema = transformToSchema(engine.getCurrentTree());
        onChange(JSON.stringify(newSchema));
      }, 500);
    });

    return () => {
      clearTimeout(debounceTimer);
      unsubscribe();
    };
  }, [isEditMode, onChange, engine]);

  if (!isEditMode) {
    if (!schema) return null;
    const form = createForm();
    return (
      <div className="work-template-canvas-viewer" style={{ padding: 24, border: '1px solid #e2e8f0', borderRadius: 8, background: '#fff' }}>
        <FormProvider form={form}>
          <SchemaField schema={schema} />
        </FormProvider>
      </div>
    );
  }

  return (
    <div className="work-template-canvas-container" style={{ height: 'calc(100vh - 120px)', width: '100%', display: 'flex', flexDirection: 'column', background: '#fff' }}>
      <Designer engine={engine}>
        <StudioPanel>
          <CompositePanel>
            <CompositePanel.Item title="panels.Component" icon="Component">
              <ResourceWidget
                title="sources.Inputs"
                sources={[
                  Input,
                  Password,
                  NumberPicker,
                  Select,
                  Radio,
                  Checkbox,
                  Switch,
                  DatePicker,
                  TimePicker,
                  Upload,
                ]}
              />
              <ResourceWidget
                title="sources.Layouts"
                sources={[Card, Space, Text]}
              />
            </CompositePanel.Item>
            <CompositePanel.Item title="panels.OutlinedTree" icon="Outline">
              <OutlineTreeWidget />
            </CompositePanel.Item>
            <CompositePanel.Item title="panels.History" icon="History">
              <HistoryWidget />
            </CompositePanel.Item>
          </CompositePanel>
          <WorkspacePanel>
            <ToolbarPanel>
              <DesignerToolsWidget />
              <ViewToolsWidget use={['DESIGNABLE', 'JSONTREE']} />
            </ToolbarPanel>
            <ViewportPanel>
              <ViewPanel type="DESIGNABLE">
                {() => <ComponentTreeWidget components={{ Form, Field, Input, Select, Radio, Checkbox, DatePicker, NumberPicker, Password, Switch, TimePicker, Card, ArrayCards, ArrayTable, Space, Text, Upload }} />}
              </ViewPanel>
              <ViewPanel type="JSONTREE" scrollable={false}>
                {(tree: any, onChange: any) => (
                   <div style={{ padding: 20 }}>JSON Tree viewer disabled for performance</div>
                )}
              </ViewPanel>
            </ViewportPanel>
          </WorkspacePanel>
          <SettingsPanel title="panels.PropertySettings">
            <SettingsForm uploadAction="https://www.mocky.io/v2/5cc8019d300000980a055e76" />
          </SettingsPanel>
        </StudioPanel>
      </Designer>
    </div>
  );
};

export default WorkTemplateCanvas;
