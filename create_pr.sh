#!/bin/bash

# PR Title
PR_TITLE="fix: improve alerts module layout and functionality"

# PR Body
PR_BODY="## 🎯 Alerts Module Layout Improvements

### 📋 Summary
This PR addresses layout improvements and functionality enhancements for the alerts module, focusing on better user experience and cleaner design.

### 🔧 Changes Made

#### 1. Filters Repositioning
- ✅ Moved filters back to original position inside the alerts table card
- ✅ Improved organization - filters are now logically grouped with the table they control
- ✅ Better visual hierarchy with proper padding and border styling

#### 2. Download Button Optimization
- ✅ Moved Download Alert report button to top of page for better accessibility
- ✅ Improved UX - primary action is now prominently placed
- ✅ Cleaner filters section without download button clutter

#### 3. Layout Structure Improvements
- Page Header (Alerts title)
- Download Alert Report Button (Top Right)
- Priority Cards (High, Medium, Low)
- Alerts Table Card
  - Filters Section (Search, Hierarchy, Priority, Type, Date, View OCPP Alerts)
  - Tabs (Active, Snoozed, Promoted)
  - Table Content

### 🎨 Benefits
- Better Accessibility: Download button prominently placed at top
- Improved Organization: Filters logically grouped with table content
- Cleaner Design: Reduced clutter and better visual hierarchy
- Enhanced UX: Follows common UI patterns for primary actions

### 🚀 Technical Details
- All existing functionality preserved
- Maintains responsive design principles
- Follows established coding patterns
- No breaking changes introduced

### 📝 Testing
- ✅ All filter functionality working correctly
- ✅ Download modal functionality preserved
- ✅ Responsive design maintained
- ✅ No console errors or warnings

### 🔗 Related Issues
- Addresses layout improvements for better user experience
- Maintains consistency with design system

### 📊 Files Changed
- src/pages/Alerts/AlertsPage.tsx - Layout improvements and button repositioning

🚀 Ready for review and merge"

# Create PR using GitHub CLI
echo "Creating Pull Request..."
gh pr create --title \"$PR_TITLE\" --body \"$PR_BODY\" --base main

echo "PR created successfully!"
echo "You can view it at: https://github.com/pratheepc/r-one-prototype/pulls" 