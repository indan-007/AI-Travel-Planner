const DB_NAME = 'AI-Travel-Planner';
const DB_VERSION = 1;
const STORE_NAME = 'itineraries';

let db;

/**
 * Opens and initializes the IndexedDB database.
 * @returns {Promise<IDBDatabase>}
 */
function openDB() {
    return new Promise((resolve, reject) => {
        if (db) {
            return resolve(db);
        }

        const request = indexedDB.open(DB_NAME, DB_VERSION);

        request.onerror = (event) => {
            console.error('Database error:', event.target.error);
            reject('Error opening database');
        };

        request.onsuccess = (event) => {
            db = event.target.result;
            resolve(db);
        };

        request.onupgradeneeded = (event) => {
            const tempDb = event.target.result;
            if (!tempDb.objectStoreNames.contains(STORE_NAME)) {
                tempDb.createObjectStore(STORE_NAME, { keyPath: 'id' });
            }
            // Future migrations can be handled here based on oldVersion
        };
    });
}

/**
 * Saves an itinerary to the database.
 * @param {import('./state.js').Itinerary} itinerary
 * @returns {Promise<void>}
 */
export async function saveItinerary(itinerary) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
        const transaction = db.transaction([STORE_NAME], 'readwrite');
        const store = transaction.objectStore(STORE_NAME);
        const request = store.put(itinerary);

        request.onsuccess = () => resolve();
        request.onerror = (event) => {
            console.error('Error saving itinerary:', event.target.error);
            reject('Error saving itinerary');
        };
    });
}

/**
 * Retrieves all saved itineraries from the database.
 * @returns {Promise<import('./state.js').Itinerary[]>}
 */
export async function getSavedItineraries() {
    const db = await openDB();
    return new Promise((resolve, reject) => {
        const transaction = db.transaction([STORE_NAME], 'readonly');
        const store = transaction.objectStore(STORE_NAME);
        const request = store.getAll();

        request.onsuccess = () => {
            // Sort by creation date, newest first
            const sorted = request.result.sort((a, b) => b.createdAt - a.createdAt);
            resolve(sorted);
        }
        request.onerror = (event) => {
            console.error('Error getting itineraries:', event.target.error);
            reject('Error getting itineraries');
        };
    });
}

/**
 * Deletes an itinerary from the database.
 * @param {string} itineraryId
 * @returns {Promise<void>}
 */
export async function deleteItinerary(itineraryId) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
        const transaction = db.transaction([STORE_NAME], 'readwrite');
        const store = transaction.objectStore(STORE_NAME);
        const request = store.delete(itineraryId);

        request.onsuccess = () => resolve();
        request.onerror = (event) => {
            console.error('Error deleting itinerary:', event.target.error);
            reject('Error deleting itinerary');
        };
    });
}
