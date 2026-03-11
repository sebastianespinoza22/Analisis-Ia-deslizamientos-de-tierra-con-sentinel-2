// Coordenadas iniciales centradas en Alausí (aprox.)
const alausiCoords = [-2.20, -78.89];
const initialZoom = 12;

// 1. Inicializar el Mapa (Leaflet)
const map = L.map('map').setView(alausiCoords, initialZoom);

// Agregar Capa Base de OpenStreetMap (Estilo neutro)
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 18,
    attribution: '© OpenStreetMap contributors'
}).addTo(map);

// Función para mostrar los resultados de la IA
function displayDetections(geojson) {
    // 2. Limpiar capas anteriores
    map.eachLayer(layer => {
        if (layer.options.customId === 'detection-layer') {
            map.removeLayer(layer);
        }
    });

    // 3. Añadir la nueva capa GeoJSON
    L.geoJson(geojson, {
        style: (feature) => {
            return {
                color: '#FF0000', // Rojo fuerte para la detección
                weight: 5,
                opacity: 0.8,
                fillColor: '#FF9999', // Rojo pastel para el interior
                fillOpacity: 0.5
            };
        },
        onEachFeature: (feature, layer) => {
            // Añadir un popup con la info de la detección
            layer.bindPopup(`
                <b>Detección de Deslizamiento</b><br>
                Confianza: ${feature.properties.confidence.toFixed(2)}<br>
                Área (aprox.): ${feature.properties.area_km2.toFixed(2)} km²
            `);
        },
        customId: 'detection-layer' // Marcar la capa para futura eliminación
    }).addTo(map);
}


// 4. Manejar el envío del formulario (AJAX)
document.getElementById('upload-form').addEventListener('submit', function(e) {
    e.preventDefault();
    const statusMessage = document.getElementById('status-message');
    const formData = new FormData(this);

    // Mostrar mensaje de carga
    statusMessage.innerHTML = '⚙️ **Procesando imagen... Esto puede tardar varios segundos.**';
    statusMessage.style.backgroundColor = '#FFFFCC'; // Amarillo claro

    fetch('/detectar', {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        if (data.status === 'success') {
            statusMessage.innerHTML = `✅ **Éxito:** ${data.message}`;
            statusMessage.style.backgroundColor = '#D4EDDA'; // Verde pastel

            // Visualizar los resultados en el mapa
            displayDetections(data.detecciones_geojson);

        } else {
            statusMessage.innerHTML = `❌ **Error:** ${data.error}`;
            statusMessage.style.backgroundColor = '#F8D7DA'; // Rojo pastel
        }
    })
    .catch(error => {
        console.error('Error:', error);
        statusMessage.innerHTML = '❌ **Error de conexión o servidor.**';
        statusMessage.style.backgroundColor = '#F8D7DA';
    });
});