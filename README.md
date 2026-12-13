# IronLog

IronLog is a fitness and workout tracking web application built to help users organize their training, record exercise performance, and monitor workout progress.

## Features

- **User Authentication:** Register and log in using Supabase authentication.
- **Workout Management:** Create, view, edit, and delete workout sessions.
- **Exercise Library:** Add, edit, delete, search, and filter exercises by muscle group.
- **Workout Recording:** Record exercises, sets, repetitions, weights, and notes.
- **Progress Tracking:** View weekly workout activity through an interactive chart.
- **Offline Support:** Access cached information and record supported workout changes while offline. Changes are queued for synchronization when the connection returns.
- **Responsive Interface:** Use IronLog on desktop and mobile devices.

## Technologies Used

- React 19
- JavaScript
- Vite
- CSS
- Supabase (authentication and database)
- IndexedDB with the `idb` library (local storage)
- Recharts (progress charts)
- vite-plugin-pwa and Workbox (Progressive Web App and offline support)
- Lucide React (icons)

## Data Storage and State Management

IronLog uses Supabase as its main backend database and authentication service.

React state manages information displayed in the interface, including workouts, exercises, loading states, forms, and progress data.

IndexedDB stores local copies of supported information so users can access cached data and make certain workout changes without an internet connection. Pending changes are synchronized with Supabase when connectivity returns.

Supabase Row Level Security (RLS) policies help ensure authenticated users can access only their own records.

## Live Website

https://iron-log-lyart.vercel.app/

## GitHub Repository

https://github.com/TheFuhrer-leader/IronLog

## Installation and Local Setup

1. Clone the repository:

   `git clone https://github.com/TheFuhrer-leader/IronLog.git`

2. Open the project directory:

   `cd IronLog`

3. Install dependencies:

   `npm install`

4. Create a `.env` file in the project root.

5. Add your Supabase project credentials:

   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your_supabase_publishable_key
   ```

6. Start the development server:

   `npm run dev`

7. Open the local URL provided by Vite in your browser.

## Available Commands

| Command | Purpose |
|---|---|
| `npm run dev` | Starts the development server |
| `npm run build` | Creates a production build |
| `npm run preview` | Previews the production build |
| `npm run lint` | Checks the code with ESLint |
| `npm test` | Runs automated tests |

## Testing

The project includes automated tests for weekly workout calculations, including:

- Counting workouts on the correct days of the week.
- Returning zero sessions when no workout records exist.

The production build was also tested using Vite.

## Current Limitations

- An internet connection is required for authentication and online database operations.
- Exercise creation, editing, and deletion require an internet connection.
- Offline support currently focuses on cached information and supported workout changes.
- The application could benefit from additional automated tests and further performance optimization.

## Future Improvements

- Add more detailed progress charts and statistics.
- Expand offline support to exercise management.
- Add personal training goals and workout reminders.
- Improve automated test coverage.
- Optimize application loading performance.

## Security

Supabase credentials should be configured through environment variables. Never commit private credentials or secret keys to the GitHub repository.

