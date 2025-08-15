/**
 * @typedef {Object} POI
 * @property {string} id
 * @property {string} name
 * @property {number} lat
 * @property {number} lon
 * @property {string[]} [tags]
 * @property {string} [budget]
 */

/**
 * @typedef {Object} ItineraryDay
 * @property {string} day
 * @property {Object} morning
 * @property {POI} morning.activity
 * @property {POI} morning.restaurant
 * @property {Object} afternoon
 * @property {POI} afternoon.activity
 * @property {POI} afternoon.restaurant
 */

/**
 * @typedef {Object} Itinerary
 * @property {string} id
 * @property {string} destination
 * @property {number} days
 * @property {string[]} interests
 * @property {ItineraryDay[]} schedule
 * @property {POI} hotel
 * @property {string[]} tips
 * @property {number} createdAt
 */

/**
 * The global state of the application.
 */
export const state = {
    /** @type {Itinerary | null} */
    currentItinerary: null,

    /** @type {Itinerary[]} */
    savedItineraries: [],

    /** @type {string[]} */
    activeInterests: [],

    /** @type {'light' | 'dark'} */
    theme: 'dark',

    /** @type {any | null} */
    map: null, // Leaflet map instance
};

/**
 * A simple publish-subscribe system for state changes.
 */
const subscribers = new Set();

export const subscribe = (callback) => {
    subscribers.add(callback);
    return () => subscribers.delete(callback); // Returns an unsubscribe function
};

const notify = () => {
    for (const callback of subscribers) {
        callback(state);
    }
};

/**
 * Updates a part of the state and notifies subscribers.
 * @param {Partial<typeof state>} newState
 */
export const setState = (newState) => {
    Object.assign(state, newState);
    notify();
};
