import { state, setState } from './state.js';

let map;
let markersLayer;

const TILE_LAYERS = {
    light: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    dark: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
};

const TILE_LAYER_ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

/**
 * Initializes the Leaflet map.
 */
export function initMap() {
    map = L.map('map').setView([48.8566, 2.3522], 13); // Default to Paris

    L.tileLayer(TILE_LAYERS[state.theme], {
        attribution: TILE_LAYER_ATTRIBUTION,
        maxZoom: 19,
    }).addTo(map);

    markersLayer = L.markerClusterGroup().addTo(map);

    setState({ map });
}

/**
 * Updates the map tile layer based on the current theme.
 * @param {'light' | 'dark'} theme
 */
export function updateMapTheme(theme) {
    if (!map) return;

    // Find the current tile layer and remove it
    map.eachLayer(layer => {
        if (layer instanceof L.TileLayer) {
            layer.remove();
        }
    });

    // Add the new tile layer
    L.tileLayer(TILE_LAYERS[theme], {
        attribution: TILE_LAYER_ATTRIBUTION,
        maxZoom: 19,
    }).addTo(map);
}

/**
 * Clears all markers from the map.
 */
function clearMarkers() {
    if (markersLayer) {
        markersLayer.clearLayers();
    }
}

/**
 * Updates the map with markers from the current itinerary and fits the view.
 */
export function updateMapFromItinerary() {
    if (!map || !state.currentItinerary) return;

    clearMarkers();

    const { schedule, hotel } = state.currentItinerary;
    const allPois = [];

    // Collect all POIs from the schedule
    schedule.forEach(day => {
        if (day.morning.activity) allPois.push(day.morning.activity);
        if (day.morning.restaurant) allPois.push(day.morning.restaurant);
        if (day.afternoon.activity) allPois.push(day.afternoon.activity);
        if (day.afternoon.restaurant) allPois.push(day.afternoon.restaurant);
    });

    // Add hotel POI
    if (hotel) {
        allPois.push(hotel);
    }

    if (allPois.length === 0) return;

    const bounds = [];
    allPois.forEach(poi => {
        if (poi && poi.lat && poi.lon) {
            const marker = L.marker([poi.lat, poi.lon]);
            marker.bindPopup(`<b>${poi.name}</b>`);
            markersLayer.addLayer(marker);
            bounds.push([poi.lat, poi.lon]);
        }
    });

    // Fit map to bounds
    if (bounds.length > 0) {
        map.fitBounds(bounds, { padding: [50, 50] });
    }
}
