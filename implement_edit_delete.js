const fs = require('fs');
const path = require('path');

// --- 1. Modify ActivityModal.tsx ---
const activityModalPath = path.join(__dirname, 'src/components/ActivityModal/ActivityModal.tsx');
let activityModalContent = fs.readFileSync(activityModalPath, 'utf8');

// Replace mockActivities with state
activityModalContent = activityModalContent.replace(
  /const allActivities = activities\.length > 0 \? activities : mockActivities/,
  `const [internalActivities, setInternalActivities] = useState<Activity[]>(activities.length > 0 ? activities : mockActivities)
  const allActivities = internalActivities`
);

// Update handlers
activityModalContent = activityModalContent.replace(
  /const handleSendComment = \(\) => {[\s\S]*?console\.log\('Sending comment:', commentText\)[\s\S]*?setCommentText\(''\)[\s\S]*?}/,
  `const handleSendComment = () => {
    if (commentText.trim()) {
      const newComment: Activity = {
        id: 'new-comment-' + Date.now(),
        type: 'comment',
        title: 'Comment Added',
        description: commentText,
        user: 'Current User',
        timestamp: new Date().toISOString(),
        avatar: 'CU',
        color: 'blue'
      }
      setInternalActivities([newComment, ...internalActivities])
      setCommentText('')
    }
  }`
);

activityModalContent = activityModalContent.replace(
  /const handleSaveEdit = \(activityId: string\) => {[\s\S]*?console\.log\('Updating comment:', activityId, editingCommentText\)[\s\S]*?setEditingCommentId\(null\)[\s\S]*?setEditingCommentText\(''\)[\s\S]*?}/,
  `const handleSaveEdit = (activityId: string) => {
    if (editingCommentText.trim()) {
      setInternalActivities(prev => prev.map(a => 
        a.id === activityId ? { ...a, description: editingCommentText } : a
      ))
      setEditingCommentId(null)
      setEditingCommentText('')
    }
  }`
);

activityModalContent = activityModalContent.replace(
  /const handleDeleteComment = \(activityId: string\) => {[\s\S]*?console\.log\('Deleting comment:', activityId\)[\s\S]*?}/,
  `const handleDeleteComment = (activityId: string) => {
    setInternalActivities(prev => prev.filter(a => a.id !== activityId))
  }`
);

fs.writeFileSync(activityModalPath, activityModalContent, 'utf8');


// --- 2. Modify ChecklistModal.tsx ---
const checklistModalPath = path.join(__dirname, 'src/components/ChecklistModal/ChecklistModal.tsx');
let checklistModalContent = fs.readFileSync(checklistModalPath, 'utf8');

// Ensure we have Dropdown imported (it might be already)
if (!checklistModalContent.includes(' Dropdown ')) {
  checklistModalContent = checklistModalContent.replace(/import {([^}]*)} from 'antd';/, "import { $1, Dropdown } from 'antd';");
}
if (!checklistModalContent.includes('faEllipsisVertical')) {
  checklistModalContent = checklistModalContent.replace(/import {([^}]*)} from '@fortawesome\/free-solid-svg-icons';/, "import { $1, faEllipsisVertical, faEdit } from '@fortawesome/free-solid-svg-icons';");
}
if (!checklistModalContent.includes('faCircleXmark')) {
  checklistModalContent = checklistModalContent.replace(/import {([^}]*)} from '@fortawesome\/free-solid-svg-icons';/, "import { $1, faCircleXmark } from '@fortawesome/free-solid-svg-icons';");
}

// Add state for editing
checklistModalContent = checklistModalContent.replace(
  /const \[comments, setComments\] = useState<any\[\]>\(\[\]\);/,
  `const [comments, setComments] = useState<any[]>([]);
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editingCommentText, setEditingCommentText] = useState<string>('');`
);

// Add edit handlers
checklistModalContent = checklistModalContent.replace(
  /const currentComments = sortedComments;/,
  `const currentComments = sortedComments;

  const handleEditComment = (commentId: string, text: string) => {
    setEditingCommentId(commentId);
    setEditingCommentText(text);
  };

  const handleSaveEdit = (commentId: string) => {
    if (editingCommentText.trim()) {
      const updatedComments = comments.map(c => 
        c.id === commentId ? { ...c, text: editingCommentText } : c
      );
      setComments(updatedComments);
      if (task) {
        onTaskUpdate?.(task.id, { comments: updatedComments });
      }
      setEditingCommentId(null);
      setEditingCommentText('');
    }
  };

  const handleCancelEdit = () => {
    setEditingCommentId(null);
    setEditingCommentText('');
  };

  const handleDeleteComment = (commentId: string) => {
    const updatedComments = comments.filter(c => c.id !== commentId);
    setComments(updatedComments);
    if (task) {
      onTaskUpdate?.(task.id, { comments: updatedComments });
    }
  };`
);

// Replace the rendering block for comments
const renderBlockSearch = `
                              <div style={{ flex: 1, minWidth: 0 }}>
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <Text strong style={{
                                      fontSize: '14px',
                                      color: '#172b4d',
                                      textTransform: 'uppercase'
                                    }}>
                                      {comment.user}
                                    </Text>
                                    <Text style={{
                                      fontSize: '13px',
                                      color: '#6b778c',
                                      textTransform: 'lowercase'
                                    }}>
                                      added a comment
                                    </Text>
                                  </div>
                                  <Text style={{ fontSize: '12px', color: '#6b778c' }}>
                                    {formatTimestamp(comment.timestamp)}
                                  </Text>
                                </div>
                                <Text style={{
                                  fontSize: '14px',
                                  color: '#172b4d',
                                  lineHeight: '20px',
                                  wordBreak: 'break-word',
                                  display: 'block'
                                }}>
                                  {comment.text}
                                </Text>
                              </div>`;

const replaceBlock = `
                              <div style={{ flex: 1, minWidth: 0 }}>
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <Text strong style={{
                                      fontSize: '14px',
                                      color: '#172b4d',
                                      textTransform: 'uppercase'
                                    }}>
                                      {comment.user}
                                    </Text>
                                    <Text style={{
                                      fontSize: '13px',
                                      color: '#6b778c',
                                      textTransform: 'lowercase'
                                    }}>
                                      added a comment
                                    </Text>
                                  </div>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <Text style={{ fontSize: '12px', color: '#6b778c' }}>
                                      {formatTimestamp(comment.timestamp)}
                                    </Text>
                                    <Dropdown
                                      menu={{
                                        items: [
                                          {
                                            key: 'edit',
                                            label: 'Edit',
                                            icon: <FontAwesomeIcon icon={faEdit} />,
                                            onClick: () => handleEditComment(comment.id, comment.text)
                                          },
                                          {
                                            key: 'delete',
                                            label: 'Delete',
                                            icon: <FontAwesomeIcon icon={faCircleXmark} style={{ color: '#EB2139' }} />,
                                            onClick: () => handleDeleteComment(comment.id),
                                            danger: true
                                          }
                                        ]
                                      }}
                                      trigger={['click']}
                                      placement="bottomRight"
                                    >
                                      <Button
                                        type="text"
                                        size="small"
                                        icon={<FontAwesomeIcon icon={faEllipsisVertical} />}
                                        style={{ width: '24px', height: '24px', padding: '0', color: '#6b778c' }}
                                      />
                                    </Dropdown>
                                  </div>
                                </div>
                                
                                {editingCommentId === comment.id ? (
                                  <div style={{ marginTop: '8px' }}>
                                    <TextArea
                                      value={editingCommentText}
                                      onChange={(e) => setEditingCommentText(e.target.value)}
                                      autoSize={{ minRows: 2, maxRows: 6 }}
                                      style={{ marginBottom: '8px', borderRadius: '3px' }}
                                    />
                                    <div style={{ display: 'flex', gap: '8px' }}>
                                      <Button 
                                        type="primary" 
                                        size="small" 
                                        onClick={() => handleSaveEdit(comment.id)}
                                        style={{ backgroundColor: '#0052cc', borderRadius: '3px' }}
                                      >
                                        Save
                                      </Button>
                                      <Button 
                                        type="text" 
                                        size="small" 
                                        onClick={handleCancelEdit}
                                        style={{ color: '#6b778c' }}
                                      >
                                        Cancel
                                      </Button>
                                    </div>
                                  </div>
                                ) : (
                                  <Text style={{
                                    fontSize: '14px',
                                    color: '#172b4d',
                                    lineHeight: '20px',
                                    wordBreak: 'break-word',
                                    display: 'block'
                                  }}>
                                    {comment.text}
                                  </Text>
                                )}
                              </div>`;

// Replace all instances of the render block (could be in the 'comments' tab or 'all' tab)
// Because we have multiple identical blocks, I'll use a regex that matches the structure.
// Instead of writing a complex regex, I will do a precise split/join or string replace.
checklistModalContent = checklistModalContent.split(renderBlockSearch).join(replaceBlock);

fs.writeFileSync(checklistModalPath, checklistModalContent, 'utf8');
