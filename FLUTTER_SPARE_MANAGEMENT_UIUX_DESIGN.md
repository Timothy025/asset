# 📱 Flutter Mobile App UI/UX Design Prompt: Spare Management System

## 🎯 Project Overview

Design a comprehensive Flutter mobile application for spare parts management in electric vehicle charging infrastructure. The app should provide technicians, managers, and administrators with intuitive tools to manage spare parts inventory, track assignments, and monitor usage across charging stations.

---

## 🏗️ App Architecture & Navigation

### **Bottom Navigation Structure**
```
┌─────────────────────────────────────┐
│  🏠 Home  📦 Inventory  📊 Analytics │
│  🔧 Work Orders  👤 Profile        │
└─────────────────────────────────────┘
```

### **Primary Navigation Flow**
```
Home Screen
├── Quick Actions
│   ├── Add Spare Part
│   ├── Assign Parts
│   └── View Alerts
├── Recent Activity
└── Dashboard Cards

Inventory Screen
├── Active Parts
├── Archived Parts
├── Low Stock Alerts
└── Search & Filters

Work Orders Screen
├── Active Orders
├── Completed Orders
├── Create New Order
└── Technician Assignments

Analytics Screen
├── Usage Statistics
├── Cost Analysis
├── Performance Metrics
└── Reports

Profile Screen
├── User Settings
├── Notifications
├── Permissions
└── Logout
```

---

## 🎨 Design System & Theme

### **Color Palette**
```dart
// Primary Colors
static const Color primaryRed = Color(0xFFE23151);
static const Color primaryDark = Color(0xFF1A1A1A);
static const Color primaryLight = Color(0xFFF8F9FA);

// Secondary Colors
static const Color secondaryBlue = Color(0xFF1890FF);
static const Color secondaryGreen = Color(0xFF52C41A);
static const Color secondaryOrange = Color(0xFFFAAD14);
static const Color secondaryPurple = Color(0xFF722ED1);

// Neutral Colors
static const Color gray50 = Color(0xFFFAFAFA);
static const Color gray100 = Color(0xFFF5F5F5);
static const Color gray200 = Color(0xFFE8E8E8);
static const Color gray300 = Color(0xFFD9D9D9);
static const Color gray400 = Color(0xFFBFBFBF);
static const Color gray500 = Color(0xFF8C8C8C);
static const Color gray600 = Color(0xFF595959);
static const Color gray700 = Color(0xFF434343);
static const Color gray800 = Color(0xFF262626);
static const Color gray900 = Color(0xFF1F1F1F);

// Status Colors
static const Color success = Color(0xFF52C41A);
static const Color warning = Color(0xFFFAAD14);
static const Color error = Color(0xFFFF4D4F);
static const Color info = Color(0xFF1890FF);
```

### **Typography Scale**
```dart
// Font Family: Inter (Primary), Roboto Mono (Code)
static const TextStyle heading1 = TextStyle(
  fontSize: 32,
  fontWeight: FontWeight.bold,
  height: 1.2,
);

static const TextStyle heading2 = TextStyle(
  fontSize: 24,
  fontWeight: FontWeight.bold,
  height: 1.3,
);

static const TextStyle heading3 = TextStyle(
  fontSize: 20,
  fontWeight: FontWeight.w600,
  height: 1.4,
);

static const TextStyle bodyLarge = TextStyle(
  fontSize: 16,
  fontWeight: FontWeight.normal,
  height: 1.5,
);

static const TextStyle bodyMedium = TextStyle(
  fontSize: 14,
  fontWeight: FontWeight.normal,
  height: 1.5,
);

static const TextStyle bodySmall = TextStyle(
  fontSize: 12,
  fontWeight: FontWeight.normal,
  height: 1.4,
);

static const TextStyle caption = TextStyle(
  fontSize: 10,
  fontWeight: FontWeight.normal,
  height: 1.3,
);
```

### **Spacing System**
```dart
// 8px base unit system
static const double spacing4 = 4.0;   // 0.5x
static const double spacing8 = 8.0;   // 1x
static const double spacing12 = 12.0; // 1.5x
static const double spacing16 = 16.0; // 2x
static const double spacing20 = 20.0; // 2.5x
static const double spacing24 = 24.0; // 3x
static const double spacing32 = 32.0; // 4x
static const double spacing40 = 40.0; // 5x
static const double spacing48 = 48.0; // 6x
```

### **Border Radius**
```dart
static const double radiusSmall = 4.0;
static const double radiusMedium = 8.0;
static const double radiusLarge = 12.0;
static const double radiusXLarge = 16.0;
static const double radiusRound = 50.0;
```

---

## 📱 Screen Designs & Components

### **1. Home Screen (Dashboard)**

#### **Layout Structure**
```
┌─────────────────────────────────────┐
│ 🔍 Search Bar                       │
├─────────────────────────────────────┤
│ 📊 Quick Stats Cards (2x2 grid)     │
│ ┌─────────┐ ┌─────────┐             │
│ │ Total   │ │ Low     │             │
│ │ Parts   │ │ Stock   │             │
│ │ 1,234   │ │ 12      │             │
│ └─────────┘ └─────────┘             │
│ ┌─────────┐ ┌─────────┐             │
│ │ Active  │ │ Pending │             │
│ │ Orders  │ │ Orders  │             │
│ │ 45      │ │ 8       │             │
│ └─────────┘ └─────────┘             │
├─────────────────────────────────────┤
│ ⚡ Quick Actions                     │
│ ┌─────────┐ ┌─────────┐ ┌─────────┐ │
│ │ ➕ Add  │ │ 📦      │ │ 🔧      │ │
│ │ Part    │ │ Assign  │ │ Create  │ │
│ │         │ │ Parts   │ │ Order   │ │
│ └─────────┘ └─────────┘ └─────────┘ │
├─────────────────────────────────────┤
│ 📋 Recent Activity                  │
│ • SP001 assigned to CPID002         │
│ • New part added: DC Connector      │
│ • Order #WO-1234 completed          │
└─────────────────────────────────────┘
```

#### **Component Specifications**
```dart
// Quick Stats Card
Container(
  width: (screenWidth - 48) / 2,
  height: 100,
  decoration: BoxDecoration(
    color: Colors.white,
    borderRadius: BorderRadius.circular(12),
    boxShadow: [
      BoxShadow(
        color: Colors.black.withOpacity(0.05),
        blurRadius: 10,
        offset: Offset(0, 2),
      ),
    ],
  ),
  child: Column(
    mainAxisAlignment: MainAxisAlignment.center,
    children: [
      Icon(Icons.inventory_2, color: primaryRed, size: 24),
      SizedBox(height: 8),
      Text('1,234', style: heading2),
      Text('Total Parts', style: bodySmall.copyWith(color: gray500)),
    ],
  ),
)

// Quick Action Button
Container(
  width: (screenWidth - 48) / 3,
  height: 80,
  decoration: BoxDecoration(
    color: primaryRed,
    borderRadius: BorderRadius.circular(12),
  ),
  child: Column(
    mainAxisAlignment: MainAxisAlignment.center,
    children: [
      Icon(Icons.add, color: Colors.white, size: 24),
      SizedBox(height: 4),
      Text('Add Part', style: bodySmall.copyWith(color: Colors.white)),
    ],
  ),
)
```

### **2. Inventory Screen**

#### **Layout Structure**
```
┌─────────────────────────────────────┐
│ 🔍 Search & Filter Bar              │
│ ┌─────────────────┐ ┌─────────────┐ │
│ │ Search parts... │ │ 🎛️ Filters  │ │
│ └─────────────────┘ └─────────────┘ │
├─────────────────────────────────────┤
│ 📊 Tab Navigation                   │
│ [Active] [Archived] [Low Stock]     │
├─────────────────────────────────────┤
│ 📦 Parts List                       │
│ ┌─────────────────────────────────┐ │
│ │ SP001  DC Connector Type 2      │ │
│ │ In Stock  •  Qty: 5  •  A-1-01  │ │
│ │ ─────────────────────────────── │ │
│ │ SP002  Power Module 250kW       │ │
│ │ Low Stock •  Qty: 2  •  A-2-03  │ │
│ │ ─────────────────────────────── │ │
│ │ SP003  Cooling System Fan       │ │
│ │ In Stock  •  Qty: 8  •  B-1-05  │ │
│ └─────────────────────────────────┘ │
└─────────────────────────────────────┘
```

#### **Part Item Card Component**
```dart
Container(
  margin: EdgeInsets.symmetric(horizontal: 16, vertical: 4),
  padding: EdgeInsets.all(16),
  decoration: BoxDecoration(
    color: Colors.white,
    borderRadius: BorderRadius.circular(12),
    border: Border.all(color: gray200),
  ),
  child: Column(
    crossAxisAlignment: CrossAxisAlignment.start,
    children: [
      Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text('SP001', style: heading3.copyWith(color: primaryRed)),
          Container(
            padding: EdgeInsets.symmetric(horizontal: 8, vertical: 4),
            decoration: BoxDecoration(
              color: success.withOpacity(0.1),
              borderRadius: BorderRadius.circular(4),
            ),
            child: Text('In Stock', style: bodySmall.copyWith(color: success)),
          ),
        ],
      ),
      SizedBox(height: 8),
      Text('DC Connector Type 2', style: bodyLarge),
      SizedBox(height: 8),
      Row(
        children: [
          Icon(Icons.inventory, size: 16, color: gray500),
          SizedBox(width: 4),
          Text('Qty: 5', style: bodyMedium),
          SizedBox(width: 16),
          Icon(Icons.location_on, size: 16, color: gray500),
          SizedBox(width: 4),
          Text('A-1-01', style: bodyMedium),
        ],
      ),
    ],
  ),
)
```

### **3. Add Spare Part Screen**

#### **Layout Structure**
```
┌─────────────────────────────────────┐
│ ← Add Spare Part                    │
├─────────────────────────────────────┤
│ 📝 Form Fields                      │
│ ┌─────────────────────────────────┐ │
│ │ Part Name *                     │ │
│ │ ┌─────────────────────────────┐ │ │
│ │ │ DC Connector Type 2         │ │ │
│ │ └─────────────────────────────┘ │ │
│ └─────────────────────────────────┘ │
│ ┌─────────────────────────────────┐ │
│ │ Part Number *                   │ │ │
│ │ ┌─────────────────────────────┐ │ │
│ │ │ SP001                       │ │ │
│ │ └─────────────────────────────┘ │ │
│ └─────────────────────────────────┘ │
│ ┌─────────────────────────────────┐ │
│ │ Category *                      │ │ │
│ │ ┌─────────────────────────────┐ │ │
│ │ │ Connectors ▼                │ │ │
│ │ └─────────────────────────────┘ │ │
│ └─────────────────────────────────┘ │
│ ┌─────────────────────────────────┐ │
│ │ Supplier *                      │ │ │
│ │ ┌─────────────────────────────┐ │ │
│ │ │ ABB Ltd                     │ │ │
│ │ └─────────────────────────────┘ │ │
│ └─────────────────────────────────┘ │
│ ┌─────────────────────────────────┐ │
│ │ Current Stock *                 │ │ │
│ │ ┌─────────────────────────────┐ │ │
│ │ │ 5                           │ │ │
│ │ └─────────────────────────────┘ │ │
│ └─────────────────────────────────┘ │
├─────────────────────────────────────┤
│ [Cancel]        [Save Part]         │
└─────────────────────────────────────┘
```

#### **Form Input Component**
```dart
Column(
  crossAxisAlignment: CrossAxisAlignment.start,
  children: [
    Text('Part Name *', style: bodyMedium.copyWith(fontWeight: FontWeight.w600)),
    SizedBox(height: 8),
    Container(
      decoration: BoxDecoration(
        color: gray50,
        borderRadius: BorderRadius.circular(8),
        border: Border.all(color: gray300),
      ),
      child: TextField(
        decoration: InputDecoration(
          hintText: 'Enter part name',
          border: InputBorder.none,
          contentPadding: EdgeInsets.symmetric(horizontal: 16, vertical: 12),
        ),
      ),
    ),
  ],
)
```

### **4. Assign Spare Part Screen**

#### **Layout Structure**
```
┌─────────────────────────────────────┐
│ ← Assign Spare Part                 │
├─────────────────────────────────────┤
│ 📦 Select Parts                     │
│ ┌─────────────────────────────────┐ │
│ │ ☑️ SP001 - DC Connector Type 2  │ │
│ │ ☑️ SP002 - Power Module 250kW   │ │
│ │ ☐ SP003 - Cooling System Fan    │ │
│ │ ☐ SP004 - Communication Board   │ │
│ └─────────────────────────────────┘ │
├─────────────────────────────────────┤
│ 📅 Assignment Date *                │
│ ┌─────────────────────────────────┐ │
│ │ 📅 Today, Jan 15, 2024         │ │
│ └─────────────────────────────────┘ │
├─────────────────────────────────────┤
│ 📝 Reason (Optional)                │
│ ┌─────────────────────────────────┐ │
│ │ Maintenance replacement...      │ │
│ │                                 │ │
│ └─────────────────────────────────┘ │
├─────────────────────────────────────┤
│ [Cancel]        [Assign Parts]      │
└─────────────────────────────────────┘
```

### **5. Work Orders Screen**

#### **Layout Structure**
```
┌─────────────────────────────────────┐
│ 🔧 Work Orders                      │
├─────────────────────────────────────┤
│ 📊 Status Tabs                      │
│ [Active] [Completed] [Pending]      │
├─────────────────────────────────────┤
│ 📋 Orders List                      │
│ ┌─────────────────────────────────┐ │
│ │ WO-1234  Preventive Maintenance │ │
│ │ CPID002  •  Jan 15, 2024       │ │
│ │ Status: In Progress             │ │
│ │ ─────────────────────────────── │ │
│ │ WO-1235  Connector Replacement  │ │
│ │ CPID004  •  Jan 14, 2024       │ │
│ │ Status: Completed               │ │
│ └─────────────────────────────────┘ │
└─────────────────────────────────────┘
```

---

## 🎯 Interactive Components

### **1. Floating Action Button (FAB)**
```dart
FloatingActionButton(
  onPressed: () => _showAddPartModal(),
  backgroundColor: primaryRed,
  child: Icon(Icons.add, color: Colors.white),
  elevation: 6,
)
```

### **2. Status Badge Component**
```dart
Container(
  padding: EdgeInsets.symmetric(horizontal: 8, vertical: 4),
  decoration: BoxDecoration(
    color: _getStatusColor(status).withOpacity(0.1),
    borderRadius: BorderRadius.circular(4),
    border: Border.all(color: _getStatusColor(status)),
  ),
  child: Text(
    status,
    style: bodySmall.copyWith(
      color: _getStatusColor(status),
      fontWeight: FontWeight.w600,
    ),
  ),
)

Color _getStatusColor(String status) {
  switch (status.toLowerCase()) {
    case 'in stock': return success;
    case 'low stock': return warning;
    case 'out of stock': return error;
    case 'installed': return success;
    case 'available': return info;
    default: return gray500;
  }
}
```

### **3. Search Bar Component**
```dart
Container(
  margin: EdgeInsets.all(16),
  decoration: BoxDecoration(
    color: Colors.white,
    borderRadius: BorderRadius.circular(12),
    boxShadow: [
      BoxShadow(
        color: Colors.black.withOpacity(0.05),
        blurRadius: 10,
        offset: Offset(0, 2),
      ),
    ],
  ),
  child: TextField(
    decoration: InputDecoration(
      hintText: 'Search parts, orders, or stations...',
      prefixIcon: Icon(Icons.search, color: gray500),
      suffixIcon: Icon(Icons.filter_list, color: gray500),
      border: InputBorder.none,
      contentPadding: EdgeInsets.symmetric(horizontal: 16, vertical: 12),
    ),
  ),
)
```

### **4. Bottom Sheet Modal**
```dart
showModalBottomSheet(
  context: context,
  isScrollControlled: true,
  backgroundColor: Colors.transparent,
  builder: (context) => Container(
    height: MediaQuery.of(context).size.height * 0.8,
    decoration: BoxDecoration(
      color: Colors.white,
      borderRadius: BorderRadius.vertical(top: Radius.circular(20)),
    ),
    child: Column(
      children: [
        Container(
          width: 40,
          height: 4,
          margin: EdgeInsets.symmetric(vertical: 12),
          decoration: BoxDecoration(
            color: gray300,
            borderRadius: BorderRadius.circular(2),
          ),
        ),
        // Modal content here
      ],
    ),
  ),
)
```

---

## 📊 Data Visualization Components

### **1. Chart Widget (Usage Statistics)**
```dart
Container(
  height: 200,
  padding: EdgeInsets.all(16),
  decoration: BoxDecoration(
    color: Colors.white,
    borderRadius: BorderRadius.circular(12),
    boxShadow: [
      BoxShadow(
        color: Colors.black.withOpacity(0.05),
        blurRadius: 10,
        offset: Offset(0, 2),
      ),
    ],
  ),
  child: Column(
    crossAxisAlignment: CrossAxisAlignment.start,
    children: [
      Text('Usage Statistics', style: heading3),
      SizedBox(height: 16),
      Expanded(
        child: LineChart(
          LineChartData(
            gridData: FlGridData(show: false),
            titlesData: FlTitlesData(show: false),
            borderData: FlBorderData(show: false),
            lineBarsData: [
              LineChartBarData(
                spots: [
                  FlSpot(0, 3),
                  FlSpot(1, 1),
                  FlSpot(2, 4),
                  FlSpot(3, 2),
                  FlSpot(4, 5),
                ],
                isCurved: true,
                color: primaryRed,
                barWidth: 3,
                dotData: FlDotData(show: false),
                belowBarData: BarAreaData(
                  show: true,
                  color: primaryRed.withOpacity(0.1),
                ),
              ),
            ],
          ),
        ),
      ),
    ],
  ),
)
```

### **2. Progress Indicator**
```dart
Container(
  padding: EdgeInsets.all(16),
  decoration: BoxDecoration(
    color: Colors.white,
    borderRadius: BorderRadius.circular(12),
  ),
  child: Column(
    crossAxisAlignment: CrossAxisAlignment.start,
    children: [
      Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text('Stock Level', style: bodyMedium),
          Text('75%', style: bodyMedium.copyWith(fontWeight: FontWeight.w600)),
        ],
      ),
      SizedBox(height: 8),
      LinearProgressIndicator(
        value: 0.75,
        backgroundColor: gray200,
        valueColor: AlwaysStoppedAnimation<Color>(success),
        minHeight: 6,
      ),
    ],
  ),
)
```

---

## 🔔 Notification & Alert Components

### **1. Alert Banner**
```dart
Container(
  margin: EdgeInsets.all(16),
  padding: EdgeInsets.all(16),
  decoration: BoxDecoration(
    color: warning.withOpacity(0.1),
    borderRadius: BorderRadius.circular(12),
    border: Border.all(color: warning),
  ),
  child: Row(
    children: [
      Icon(Icons.warning_amber, color: warning),
      SizedBox(width: 12),
      Expanded(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text('Low Stock Alert', style: bodyMedium.copyWith(fontWeight: FontWeight.w600)),
            Text('12 parts are running low on stock', style: bodySmall),
          ],
        ),
      ),
      Icon(Icons.close, color: warning, size: 20),
    ],
  ),
)
```

### **2. Toast Notification**
```dart
void showToast(String message, {Color? backgroundColor, Color? textColor}) {
  ScaffoldMessenger.of(context).showSnackBar(
    SnackBar(
      content: Text(
        message,
        style: TextStyle(color: textColor ?? Colors.white),
      ),
      backgroundColor: backgroundColor ?? primaryRed,
      behavior: SnackBarBehavior.floating,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(8),
      ),
      margin: EdgeInsets.all(16),
      duration: Duration(seconds: 3),
    ),
  );
}
```

---

## 🎨 Animation & Transitions

### **1. Page Transitions**
```dart
// Slide transition
PageRouteBuilder(
  pageBuilder: (context, animation, secondaryAnimation) => NextPage(),
  transitionsBuilder: (context, animation, secondaryAnimation, child) {
    const begin = Offset(1.0, 0.0);
    const end = Offset.zero;
    const curve = Curves.easeInOut;

    var tween = Tween(begin: begin, end: end).chain(
      CurveTween(curve: curve),
    );

    return SlideTransition(
      position: animation.drive(tween),
      child: child,
    );
  },
)

// Fade transition
PageRouteBuilder(
  pageBuilder: (context, animation, secondaryAnimation) => NextPage(),
  transitionsBuilder: (context, animation, secondaryAnimation, child) {
    return FadeTransition(
      opacity: animation,
      child: child,
    );
  },
)
```

### **2. Loading States**
```dart
// Shimmer loading effect
Shimmer.fromColors(
  baseColor: gray200,
  highlightColor: gray100,
  child: Container(
    height: 100,
    decoration: BoxDecoration(
      color: Colors.white,
      borderRadius: BorderRadius.circular(12),
    ),
  ),
)

// Skeleton loading
Container(
  padding: EdgeInsets.all(16),
  child: Column(
    children: [
      Container(
        height: 20,
        width: double.infinity,
        decoration: BoxDecoration(
          color: gray200,
          borderRadius: BorderRadius.circular(4),
        ),
      ),
      SizedBox(height: 8),
      Container(
        height: 16,
        width: 200,
        decoration: BoxDecoration(
          color: gray200,
          borderRadius: BorderRadius.circular(4),
        ),
      ),
    ],
  ),
)
```

---

## 📱 Responsive Design Guidelines

### **Breakpoints**
```dart
class ResponsiveBreakpoints {
  static const double mobile = 480;
  static const double tablet = 768;
  static const double desktop = 1024;
}

// Usage
bool isMobile = MediaQuery.of(context).size.width < ResponsiveBreakpoints.mobile;
bool isTablet = MediaQuery.of(context).size.width >= ResponsiveBreakpoints.mobile && 
                MediaQuery.of(context).size.width < ResponsiveBreakpoints.tablet;
bool isDesktop = MediaQuery.of(context).size.width >= ResponsiveBreakpoints.tablet;
```

### **Adaptive Layouts**
```dart
// Grid layout that adapts to screen size
GridView.builder(
  gridDelegate: SliverGridDelegateWithFixedCrossAxisCount(
    crossAxisCount: isMobile ? 2 : isTablet ? 3 : 4,
    crossAxisSpacing: 16,
    mainAxisSpacing: 16,
    childAspectRatio: 1.2,
  ),
  itemBuilder: (context, index) => PartCard(),
)
```

---

## 🔧 Technical Implementation Notes

### **State Management (Provider/Riverpod)**
```dart
// Spare parts provider
class SparePartsProvider extends ChangeNotifier {
  List<SparePart> _parts = [];
  bool _isLoading = false;
  String _searchQuery = '';

  List<SparePart> get filteredParts {
    if (_searchQuery.isEmpty) return _parts;
    return _parts.where((part) => 
      part.name.toLowerCase().contains(_searchQuery.toLowerCase()) ||
      part.partNumber.toLowerCase().contains(_searchQuery.toLowerCase())
    ).toList();
  }

  void searchParts(String query) {
    _searchQuery = query;
    notifyListeners();
  }

  Future<void> loadParts() async {
    _isLoading = true;
    notifyListeners();
    
    try {
      _parts = await SparePartsService.getParts();
    } catch (e) {
      // Handle error
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }
}
```

### **API Integration**
```dart
class SparePartsService {
  static const String baseUrl = 'https://api.example.com';
  
  static Future<List<SparePart>> getParts() async {
    final response = await http.get(
      Uri.parse('$baseUrl/spare-parts'),
      headers: {'Authorization': 'Bearer $token'},
    );
    
    if (response.statusCode == 200) {
      final data = json.decode(response.body);
      return (data['parts'] as List)
          .map((json) => SparePart.fromJson(json))
          .toList();
    } else {
      throw Exception('Failed to load parts');
    }
  }
  
  static Future<void> addPart(SparePart part) async {
    final response = await http.post(
      Uri.parse('$baseUrl/spare-parts'),
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer $token',
      },
      body: json.encode(part.toJson()),
    );
    
    if (response.statusCode != 201) {
      throw Exception('Failed to add part');
    }
  }
}
```

### **Local Storage (Hive/SQLite)**
```dart
class LocalStorageService {
  static late Box _box;
  
  static Future<void> init() async {
    _box = await Hive.openBox('spare_parts');
  }
  
  static Future<void> cacheParts(List<SparePart> parts) async {
    await _box.put('parts', parts.map((p) => p.toJson()).toList());
  }
  
  static List<SparePart> getCachedParts() {
    final data = _box.get('parts', defaultValue: []);
    return (data as List).map((json) => SparePart.fromJson(json)).toList();
  }
}
```

---

## 🧪 Testing Guidelines

### **Unit Tests**
```dart
void main() {
  group('SparePartsProvider', () {
    late SparePartsProvider provider;
    
    setUp(() {
      provider = SparePartsProvider();
    });
    
    test('should filter parts by search query', () {
      // Arrange
      provider._parts = [
        SparePart(name: 'DC Connector', partNumber: 'SP001'),
        SparePart(name: 'Power Module', partNumber: 'SP002'),
      ];
      
      // Act
      provider.searchParts('DC');
      
      // Assert
      expect(provider.filteredParts.length, 1);
      expect(provider.filteredParts.first.name, 'DC Connector');
    });
  });
}
```

### **Widget Tests**
```dart
void main() {
  testWidgets('should display spare parts list', (WidgetTester tester) async {
    // Arrange
    final mockParts = [
      SparePart(name: 'DC Connector', partNumber: 'SP001'),
    ];
    
    // Act
    await tester.pumpWidget(
      MaterialApp(
        home: SparePartsList(parts: mockParts),
      ),
    );
    
    // Assert
    expect(find.text('DC Connector'), findsOneWidget);
    expect(find.text('SP001'), findsOneWidget);
  });
}
```

---

## 📋 Implementation Checklist

### **Phase 1: Core Setup**
- [ ] Project initialization with Flutter
- [ ] Design system implementation
- [ ] Navigation structure setup
- [ ] State management configuration
- [ ] API service layer

### **Phase 2: Core Features**
- [ ] Home dashboard screen
- [ ] Inventory list screen
- [ ] Add spare part functionality
- [ ] Search and filter capabilities
- [ ] Basic CRUD operations

### **Phase 3: Advanced Features**
- [ ] Assign spare parts functionality
- [ ] Work orders management
- [ ] Analytics and reporting
- [ ] Offline support
- [ ] Push notifications

### **Phase 4: Polish & Optimization**
- [ ] Performance optimization
- [ ] Accessibility improvements
- [ ] Error handling
- [ ] Loading states
- [ ] Animations and transitions

### **Phase 5: Testing & Deployment**
- [ ] Unit tests
- [ ] Widget tests
- [ ] Integration tests
- [ ] Performance testing
- [ ] App store deployment

---

## 🎯 Success Metrics

### **User Experience Metrics**
- App launch time < 3 seconds
- Screen transition time < 500ms
- Form submission success rate > 95%
- User task completion rate > 90%
- Crash rate < 1%

### **Performance Metrics**
- Memory usage < 100MB
- Battery drain < 5% per hour
- Network efficiency (minimal API calls)
- Offline functionality coverage > 80%
- Data synchronization accuracy > 99%

### **Business Metrics**
- User adoption rate
- Feature usage statistics
- User retention rate
- Support ticket reduction
- Operational efficiency improvement

---

This comprehensive design prompt provides a complete blueprint for building a Flutter mobile app for spare management with modern UI/UX principles, responsive design, and robust technical implementation guidelines.

