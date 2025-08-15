const availableCities = ['paris', 'tokyo', 'new_york'];

/**
 * Mocks a geocoding service by checking for available sample data.
 * It fetches the corresponding POI JSON file for a given destination.
 *
 * @param {string} destination The name of the destination city.
 * @returns {Promise<Object|null>} A promise that resolves with the city's data object, or null if not found.
 */
export async function geocodeDestination(destination) {
    const citySlug = destination.trim().toLowerCase().replace(/\s+/g, '_');

    if (!availableCities.includes(citySlug)) {
        console.warn(`No data available for destination: ${destination}`);
        alert(`Sorry, we don't have data for "${destination}" yet. Please try Paris, Tokyo, or New York.`);
        return null;
    }

    try {
        const response = await fetch(`/data/samples/${citySlug}.json`);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        return data;
    } catch (error) {
        console.error(`Failed to load data for ${citySlug}:`, error);
        return null;
    }
}
