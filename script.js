// Initialisation de la carte
var map = L.map('map').setView([5.442, -4.008], 16);

// Fond de carte CartoDB Voyager (doux et fiable)
L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
    subdomains: 'abcd',
    maxZoom: 19,
    opacity: 0.85
}).addTo(map);

// Échelle
L.control.scale({
    metric: true,
    imperial: false,
    position: 'bottomleft'
}).addTo(map);

// Flèche direction Nord stylisée
var northArrow = L.control({ position: 'topleft' });
northArrow.onAdd = function() {
    var div = L.DomUtil.create('div', 'north-arrow');
    div.innerHTML = '<div style="background: white; padding: 8px 12px; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); font-size: 14px; font-weight: bold; text-align: center; color: #6B2D8D;">⬆️ NORD</div>';
    return div;
};
northArrow.addTo(map);

// ICÔNES MODERNES PAR CATÉGORIE
var categoryIcons = {
    'Alimentation': L.divIcon({ html: '🥩', className: 'custom-icon', iconSize: [32, 32], popupAnchor: [0, -12] }),
    'Loisirs': L.divIcon({ html: '🎯', className: 'custom-icon', iconSize: [32, 32], popupAnchor: [0, -12] }),
    'Services': L.divIcon({ html: '⚙️', className: 'custom-icon', iconSize: [32, 32], popupAnchor: [0, -12] }),
    'Restauration': L.divIcon({ html: '🍕', className: 'custom-icon', iconSize: [32, 32], popupAnchor: [0, -12] }),
    'Mode_Textile': L.divIcon({ html: '👚', className: 'custom-icon', iconSize: [32, 32], popupAnchor: [0, -12] }),
    'Coiffure_Beaute': L.divIcon({ html: '✂️', className: 'custom-icon', iconSize: [32, 32], popupAnchor: [0, -12] }),
    'Commerce': L.divIcon({ html: '🏪', className: 'custom-icon', iconSize: [32, 32], popupAnchor: [0, -12] }),
    'Sante': L.divIcon({ html: '💊', className: 'custom-icon', iconSize: [32, 32], popupAnchor: [0, -12] }),
    'default': L.divIcon({ html: '📍', className: 'custom-icon', iconSize: [32, 32], popupAnchor: [0, -12] })
};

// COULEURS VIVES ET DISTINCTES
var categoryColors = {
    'Alimentation': '#E74C3C',
    'Loisirs': '#9B59B6',
    'Services': '#3498DB',
    'Restauration': '#F39C12',
    'Mode_Textile': '#1ABC9C',
    'Coiffure_Beaute': '#E91E63',
    'Commerce': '#2ECC71',
    'Sante': '#1E8F6B',
    'default': '#95A5A6'
};

var currentLayer = null;
var allFeatures = [];

// Message de bienvenue
setTimeout(function() {
    L.popup()
        .setLatLng([5.442, -4.008])
        .setContent('<b>🎉 Bienvenue sur Abobo Commerce Map !</b><br>📍 92 commerces recensés<br>🔍 Utilisez la recherche ou les filtres')
        .openOn(map);
}, 1000);

// Charger les données
function loadData() {
    if (typeof geojsonData !== 'undefined' && geojsonData.features) {
        allFeatures = geojsonData.features;
        displayCommerces(allFeatures);
        updateStats(allFeatures);
        updateCategories(allFeatures);
        document.getElementById('total').innerText = allFeatures.length;
        document.getElementById('displayed').innerText = allFeatures.length;
        document.getElementById('categoriesCount').innerText = Object.keys(categoryColors).length - 1;
    } else {
        console.log('En attente de data.js...');
        setTimeout(loadData, 500);
    }
}

// Affichage des commerces
function displayCommerces(features) {
    if (currentLayer) map.removeLayer(currentLayer);
    
    var markers = [];
    
    for (var i = 0; i < features.length; i++) {
        var coords = features[i].geometry.coordinates;
        var props = features[i].properties;
        var lat = coords[1];
        var lng = coords[0];
        var categorie = props.categorie || 'Commerce';
        var color = categoryColors[categorie] || categoryColors['default'];
        var iconHtml = categoryIcons[categorie] ? categoryIcons[categorie].options.html : '📍';
        
        var customIcon = L.divIcon({
            html: '<div style="background-color: ' + color + '; width: 34px; height: 34px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 18px; box-shadow: 0 3px 8px rgba(0,0,0,0.25); border: 2px solid white; transition: transform 0.2s;">' + iconHtml + '</div>',
            className: 'custom-icon',
            iconSize: [34, 34],
            popupAnchor: [0, -15]
        });
        
        var marker = L.marker([lat, lng], { icon: customIcon });
        
        var nomCommerce = props.nom_commerce || 'Sans nom';
        
        // Popup moderne avec itinéraire
        marker.bindPopup(
            '<div style="min-width: 220px; font-family: \'Segoe UI\', sans-serif;">' +
            '<h4 style="color:#6B2D8D; margin:0 0 8px 0; border-bottom: 2px solid #6B2D8D; padding-bottom: 5px;">🏪 ' + nomCommerce + '</h4>' +
            '<p style="margin: 6px 0;"><strong>📂 Catégorie:</strong> <span style="color:' + color + '; font-weight:bold;">' + categorie + '</span></p>' +
            '<p style="margin: 6px 0;"><strong>🔢 Enquête N°:</strong> ' + (props.num_enquete || '-') + '</p>' +
            '<hr style="margin: 8px 0;">' +
            '<a href="https://www.google.com/maps/dir/?api=1&destination=' + lat + ',' + lng + '" target="_blank" ' +
            'style="display: block; background-color: #6B2D8D; color: white; padding: 6px 12px; border-radius: 25px; text-decoration: none; font-size: 12px; text-align: center; margin-top: 5px;">' +
            '🧭 Obtenir l\'itinéraire</a>' +
            '</div>'
        );
        
        markers.push(marker);
    }
    
    currentLayer = L.layerGroup(markers).addTo(map);
    
    if (markers.length > 0) {
        var bounds = L.latLngBounds(markers.map(function(m) { return m.getLatLng(); }));
        map.fitBounds(bounds, { padding: [30, 30] });
    }
}

// Statistiques
function updateStats(features) {
    var container = document.getElementById('categories-stats');
    if (!container) return;
    container.innerHTML = '';
    
    var categories = {};
    for (var i = 0; i < features.length; i++) {
        var cat = features[i].properties.categorie || 'Commerce';
        categories[cat] = (categories[cat] || 0) + 1;
    }
    
    var cats = Object.keys(categories).sort();
    for (var j = 0; j < cats.length; j++) {
        var div = document.createElement('div');
        div.className = 'stat-total';
        var color = categoryColors[cats[j]] || categoryColors['default'];
        var iconHtml = categoryIcons[cats[j]] ? categoryIcons[cats[j]].options.html : '📍';
        div.innerHTML = '<span style="color:' + color + '; font-size: 16px;">' + iconHtml + '</span> <span>' + cats[j] + ' :</span><strong>' + categories[cats[j]] + '</strong>';
        container.appendChild(div);
    }
}

// Catégories pour filtres
function updateCategories(features) {
    var container = document.getElementById('categories-list');
    if (!container) return;
    container.innerHTML = '';
    
    var categories = {};
    for (var i = 0; i < features.length; i++) {
        var cat = features[i].properties.categorie || 'Commerce';
        categories[cat] = (categories[cat] || 0) + 1;
    }
    
    var cats = Object.keys(categories).sort();
    for (var j = 0; j < cats.length; j++) {
        var cat = cats[j];
        var color = categoryColors[cat] || categoryColors['default'];
        var iconHtml = categoryIcons[cat] ? categoryIcons[cat].options.html : '📍';
        var div = document.createElement('div');
        div.className = 'category-item';
        div.setAttribute('data-category', cat);
        div.innerHTML = '<div class="category-color" style="background-color: ' + color + ';">' + iconHtml + '</div>' +
            '<span class="category-name">' + cat + '</span>' +
            '<span class="category-count">' + categories[cat] + '</span>';
        div.onclick = (function(c) { return function() { filterByCategory(c); }; })(cat);
        container.appendChild(div);
    }
}

// Filtre par catégorie
function filterByCategory(category) {
    var items = document.querySelectorAll('.category-item');
    for (var i = 0; i < items.length; i++) {
        items[i].classList.remove('active');
        if (items[i].getAttribute('data-category') === category) items[i].classList.add('active');
    }
    
    var filtered = [];
    for (var j = 0; j < allFeatures.length; j++) {
        var cat = allFeatures[j].properties.categorie || 'Commerce';
        if (cat === category) filtered.push(allFeatures[j]);
    }
    displayCommerces(filtered);
    document.getElementById('displayed').innerText = filtered.length;
    document.getElementById('search').value = '';
}

// Filtre par recherche
function filterBySearch(searchText) {
    if (searchText === '') {
        displayCommerces(allFeatures);
        var items = document.querySelectorAll('.category-item');
        for (var i = 0; i < items.length; i++) items[i].classList.remove('active');
        document.getElementById('displayed').innerText = allFeatures.length;
        return;
    }
    
    var searchLower = searchText.toLowerCase();
    var filtered = [];
    for (var j = 0; j < allFeatures.length; j++) {
        var nom = (allFeatures[j].properties.nom_commerce || '').toLowerCase();
        var cat = (allFeatures[j].properties.categorie || '').toLowerCase();
        if (nom.includes(searchLower) || cat.includes(searchLower)) filtered.push(allFeatures[j]);
    }
    displayCommerces(filtered);
    document.getElementById('displayed').innerText = filtered.length;
    var items = document.querySelectorAll('.category-item');
    for (var i = 0; i < items.length; i++) items[i].classList.remove('active');
}

// Écouteur recherche
var searchInput = document.getElementById('search');
if (searchInput) {
    searchInput.addEventListener('input', function(e) {
        filterBySearch(e.target.value);
    });
}

// Bouton reset
var resetBtn = document.getElementById('resetFilters');
if (resetBtn) {
    resetBtn.addEventListener('click', function() {
        displayCommerces(allFeatures);
        var items = document.querySelectorAll('.category-item');
        for (var i = 0; i < items.length; i++) items[i].classList.remove('active');
        document.getElementById('search').value = '';
        document.getElementById('displayed').innerText = allFeatures.length;
    });
}

// Légende stylisée
var legend = L.control({ position: 'bottomright' });
legend.onAdd = function() {
    var div = L.DomUtil.create('div', 'legend');
    var html = '<div style="background: white; padding: 12px; border-radius: 12px; box-shadow: 0 4px 15px rgba(0,0,0,0.15); font-size: 12px; min-width: 180px;">' +
        '<strong style="color: #6B2D8D; font-size: 14px;">🏷️ LÉGENDE</strong><hr style="margin: 8px 0;">';
    
    for (var cat in categoryColors) {
        if (cat !== 'default') {
            var iconHtml = categoryIcons[cat] ? categoryIcons[cat].options.html : '📍';
            html += '<div style="margin: 6px 0; display: flex; align-items: center;">' +
                '<div style="background-color: ' + categoryColors[cat] + '; width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin-right: 10px; font-size: 14px; box-shadow: 0 1px 3px rgba(0,0,0,0.2);">' + iconHtml + '</div>' +
                '<span style="flex:1;">' + cat + '</span>' +
                '</div>';
        }
    }
    
    html += '</div>';
    div.innerHTML = html;
    return div;
};
legend.addTo(map);

// Lancer le chargement
setTimeout(function() {
    loadData();
}, 500);