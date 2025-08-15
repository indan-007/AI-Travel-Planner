/**
 * A mock AI adapter that generates an itinerary from a predefined set of POIs.
 * @param {object} options
 * @param {string} options.destination
 * @param {number} options.days
 * @param {string[]} options.interests
 * @param {object} cityData - The raw data for the city from the JSON file.
 * @returns {Promise<import('../state.js').Itinerary>}
 */
async function mockGenerator(options, cityData) {
    const { destination, days, interests } = options;
    const { attractions, restaurants, hotels, tips } = cityData;

    // Filter attractions based on interests
    const filteredAttractions = interests.length > 0
        ? attractions.filter(a => a.tags.some(tag => interests.includes(tag)))
        : attractions;

    // A simple shuffle to make itineraries feel different each time
    const shuffle = (arr) => arr.sort(() => 0.5 - Math.random());
    const shuffledAttractions = shuffle([...filteredAttractions]);
    const shuffledRestaurants = shuffle([...restaurants]);

    const schedule = [];
    for (let i = 0; i < days; i++) {
        const daySchedule = {
            day: `Day ${i + 1}`,
            morning: {
                activity: shuffledAttractions.pop() || attractions[i % attractions.length],
                restaurant: shuffledRestaurants.find(r => r.budget === 'medium') || restaurants[0],
            },
            afternoon: {
                activity: shuffledAttractions.pop() || attractions[(i + 1) % attractions.length],
                restaurant: shuffledRestaurants.find(r => r.budget === 'low') || restaurants[1],
            }
        };
        schedule.push(daySchedule);
    }

    // Select a hotel (mock logic: just pick the first one)
    const hotel = hotels[0] || null;

    return {
        id: `itinerary_${Date.now()}`,
        destination: destination,
        days: days,
        interests: interests,
        schedule: schedule,
        hotel: hotel,
        tips: tips || [],
        createdAt: Date.now()
    };
}

/**
 * Placeholder for a real OpenAI API call.
 * This function is not implemented and will fall back to the mock generator.
 * @param {object} options
 * @returns {Promise<null>}
 */
async function openaiGenerator(options) {
    // In a real implementation, you would get the key from a meta tag
    // const apiKey = document.querySelector('meta[data-openai-key]')?.dataset.openaiKey;
    // if (!apiKey) {
    //     console.warn("OpenAI API key not found. Falling back to mock generator.");
    //     return null;
    // }
    console.warn("OpenAI generator is not implemented. Falling back to mock generator.");
    return null; // Fallback to mock
}


/**
 * The main AI adapter function. It tries the preferred generator first,
 * then falls back to the mock generator.
 * @param {object} options
 * @param {string} options.destination
 * @param {number} options.days
 * @param {string[]} options.interests
 * @param {object} cityData
 * @param {'mock' | 'openai'} [generator='mock']
 * @returns {Promise<import('../state.js').Itinerary|null>}
 */
export async function generateItinerary(options, cityData, generator = 'mock') {
    let itinerary = null;
    try {
        if (generator === 'openai') {
            itinerary = await openaiGenerator(options, cityData);
        }

        // Fallback to mock if the preferred generator fails or returns null
        if (!itinerary) {
            itinerary = await mockGenerator(options, cityData);
        }

        return itinerary;

    } catch (error) {
        console.error(`Error generating itinerary with ${generator}:`, error);
        // Final fallback in case of any unexpected error
        try {
            return await mockGenerator(options, cityData);
        } catch (mockError) {
            console.error('Fatal: Mock generator also failed:', mockError);
            return null;
        }
    }
}
