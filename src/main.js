import * as SunCalc from 'suncalc';
import './style.css';

// Kolkata coordinates (temporary)
let latitude = 22.5726;
let longitude = 88.3639;

// Format time
function formatTime(date) {
    return date.toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
    });
}

// Calculate and display sunrise/sunset
function updateSolarTimes() {
    const now = new Date();
    const times = SunCalc.getTimes(now, latitude, longitude);

    document.getElementById('sunrise').textContent =
        formatTime(times.sunrise);

    document.getElementById('sunset').textContent =
        formatTime(times.sunset);

    document.getElementById('golden-morning').textContent =
        formatTime(times.sunrise) + ' – ' + formatTime(times.goldenHourEnd);

    document.getElementById('golden-evening').textContent =
        formatTime(times.goldenHour) + ' – ' + formatTime(times.sunset);

    document.getElementById('blue-morning').textContent =
        formatTime(times.nauticalDawn) + ' – ' + formatTime(times.dawn);

    document.getElementById('blue-evening').textContent =
        formatTime(times.dusk) + ' – ' + formatTime(times.nauticalDusk);
}

// Update live clock and solar position
function updateLivePosition() {
    const now = new Date();

    const position = SunCalc.getPosition(
        now,
        latitude,
        longitude
    );

    const elevation = position.altitude;

const azimuth = position.azimuth;

    document.getElementById('current-time').textContent =
        formatTime(now);

    document.getElementById('azimuth').textContent =
        azimuth.toFixed(1) + '°';

    document.getElementById('elevation').textContent =
        elevation.toFixed(1) + '°';

    const elevationMarker = document.getElementById('elevation-marker');

const elevationPercent =
    Math.max(-18, Math.min(90, elevation));

const markerPosition =
    (elevationPercent + 18) / 108 * 100;

elevationMarker.style.bottom = `${markerPosition}%`;
    const indicator = document.getElementById('sun-indicator');

    const radius = 85;

    const angle = azimuth * Math.PI / 180;

    const x = Math.sin(angle) * radius;
    const y = -Math.cos(angle) * radius;

    indicator.style.left = `calc(50% + ${x}px)`;
    indicator.style.top = `calc(50% + ${y}px)`;

    const times = SunCalc.getTimes(now, latitude, longitude);



let lightingStatus = 'Night';

if (
    (now >= times.sunrise && now <= times.goldenHourEnd) ||
    (now >= times.goldenHour && now <= times.sunset)
) {
    lightingStatus = 'Golden Hour';
}
else if (elevation > 0) {
    lightingStatus = 'Daylight';
}
else if (
    (now >= times.dawn && now <= times.sunrise) ||
    (now >= times.sunset && now <= times.dusk)
) {
    lightingStatus = 'Civil Twilight';
}
else if (
    (now >= times.nauticalDawn && now <= times.dawn) ||
    (now >= times.dusk && now <= times.nauticalDusk)
) {
    lightingStatus = 'Nautical Twilight';
}
else if (
    (now >= times.nightEnd && now <= times.nauticalDawn) ||
    (now >= times.nauticalDusk && now <= times.night)
) {
    lightingStatus = 'Astronomical Twilight';
}

const statusElement = document.getElementById('lighting-status');

statusElement.textContent = lightingStatus;
statusElement.className = lightingStatus
    .toLowerCase()
    .replaceAll(' ', '-');
}


// Initial updates
updateSolarTimes();
updateLivePosition();

// Refresh live data every second
setInterval(updateLivePosition, 1000);

document.getElementById('locate-button').addEventListener('click', () => {
    if (!navigator.geolocation) {
        alert('Geolocation is not supported by your browser.');
        return;
    }

    navigator.geolocation.getCurrentPosition(
        (position) => {
            latitude = position.coords.latitude;
            longitude = position.coords.longitude;

            localStorage.setItem('latitude', latitude);
            localStorage.setItem('longitude', longitude);

            document.getElementById('location-name').textContent =
                `${latitude.toFixed(4)}°, ${longitude.toFixed(4)}°`;

            updateSolarTimes();
            updateLivePosition();
        },
        (error) => {
            alert('Could not retrieve your location: ' + error.message);
        }
    );
});