// src/services/api.js

import moment from 'moment';

const API_URL = "https://date.nager.at/api/v3";
const CACHE_KEY = "phHolidays";
const CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours in milliseconds

/**
 * Fetches Philippine public holidays for the current year, using a cache 
 * stored in localStorage.
 * * @returns {Promise<Array>} A promise that resolves to an array of holiday events.
 */
export async function fetchPhHolidays() {
  const year = new Date().getFullYear();
  const cachedData = localStorage.getItem(CACHE_KEY);
  const cachedTimestamp = localStorage.getItem(`${CACHE_KEY}Timestamp`);
  const now = new Date().getTime();

  // 1. Check Cache
  if (cachedData && cachedTimestamp && now - cachedTimestamp < CACHE_DURATION) {
    console.log("✅ Using cached holidays from API service.");
    // NOTE: Need to convert stored date strings back to Date objects for react-big-calendar
    return JSON.parse(cachedData).map(event => ({
      ...event,
      start: new Date(event.start),
      end: new Date(event.end),
    }));
  }

  // 2. Fetch from API if cache is expired or missing
  console.log("🌐 Fetching holidays from Nager API via service...");
  try {
    const response = await fetch(`${API_URL}/PublicHolidays/${year}/PH`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const data = await response.json();

    const holidayEvents = data.map((holiday) => ({
      title: holiday.localName,
      // Ensure date strings are consistently parsed/stored
      start: holiday.date, 
      end: holiday.date,
      allDay: true,
      type: "holiday",
    }));

    // 3. Store in Cache
    localStorage.setItem(CACHE_KEY, JSON.stringify(holidayEvents));
    localStorage.setItem(`${CACHE_KEY}Timestamp`, now.toString());
    
    // Return events with dates converted to Date objects
    return holidayEvents.map(event => ({
        ...event,
        start: new Date(event.start),
        end: new Date(event.end),
    }));

  } catch (err) {
    console.error("❌ Error fetching holidays in API service:", err);
    // Fallback: If fetch fails, try to return any available cached data
    if (cachedData) {
        return JSON.parse(cachedData).map(event => ({
            ...event,
            start: new Date(event.start),
            end: new Date(event.end),
        }));
    }
    return [];
  }
}