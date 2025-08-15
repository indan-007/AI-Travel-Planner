import { setState, state } from './state.js';
import { initUI, showLoading, getFormValues, getItineraryForm } from './ui.js';
import { initMap } from './map.js';
import { geocodeDestination } from './geo.js';
import { generateItinerary } from './adapters/ai.js';

/**
 * Main application initialization function.
 */
function main() {
    // Initialize UI components and event listeners
    initUI();

    // Initialize the map
    initMap();

    // Register the service worker for PWA capabilities
    registerServiceWorker();

    // Set up the main form submission handler
    const itineraryForm = getItineraryForm();
    itineraryForm.addEventListener('submit', handleItineraryGeneration);
}

/**
 * Handles the form submission to generate a new itinerary.
 * @param {Event} event
 */
async function handleItineraryGeneration(event) {
    event.preventDefault();
    showLoading(true);

    try {
        const { destination, days } = getFormValues();
        const { activeInterests } = state;

        // 1. Geocode the destination to get city data
        const cityData = await geocodeDestination(destination);
        if (!cityData) {
            // Error is handled in geocodeDestination
            return;
        }

        // 2. Generate the itinerary using the AI adapter
        const itinerary = await generateItinerary(
            { destination, days, interests: activeInterests },
            cityData,
            'mock' // Use the mock generator
        );

        if (itinerary) {
            // 3. Update the global state
            setState({ currentItinerary: itinerary });
        } else {
            alert('Could not generate an itinerary. Please try different options.');
        }

    } catch (error) {
        console.error('An error occurred during itinerary generation:', error);
        alert('An unexpected error occurred. Please try again.');
    } finally {
        showLoading(false);
    }
}

/**
 * Registers the service worker.
 */
function registerServiceWorker() {
    if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
            navigator.serviceWorker.register('/sw.js')
                .then(registration => {
                    console.log('ServiceWorker registration successful with scope: ', registration.scope);
                })
                .catch(error => {
                    console.log('ServiceWorker registration failed: ', error);
                });
        });
    }
}

// Run the main function when the DOM is ready
document.addEventListener('DOMContentLoaded', main);
