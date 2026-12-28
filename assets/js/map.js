// Carrio Motors - Leaflet map functionality.
// This script loads official headquarters stored in brands.json and never requests geolocation automatically.

(function () {
var mapInitialized = false;
var mapObserver = null;
var pendingBrandId = "";
var showBrandLocationAction = null;

$(document).on("carrio:sections-loaded", function () {
    if (pendingBrandId) { scrollToLocations(); }
});

$(document).on("carrio:section-loaded", function (event, sectionName) {
    if (sectionName !== "locations") { return; }
    if (pendingBrandId) {
        scrollToLocations();
        initializeMap();
    } else {
        observeMap();
    }
});

$(document).on("click", "[data-location-brand]", function () {
    pendingBrandId = $(this).attr("data-location-brand");
    scrollToLocations();
    if (showBrandLocationAction) {
        showBrandLocationAction(pendingBrandId);
    } else {
        observeMap();
    }
});

$(observeMap);

function scrollToLocations() {
    var locations = $("#locations");
    if (locations.length) {
        $("html, body").stop(true).animate({ scrollTop: locations.offset().top - 78 }, 650);
    }
}

function observeMap() {
    var mapElement = document.getElementById("brandMap");
    if (mapInitialized || mapObserver || !mapElement || typeof L === "undefined") { return; }
    if (!("IntersectionObserver" in window)) {
        initializeMap();
        return;
    }

    mapObserver = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) {
            mapObserver.disconnect();
            mapObserver = null;
            initializeMap();
        }
    }, { rootMargin: "600px 0px" });
    mapObserver.observe(mapElement);
}

function initializeMap() {
    if (mapInitialized || !document.getElementById("brandMap") || typeof L === "undefined") { return; }
    if (mapObserver) {
        mapObserver.disconnect();
        mapObserver = null;
    }
    mapInitialized = true;

    var brandLocations = [];
    var brandMarkers = [];
    var currentLocationMarker = null;
    var accuracyCircle = null;

    // Create an OpenStreetMap map centered on a neutral world view.
    var map = L.map("brandMap", { scrollWheelZoom: true }).setView([30, 10], 2);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: "&copy; OpenStreetMap contributors"
    }).addTo(map);

    // Load brands and create location controls.
    $.ajax({
        url: "data/brands.json",
        method: "GET",
        dataType: "json",
        success: function (brands) {
            brandLocations = brands;
            for (var i = 0; i < brands.length; i++) {
                $("#mapBrandSelect").append('<option value="' + brands[i].id + '">' + brands[i].name + '</option>');
            }
            showAllLocations();
            $("#mapStatus").text("Select a brand or use your location to begin.");
            showBrandLocationAction = showBrandLocation;
            if (pendingBrandId) { showBrandLocation(pendingBrandId); }
        },
        error: function () {
            $("#mapStatus").text("Brand locations could not be loaded.");
        }
    });

    // Select a brand location from the dropdown.
    $("#mapBrandSelect").on("change", function () {
        var brandId = $(this).val();
        if (brandId) {
            showBrandLocation(brandId);
        } else {
            $("#selectedBrandBtn").addClass("d-none").text("");
        }
    });

    $("#selectedBrandBtn").on("click", function () {
        var brandId = $("#mapBrandSelect").val();
        if (brandId) { showBrandLocation(brandId); }
    });

    // Request geolocation only after the user clicks the button.
    $("#useLocationBtn").on("click", function () {
        if (!("geolocation" in navigator)) {
            showLocationError(window.isSecureContext === false
                ? "Location access requires a secure connection. Open this site over HTTPS or localhost."
                : "Geolocation is not supported by this browser.");
            return;
        }

        var button = $(this);
        button.prop("disabled", true).html('<span class="spinner-border spinner-border-sm me-2"></span> Locating...');
        $("#mapBrandSelect").val("");
        $("#selectedBrandBtn").addClass("d-none").text("");
        $("#mapStatus").text("Requesting your location...");

        navigator.geolocation.getCurrentPosition(
            function (position) {
                var latitude = position.coords.latitude;
                var longitude = position.coords.longitude;
                var accuracy = position.coords.accuracy;

                if (currentLocationMarker) { map.removeLayer(currentLocationMarker); }
                if (accuracyCircle) { map.removeLayer(accuracyCircle); }

                currentLocationMarker = L.marker([latitude, longitude]).addTo(map);
                currentLocationMarker.bindPopup("<strong>My Current Location</strong><br>Latitude: " + latitude.toFixed(5) + "<br>Longitude: " + longitude.toFixed(5)).openPopup();

                if (accuracy) {
                    accuracyCircle = L.circle([latitude, longitude], { radius: accuracy, color: "#c9a45c", fillColor: "#c9a45c", fillOpacity: 0.12 }).addTo(map);
                }

                map.flyTo([latitude, longitude], 14, { duration: 1.2 });
                $("#mapInfoTitle").text("My Current Location");
                $("#mapInfoAddress").text("Latitude " + latitude.toFixed(5) + " • Longitude " + longitude.toFixed(5));
                $("#mapStatus").text("Accuracy: approximately " + Math.round(accuracy || 0) + " metres");
                $("#mapGoogleLink").removeClass("d-none").attr("href", "https://www.google.com/maps?q=" + latitude + "," + longitude);
                $("#tickerLocation").text("Approx. location: " + latitude.toFixed(4) + "°, " + longitude.toFixed(4) + "°");
                button.prop("disabled", false).html('<i class="bi bi-crosshair"></i> Use My Location');
            },
            function (error) {
                var message = "Location unavailable.";
                if (error.code === 1) { message = "Location permission was denied. Enable location access in your browser settings, then try again."; }
                if (error.code === 2) { message = "Your location could not be determined. Check your device or network settings."; }
                if (error.code === 3) { message = "The location request timed out. Please try again."; }
                showLocationError(message);
                button.prop("disabled", false).html('<i class="bi bi-crosshair"></i> Use My Location');
                $("#tickerLocation").text("Location unavailable");
            },
            { enableHighAccuracy: true, timeout: 15000, maximumAge: 300000 }
        );
    });

    // Reset to a worldwide overview.
    $("#resetMapBtn").on("click", function () {
        map.flyTo([30, 10], 2, { duration: 1 });
        $("#mapBrandSelect").val("");
        $("#mapInfoTitle").text("Carrio Motors Map");
        $("#mapInfoAddress").text("Select a brand or use your location to begin.");
        $("#mapStatus").text("Map reset.");
        $("#mapGoogleLink").addClass("d-none");
        $("#selectedBrandBtn").addClass("d-none").text("");
    });

    // Show all available brand headquarters.
    $("#showAllLocationsBtn").on("click", function () {
        $("#mapBrandSelect").val("");
        $("#selectedBrandBtn").addClass("d-none").text("");
        showAllLocations();
    });

    function showBrandLocation(brandId) {
        var brand = null;
        for (var i = 0; i < brandLocations.length; i++) {
            if (brandLocations[i].id === brandId) { brand = brandLocations[i]; break; }
        }
        if (!brand || !brand.location || !Number.isFinite(Number(brand.location.lat)) || !Number.isFinite(Number(brand.location.lng))) {
            $("#mapStatus").text("A verified location is unavailable for this brand.");
            return;
        }

        $("#mapBrandSelect").val(brandId);
        $("#selectedBrandBtn").removeClass("d-none").text(brand.name).attr("aria-label", "Show " + brand.name + " headquarters on map");
        map.flyTo([brand.location.lat, brand.location.lng], 12, { duration: 1.2 });
        $("#mapInfoTitle").text(brand.location.name);
        $("#mapInfoAddress").text(brand.location.address);
        $("#mapStatus").text("Verified company headquarters location displayed.");
        $("#mapGoogleLink").removeClass("d-none").attr("href", "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(brand.location.address));

        L.popup().setLatLng([brand.location.lat, brand.location.lng]).setContent("<strong>" + brand.location.name + "</strong><br>" + brand.location.address).openOn(map);
    }

    function showAllLocations() {
        for (var i = 0; i < brandMarkers.length; i++) { map.removeLayer(brandMarkers[i]); }
        brandMarkers = [];

        for (var b = 0; b < brandLocations.length; b++) {
            var brand = brandLocations[b];
            if (brand.location && Number.isFinite(Number(brand.location.lat)) && Number.isFinite(Number(brand.location.lng))) {
                var marker = L.marker([brand.location.lat, brand.location.lng]).addTo(map);
                marker.bindPopup("<strong>" + brand.location.name + "</strong><br>" + brand.location.address);
                brandMarkers.push(marker);
            }
        }

        if (brandMarkers.length > 0) {
            var group = L.featureGroup(brandMarkers);
            map.fitBounds(group.getBounds().pad(0.35));
        }
    }

    function showLocationError(message) {
        $("#mapStatus").text(message);
        $("#mapInfoTitle").text("Location Status");
        $("#mapInfoAddress").text("You can still explore official brand locations on the map.");
        $("#mapGoogleLink").addClass("d-none");
        showToast("Location unavailable", message, "danger");
    }

    function showToast(title, message, type) {
        var toast = $('<div class="toast carrio-toast" role="alert"><div class="toast-header"><strong class="me-auto">' + title + '</strong><button type="button" class="btn-close" data-bs-dismiss="toast"></button></div><div class="toast-body">' + message + '</div></div>');
        $("#toastContainer").append(toast);
        new bootstrap.Toast(toast[0], { delay: 5000 }).show();
    }
}
}());
