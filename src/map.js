
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import * as SunCalc from 'suncalc';
import './style.css';

// Default location: Kolkata
const savedMapLat = localStorage.getItem('mapLatitude');
const savedMapLon = localStorage.getItem('mapLongitude');

const latitude = savedMapLat !== null
    ? Number(savedMapLat)
    : (Number(localStorage.getItem('latitude')) || 22.5726);

const longitude = savedMapLon !== null
    ? Number(savedMapLon)
    : (Number(localStorage.getItem('longitude')) || 88.3639);
// Create map
const map = L.map('map').setView([latitude, longitude], 12);

// Street map layer
// Street map layer
const streetLayer = L.tileLayer(
    'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    {
        attribution: '&copy; OpenStreetMap contributors'
    }
);

// Satellite map layer
const satelliteLayer = L.tileLayer(
    'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    {
        attribution: 'Tiles &copy; Esri — Source: Esri, Maxar, Earthstar Geographics, and the GIS User Community'
    }
);

// Add default layer
streetLayer.addTo(map);

// Layer switcher
L.control.layers({
    'Street Map': streetLayer,
    'Satellite': satelliteLayer
}).addTo(map);

// Location marker
const marker = L.marker([latitude, longitude])
    .addTo(map)
    .bindPopup('Current planning location')
    .openPopup();

// Sun direction overlay
const sunLine = L.polyline([], {
    color: '#f4b860',
    weight: 3,
    opacity: 0.9,
    dashArray: '8, 6'
}).addTo(map);

const sunMarker = L.marker([latitude, longitude], {
    icon: L.divIcon({
        className: 'sun-map-icon',
        html: '☀',
        iconSize: [30, 30],
        iconAnchor: [15, 15]
    })
}).addTo(map);

let selectedTime = null;

const timeSlider = document.getElementById('sun-time-slider');
const timeLabel = document.getElementById('sun-time-label');
const liveButton = document.getElementById('sun-live-button');

function getSelectedDate() {
    const now = new Date();

    if (selectedTime === null) {
        return now;
    }

    const date = new Date(now);
    date.setHours(0, selectedTime, 0, 0);

    return date;
}


function updateTimeDisplay() {
    const now = new Date();

    const currentMinutes =
        now.getHours() * 60 + now.getMinutes();

    timeSlider.value = currentMinutes;

    timeLabel.textContent = now.toLocaleTimeString(
        'en-IN',
        { hour: '2-digit', minute: '2-digit', hour12: true }
    );
}

function updateSunDirection() {
    const now = getSelectedDate();

    const sunPosition = SunCalc.getPosition(
        now,
        latitude,
        longitude
    );

    const azimuth = sunPosition.azimuth * Math.PI / 180;

    const azimuthDegrees = sunPosition.azimuth;

    document.getElementById('sun-azimuth').textContent =
    `${azimuthDegrees.toFixed(1)}°`;

    const distance = 0.02;

    const latOffset = distance * Math.cos(azimuth);
    const lonOffset = distance * Math.sin(azimuth);

    const sunLat = latitude + latOffset;
    const sunLon = longitude + lonOffset;

    sunLine.setLatLngs([
        [latitude, longitude],
        [sunLat, sunLon]
    ]);

sunMarker.setLatLng([sunLat, sunLon]);
}

timeSlider.addEventListener('input', () => {
    selectedTime = Number(timeSlider.value);

    const hours = Math.floor(selectedTime / 60);
    const minutes = selectedTime % 60;

    const selectedDate = new Date();
    selectedDate.setHours(hours, minutes, 0, 0);

    timeLabel.textContent = selectedDate.toLocaleTimeString(
        'en-IN',
        { hour: '2-digit', minute: '2-digit', hour12: true }
    );

    updateSunDirection();
});

liveButton.addEventListener('click', () => {
    selectedTime = null;

    const now = new Date();

    const currentMinutes =
        now.getHours() * 60 + now.getMinutes();

    timeSlider.value = currentMinutes;

    timeLabel.textContent = now.toLocaleTimeString(
        'en-IN',
        { hour: '2-digit', minute: '2-digit', hour12: true }
    );

    updateSunDirection();
});

document.getElementById('selected-latitude').textContent =
    `${latitude.toFixed(5)}°`;

document.getElementById('selected-longitude').textContent =
    `${longitude.toFixed(5)}°`;

// Map click event
map.on('click', (event) => {
    const lat = event.latlng.lat;
    const lon = event.latlng.lng;

    localStorage.setItem('mapLatitude', lat);
    localStorage.setItem('mapLongitude', lon);

    marker.setLatLng([lat, lon]);
    marker.bindPopup('Selected Location').openPopup();

    document.getElementById('selected-latitude').textContent =
    `${lat.toFixed(5)}°`;

    document.getElementById('selected-longitude').textContent =
    `${lon.toFixed(5)}°`;
});

document.getElementById('use-selected-location').addEventListener('click', () => {
    const lat = marker.getLatLng().lat;
    const lon = marker.getLatLng().lng;

    localStorage.setItem('latitude', lat);
    localStorage.setItem('longitude', lon);

    alert('Planning location updated!');

    window.location.href = '/planner.html';
});

document.getElementById('locate-me-button').addEventListener('click', () => {
    if (!navigator.geolocation) {
        alert('Geolocation is not supported by your browser.');
        return;
    }

    navigator.geolocation.getCurrentPosition(
        (position) => {
            const lat = position.coords.latitude;
            const lon = position.coords.longitude;

            map.setView([lat, lon], 15);

            L.circleMarker([lat, lon], {
                radius: 8,
                color: '#91b5dc',
                fillColor: '#91b5dc',
                fillOpacity: 0.8
            })
            .addTo(map)
            .bindPopup('Your current location')
            .openPopup();
        },
        (error) => {
            alert('Could not retrieve your location: ' + error.message);
        }
    );
});

updateSunDirection();

setInterval(() => {
    if (selectedTime === null) {
        updateTimeDisplay();
        updateSunDirection();
    }
}, 1000);