import { state, setState, subscribe } from './state.js';
import { updateMapFromItinerary, updateMapTheme } from './map.js';

const elements = {
    // Buttons
    generateBtn: document.getElementById('generate-btn'),
    themeToggleBtn: document.getElementById('theme-toggle-btn'),
    interestPills: document.getElementById('interest-pills'),

    // Containers
    itineraryContainer: document.getElementById('itinerary-container'),
    itineraryPlaceholder: document.getElementById('itinerary-placeholder'),
    loadingSpinner: document.getElementById('loading-spinner'),

    // Form
    itineraryForm: document.getElementById('itinerary-form'),
    destinationInput: document.getElementById('destination'),
    daysInput: document.getElementById('days'),
};

/**
 * Initializes all UI related event listeners.
 */
export function initUI() {
    elements.themeToggleBtn.addEventListener('click', toggleTheme);
    elements.interestPills.addEventListener('click', handleInterestPillClick);

    // Set initial theme
    updateTheme(state.theme);

    // Subscribe to state changes to keep UI in sync
    subscribe(render);
}

/**
 * Main render function to update the UI based on state.
 */
function render() {
    renderItinerary();
    updateMapFromItinerary();
    updateTheme(state.theme);
}

/**
 * Renders the current itinerary to the DOM.
 */
function renderItinerary() {
    if (!state.currentItinerary) {
        elements.itineraryContainer.classList.add('hidden');
        elements.itineraryPlaceholder.classList.remove('hidden');
        return;
    }

    const { schedule, hotel, tips } = state.currentItinerary;

    let html = schedule.map(day => `
        <div class="itinerary-day bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 mb-4">
            <h3 class="text-xl font-bold text-gray-900 dark:text-white mb-3">${day.day}</h3>
            <div class="space-y-3">
                ${renderSlot('Morning', day.morning)}
                ${renderSlot('Afternoon', day.afternoon)}
            </div>
        </div>
    `).join('');

    if (hotel) {
        html += `
            <div class="itinerary-day bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 mb-4">
                <h3 class="text-xl font-bold text-gray-900 dark:text-white mb-3">🏨 Accommodation</h3>
                <p>${hotel.name}</p>
            </div>
        `;
    }
    if (tips && tips.length > 0) {
        html += `
            <div class="itinerary-day bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 mb-4">
                <h3 class="text-xl font-bold text-gray-900 dark:text-white mb-3">💡 Travel Tips</h3>
                <ul class="list-disc list-inside space-y-1 text-gray-700 dark:text-gray-300">
                    ${tips.map(tip => `<li>${tip}</li>`).join('')}
                </ul>
            </div>
        `;
    }

    elements.itineraryContainer.innerHTML = html;
    elements.itineraryContainer.classList.remove('hidden');
    elements.itineraryPlaceholder.classList.add('hidden');
}

function renderSlot(title, slot) {
    if (!slot || !slot.activity) return '';
    return `
        <div>
            <h4 class="font-semibold text-indigo-600 dark:text-indigo-400">${title}</h4>
            <p>${slot.activity.name}</p>
            ${slot.restaurant ? `<p class="text-sm text-gray-600 dark:text-gray-400">Lunch at: ${slot.restaurant.name}</p>` : ''}
        </div>
    `;
}


/**
 * Toggles the color theme between light and dark.
 */
function toggleTheme() {
    const newTheme = state.theme === 'light' ? 'dark' : 'light';
    setState({ theme: newTheme });
}

/**
 * Updates the theme on the body and the map.
 * @param {'light' | 'dark'} theme
 */
function updateTheme(theme) {
    const htmlEl = document.documentElement;
    if (theme === 'dark') {
        htmlEl.classList.add('dark');
        elements.themeToggleBtn.innerHTML = '☀️'; // Sun icon
    } else {
        htmlEl.classList.remove('dark');
        elements.themeToggleBtn.innerHTML = '🌙'; // Moon icon
    }
    updateMapTheme(theme);
}

/**
 * Handles clicks on the interest pills.
 * @param {Event} e
 */
function handleInterestPillClick(e) {
    if (e.target.classList.contains('pill')) {
        const pill = e.target;
        const interest = pill.dataset.interest;
        pill.classList.toggle('active');

        const currentInterests = state.activeInterests;
        if (pill.classList.contains('active')) {
            currentInterests.push(interest);
        } else {
            const index = currentInterests.indexOf(interest);
            if (index > -1) {
                currentInterests.splice(index, 1);
            }
        }
        setState({ activeInterests: currentInterests });
    }
}

/**
 * Shows or hides the loading spinner.
 * @param {boolean} isLoading
 */
export function showLoading(isLoading) {
    if (isLoading) {
        elements.loadingSpinner.classList.remove('hidden');
        elements.generateBtn.disabled = true;
        elements.generateBtn.textContent = 'Generating...';
        elements.itineraryContainer.classList.add('hidden');
        elements.itineraryPlaceholder.classList.add('hidden');
    } else {
        elements.loadingSpinner.classList.add('hidden');
        elements.generateBtn.disabled = false;
        elements.generateBtn.textContent = 'Generate Itinerary';
    }
}

/**
 * Returns the current form values.
 * @returns {{destination: string, days: number}}
 */
export function getFormValues() {
    const destination = elements.destinationInput.value;
    const days = parseInt(elements.daysInput.value, 10);
    return { destination, days };
}

/**
 * Returns the form element.
 * @returns {HTMLFormElement}
 */
export function getItineraryForm() {
    return elements.itineraryForm;
}
