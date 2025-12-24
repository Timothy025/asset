import React from 'react';
import { useDragLayer } from 'react-dnd';

const ProjectDragPreview: React.FC = () => {
    const { isDragging, item, clientOffset } = useDragLayer((monitor) => ({
        isDragging: monitor.isDragging(),
        item: monitor.getItem() as any,
        clientOffset: monitor.getClientOffset(),
    }));

    if (
        !isDragging ||
        !clientOffset ||
        !item ||
        !item.projects ||
        !Array.isArray(item.projects) ||
        item.projects.length === 0
    ) {
        return null;
    }

    const firstProject = item.projects[0] || {};
    const title: string =
        firstProject.stationName ||
        firstProject.name ||
        (firstProject.id && firstProject.id.toString()) ||
        'Project';

    const count = item.projects.length;

    return (
        <div
            style={{
                position: 'fixed',
                pointerEvents: 'none',
                left: clientOffset.x + 8,
                top: clientOffset.y + 8,
                zIndex: 1000,
            }}
        >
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
                    {count > 1 && (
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
        </div>
    );
};

export default ProjectDragPreview;


