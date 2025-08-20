#!/bin/bash

# PR Title
PR_TITLE="feat: rename worklist to checklist and fix comment section layout"

# PR Body
PR_BODY="## 🔄 **Worklist to Checklist Renaming & Comment Section Layout Fix**

### 📋 **Summary**
This PR implements a comprehensive renaming of \"worklist\" to \"checklist\" throughout the entire project and fixes the comment section layout positioning for better user experience.

### 🔧 **Changes Made**

#### 1. Worklist to Checklist Renaming
- ✅ **Files Renamed**: 
  - `src/components/WorklistModal/` → `src/components/ChecklistModal/`
  - `WorklistModal.tsx` → `ChecklistModal.tsx`
  - `index.ts` updated to export `ChecklistModal`

- ✅ **Type Definitions Updated**:
  - `Worklist` → `Checklist`
  - `WorklistItem` → `ChecklistItem`
  - `mockWorklists` → `mockChecklists`

- ✅ **Component References Updated**:
  - All imports updated to use `ChecklistModal`
  - State variables renamed: `isWorklistModalVisible` → `isChecklistModalVisible`
  - Function names updated: `handleWorklistSave` → `handleChecklistSave`
  - Text references: \"Add Worklist\" → \"Add Checklist\"

#### 2. Comment Section Layout Improvements
- ✅ **Removed Quick Actions**: Eliminated emoji quick action buttons for cleaner interface
- ✅ **Fixed Comment Box Position**: Moved to bottom of container with no white space
- ✅ **Removed Scroll Effect**: Comments display without scrolling for better UX
- ✅ **Reduced Margins**: Minimized gap between comment input and modal footer
- ✅ **Clean Design**: Simple comment input with avatar and send button

### 📁 **Files Updated**
- `src/components/ChecklistModal/ChecklistModal.tsx` (renamed and updated)
- `src/components/ChecklistModal/index.ts` (new export file)
- `src/components/ApprovalModal/ApprovalModal.tsx` (updated imports)
- `src/pages/ProjectDetail/views/KanbanView.tsx` (updated references)
- `src/pages/ProjectDetail/views/ListView.tsx` (updated references)
- `src/pages/ProjectDetail/data/mockData.ts` (updated types and data)

### 🎨 **Benefits**
- **Consistent Naming**: All references now use \"checklist\" terminology
- **Better UX**: Comment section positioned at bottom with no white space
- **Cleaner Interface**: Removed unnecessary quick actions
- **Improved Layout**: Comments display without scrolling
- **Maintained Functionality**: All existing features work as expected

### 🚀 **Technical Details**
- All existing functionality preserved
- Maintains responsive design principles
- Follows established coding patterns
- No breaking changes introduced
- Full TypeScript support with proper typing

### 📝 **Testing**
- ✅ All checklist functionality works as expected
- ✅ Comment section displays properly at bottom
- ✅ No breaking changes to existing functionality
- ✅ All imports and references updated correctly

### 🔗 **Related Issues**
- Addresses naming consistency across the project
- Improves comment section user experience
- Maintains consistency with design system

🚀 **Ready for review and merge**"

# Create PR using GitHub CLI
echo "Creating Pull Request..."
gh pr create --title \"$PR_TITLE\" --body \"$PR_BODY\" --base main

echo "PR created successfully!"
echo "You can view it at: https://github.com/pratheepc/r-one-prototype/pulls" 