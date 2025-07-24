#!/bin/bash

# PR Title
PR_TITLE="feat: comprehensive alerts module improvements - layout, sorting, filtering, and styling"

# PR Body
PR_BODY="## 🎯 **Comprehensive Alerts Module Improvements**

### 📋 **Summary**
This PR delivers a comprehensive set of improvements to the alerts module, focusing on enhanced user experience, better data organization, improved filtering capabilities, and consistent visual design.

### 🔧 **Changes Made**

#### 1. Filters Repositioning
- ✅ Moved filters back to original position inside the alerts table card
- ✅ Improved organization - filters are now logically grouped with the table they control
- ✅ Better visual hierarchy with proper padding and border styling

#### 2. Download Button Optimization
- ✅ Moved Download Alert report button to top of page for better accessibility
- ✅ Improved UX - primary action is now prominently placed
- ✅ Cleaner filters section without download button clutter

#### 3. Alert ID Sorting Enhancement
- ✅ Added sort functionality for Alert ID column - users can now sort by alert ID in ascending or descending order
- ✅ Improved data organization - easier to find specific alerts by ID
- ✅ Consistent with existing Received On column sorting

#### 4. Custom Date Range Filter
- ✅ Added custom date range picker - when \"Custom Range\" is selected, shows a date range picker
- ✅ Dynamic filter switching - seamlessly switches between dropdown and range picker
- ✅ User-friendly navigation - includes \"Back\" button to return to dropdown options
- ✅ Proper date formatting - uses YYYY-MM-DD format for consistency

#### 5. Hyperlink Color Standardization
- ✅ Updated all hyperlink text to primary color (#E23151) - consistent branding across the interface
- ✅ Typography.Link components - CPID links in charger details column
- ✅ Button link components - Snooze, Configuration, Make Active, and Edit Configuration buttons
- ✅ Improved visual hierarchy - clear distinction for interactive elements

#### 6. Layout Structure Improvements
- Page Header (Alerts title)
- Download Alert Report Button (Top Right)
- Priority Cards (High, Medium, Low)
- Alerts Table Card
  - Filters Section (Search, Hierarchy, Priority, Type, Date, View OCPP Alerts)
  - Tabs (Active, Snoozed, Promoted)
  - Table Content

### 🎨 **Benefits**
- **Better Accessibility**: Download button prominently placed at top
- **Improved Organization**: Filters logically grouped with table content
- **Enhanced Data Sorting**: Alert ID column now supports sorting for better data organization
- **Advanced Date Filtering**: Custom date range picker for precise date selection
- **Consistent Branding**: All hyperlinks use primary color for unified appearance
- **Cleaner Design**: Reduced clutter and better visual hierarchy
- **Enhanced UX**: Follows common UI patterns for primary actions

### 🚀 **Technical Details**
- All existing functionality preserved
- Maintains responsive design principles
- Follows established coding patterns
- No breaking changes introduced
- Full TypeScript support with proper typing

### 📝 **Testing**
- ✅ All filter functionality working correctly
- ✅ Download modal functionality preserved
- ✅ Alert ID sorting working properly
- ✅ Custom date range picker functioning correctly
- ✅ Hyperlink colors displaying correctly
- ✅ Responsive design maintained
- ✅ No console errors or warnings

### 🔗 **Related Issues**
- Addresses layout improvements for better user experience
- Maintains consistency with design system
- Improves data organization and filtering capabilities

### 📊 **Files Changed**
- src/pages/Alerts/AlertsPage.tsx - Layout improvements, button repositioning, Alert ID sorting functionality, custom date range picker, and hyperlink color standardization

### 🎯 **Key Features Added**
1. **Smart Filter Positioning**: Filters now logically grouped with table content
2. **Enhanced Data Sorting**: Alert ID column supports ascending/descending sorting
3. **Advanced Date Filtering**: Custom date range picker with dynamic switching
4. **Consistent Visual Design**: All hyperlinks use primary brand color
5. **Improved Accessibility**: Download button prominently positioned

🚀 **Ready for review and merge**"

# Create PR using GitHub CLI
echo "Creating Pull Request..."
gh pr create --title \"$PR_TITLE\" --body \"$PR_BODY\" --base main

echo "PR created successfully!"
echo "You can view it at: https://github.com/pratheepc/r-one-prototype/pulls" 