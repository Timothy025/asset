# OpenStreetMap Integration Setup

## Getting Started

The Add Charging Station page now uses OpenStreetMap with Leaflet for mapping functionality. No API key is required!

### 1. Features

The OpenStreetMap integration provides:

- **Interactive Map**: Always visible on the right side of the form
- **Automatic Address Lookup**: When coordinates are entered, address is automatically populated using Nominatim
- **Draggable Marker**: Users can drag the marker to set location
- **Click to Place**: Click anywhere on map to place marker
- **Real-time Updates**: Coordinates update automatically when marker moves
- **No API Key Required**: Completely free to use

### 2. Technology Stack

- **Leaflet**: Open-source JavaScript library for interactive maps
- **React Leaflet**: React components for Leaflet
- **OpenStreetMap**: Free, open-source map data
- **Nominatim**: Free geocoding service for address lookup

### 3. Usage

1. Enter coordinates in the Latitude/Longitude fields and press Enter
2. The map will update to show the location
3. Address fields will be automatically populated
4. Drag the marker or click on the map to change location
5. All form fields will update automatically

### 4. Benefits over Google Maps

- **No API Key Required**: No need to register or manage API keys
- **Completely Free**: No usage limits or billing concerns
- **Open Source**: Transparent and community-driven
- **Privacy Friendly**: No tracking or data collection
- **Reliable**: No risk of API key expiration or quota limits

### 5. Troubleshooting

If the map doesn't load:
1. Check your internet connection
2. Check the browser console for any error messages
3. Ensure the Leaflet CSS and JS files are loading properly
4. Try refreshing the page

### 6. Customization

You can customize the map by:
- Changing the tile layer URL in the TileLayer component
- Adjusting the default zoom level and center coordinates
- Modifying the marker icon and styling
- Adding additional map controls or layers
