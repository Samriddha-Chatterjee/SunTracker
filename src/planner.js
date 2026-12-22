import * as SunCalc from 'suncalc';

// Default location: Kolkata
let latitude = Number(localStorage.getItem('latitude')) || 22.5726;
let longitude = Number(localStorage.getItem('longitude')) || 88.3639;

// Format time
function formatTime(date) {
    return date.toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
    });
}

// Calculate solar events
function updatePlanner() {
    const selectedDate = document.getElementById('planner-date').value;

    if (!selectedDate) return;

    const date = new Date(selectedDate + 'T12:00:00');

    const times = SunCalc.getTimes(
        date,
        latitude,
        longitude
    );

    const timeline = document.getElementById('timeline-track');
    timeline.innerHTML = '';

    const dayStart = new Date(date);
    dayStart.setHours(0, 0, 0, 0);

    const dayLength = 24 * 60 * 60 * 1000;

    function addTimelineMarker(label, time) {
        if (!time || isNaN(time.getTime())) return;

        const position = ((time - dayStart) / dayLength) * 100;

        const marker = document.createElement('div');
        marker.className = 'timeline-marker';
        marker.style.left = `${position}%`;

        const markerLabel = document.createElement('span');
        markerLabel.textContent = label;

        marker.appendChild(markerLabel);
        timeline.appendChild(marker);
    }

    addTimelineMarker('Sunrise', times.sunrise);
    addTimelineMarker('Solar Noon', times.solarNoon);
    addTimelineMarker('Sunset', times.sunset);

    function addTimelineInterval(start, end, className) {
        if (!start || !end || isNaN(start) || isNaN(end)) return;

        const startPosition = ((start - dayStart) / dayLength) * 100;
        const endPosition = ((end - dayStart) / dayLength) * 100;

        const interval = document.createElement('div');
        interval.className = `timeline-interval ${className}`;
        interval.style.left = `${startPosition}%`;
        interval.style.width = `${endPosition - startPosition}%`;

        timeline.appendChild(interval);
    }

    addTimelineInterval(times.sunrise, times.goldenHourEnd, 'golden');
    addTimelineInterval(times.goldenHour, times.sunset, 'golden');

    addTimelineInterval(times.nauticalDawn, times.dawn, 'blue');
    addTimelineInterval(times.dusk, times.nauticalDusk, 'blue');

    document.getElementById('planner-sunrise').textContent =
        formatTime(times.sunrise);

    document.getElementById('planner-noon').textContent =
        formatTime(times.solarNoon);

    document.getElementById('planner-sunset').textContent =
        formatTime(times.sunset);

    document.getElementById('planner-golden-morning').textContent =
        formatTime(times.sunrise) + ' – ' + formatTime(times.goldenHourEnd);

    document.getElementById('planner-golden-evening').textContent =
        formatTime(times.goldenHour) + ' – ' + formatTime(times.sunset);

    document.getElementById('planner-blue-morning').textContent =
        formatTime(times.nauticalDawn) + ' – ' + formatTime(times.dawn);

    document.getElementById('planner-blue-evening').textContent =
        formatTime(times.dusk) + ' – ' + formatTime(times.nauticalDusk);
}

// Set default date to today
const dateInput = document.getElementById('planner-date');

dateInput.value = new Date().toLocaleDateString('en-CA');

// Listen for date changes
dateInput.addEventListener('change', updatePlanner);

function updatePlannerLocation() {
    latitude = Number(localStorage.getItem('latitude')) || 22.5726;
    longitude = Number(localStorage.getItem('longitude')) || 88.3639;

    document.getElementById('planner-location-name').textContent =
        `${latitude.toFixed(4)}°, ${longitude.toFixed(4)}°`;


    document.getElementById('manual-latitude').value = latitude;
    document.getElementById('manual-longitude').value = longitude;
    updatePlanner();
}

document.getElementById('planner-locate-button').addEventListener('click', () => {
    if (!navigator.geolocation) {
        alert('Geolocation is not supported by your browser.');
        return;
    }

document.getElementById('apply-coordinates').addEventListener('click', () => {
    const lat = Number(document.getElementById('manual-latitude').value);
    const lon = Number(document.getElementById('manual-longitude').value);

    if (
        !Number.isFinite(lat) ||
        !Number.isFinite(lon) ||
        lat < -90 || lat > 90 ||
        lon < -180 || lon > 180
    ) {
        alert('Please enter valid coordinates.');
        return;
    }

    latitude = lat;
    longitude = lon;

    localStorage.setItem('latitude', latitude);
    localStorage.setItem('longitude', longitude);

    updatePlannerLocation();
});

    navigator.geolocation.getCurrentPosition(
        (position) => {
            latitude = position.coords.latitude;
            longitude = position.coords.longitude;

            localStorage.setItem('latitude', latitude);
            localStorage.setItem('longitude', longitude);

            updatePlannerLocation();
        },
        (error) => {
            alert('Could not retrieve your location: ' + error.message);
        }
    );
});

window.addEventListener('pageshow', () => {
    updatePlannerLocation();
});

updatePlannerLocation();

// Initial calculation
//updatePlanner();

