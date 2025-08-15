# AI Travel Planner

A modern, static, Progressive Web App (PWA) for generating multi-day travel itineraries. This project is built with vanilla HTML, CSS (Tailwind), and JavaScript (ES Modules), and is designed to be fully client-side. It features offline capabilities, is installable, and adheres to strict security and accessibility standards.

## Features

-   **Dynamic Itinerary Generation**: Enter a destination and duration to get a detailed multi-day travel plan.
-   **Refine Your Trip**: Filter activities based on interests like "Foodie," "History," "Adventure," etc.
-   **Interactive Map View**: Visualizes the itinerary on a Leaflet map with marker clustering.
-   **Light/Dark Mode**: A sleek theme toggle for user preference.
-   **PWA & Offline First**: Install the app on your device and access your plans even without an internet connection, thanks to the service worker.
-   **Save & Share (Planned)**: Future features include saving itineraries to your device (IndexedDB) and sharing them via a compressed URL hash.
-   **Printable Export**: A print-friendly stylesheet allows you to easily save your itinerary as a PDF.
-   **Secure by Design**: Implements a strict Content Security Policy (CSP) and Subresource Integrity (SRI) for all third-party scripts and styles.

## How to Run

This is a fully static web application. No build step or server is required.

1.  Clone this repository.
2.  Open the `index.html` file in any modern web browser.

Alternatively, you can use a simple local server (like Python's `http.server` or the VS Code Live Server extension) to avoid potential issues with browser security policies related to local file access (`file:///`).

## Technical Details

### Architecture

The application is built using a modular JavaScript structure:
-   `main.js`: The application's entry point.
-   `state.js`: A simple global state management module with a pub/sub pattern.
-   `ui.js`: Handles all DOM manipulation and UI event listeners.
-   `map.js`: A wrapper for all Leaflet map functionalities.
-   `store.js`: Manages storing and retrieving data from IndexedDB.
-   `geo.js`: A mock geocoding module to find POI data for a given city.
-   `adapters/ai.js`: Contains the logic for generating itineraries.

### AI Adapter

The AI logic is abstracted into an adapter system in `js/adapters/ai.js`.

-   **`mock` Generator**: This is the default generator. It uses the sample data from `/data/samples/*.json` to create a plausible itinerary. It shuffles the points of interest to provide some variability.
-   **`openai` Generator**: This is a placeholder for integrating a real generative AI. To enable it, you would:
    1.  Add your OpenAI API key to the `index.html` file in a meta tag:
        ```html
        <meta data-openai-key="YOUR_API_KEY_HERE">
        ```
    2.  Update the `handleItineraryGeneration` function in `main.js` to call the generator with `'openai'`.
    3.  Implement the API call logic within the `openaiGenerator` function in `js/adapters/ai.js`.

The system is designed with a graceful fallback, so if the `openai` generator fails or is not configured, it will automatically use the `mock` generator.

### Security

-   **Content Security Policy (CSP)**: A meta tag in `index.html` defines a strict CSP to prevent cross-site scripting (XSS) and other injection attacks. It specifies allowed sources for scripts, styles, images, and other resources.
-   **Subresource Integrity (SRI)**: All third-party libraries loaded from CDNs (Tailwind, Leaflet) include an `integrity` attribute. This ensures that the files fetched by the browser have not been tampered with.

### PWA & Offline

The application is a fully-featured Progressive Web App:
-   **Manifest (`manifest.webmanifest`)**: Provides the necessary metadata for the app to be installable on a user's home screen or desktop.
-   **Service Worker (`sw.js`)**: A service worker script caches all core application assets (HTML, CSS, JS, icons). This allows the app to load instantly and work offline. Saved itineraries (using IndexedDB) will also be available offline.

---

This project was built by Jules, an AI software engineer.
