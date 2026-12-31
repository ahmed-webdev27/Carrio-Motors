// Vehicle AJAX inventory, filters and independent Show More controls.
$(document).ready(function () {
    var allCars = null;
    var expandedBrands = {};
    var pendingBrand = "";
    var pendingCategory = "";

    $(document).on("carrio:view-loaded", function (event, viewName) {
        if (viewName !== "vehicles") { return; }
        expandedBrands = {};
        if (allCars) {
            $("#carLoading").addClass("d-none");
            applyPendingFilters();
            return;
        }
        $.ajax({
            url: "./data/cars.json",
            method: "GET",
            dataType: "json",
            success: function (cars) {
                allCars = cars;
                $("#carLoading").addClass("d-none");
                applyPendingFilters();
            },
            error: function () {
                $("#carLoading").addClass("d-none");
                $("#carError").removeClass("d-none").text("The vehicle collection could not be loaded.");
            }
        });
    });

    $(document).on("input", "#carSearch", filterCars);
    $(document).on("change", "#brandFilter, #categoryFilter", filterCars);
    $(document).on("click", "#clearFilters", function () { $("#carSearch").val(""); $("#brandFilter").val("All"); $("#categoryFilter").val("All"); expandedBrands = {}; filterCars(); });
    $(document).on("click", "#brandGrid [data-brand]", function () {
        pendingBrand = $(this).attr("data-brand");
        window.location.hash = "#vehicles";
    });
    $(document).on("click", "#performance [data-category]", function () {
        pendingCategory = $(this).attr("data-category");
        window.location.hash = "#vehicles";
    });

    function filterCars() {
        if (!allCars) { return; }
        var search = $("#carSearch").val().toLowerCase();
        var brand = $("#brandFilter").val();
        var category = $("#categoryFilter").val();
        var filtered = [];
        for (var i = 0; i < allCars.length; i++) { var car = allCars[i]; var name = (car.brand + " " + car.model).toLowerCase(); if (name.indexOf(search) !== -1 && (brand === "All" || car.brand === brand) && (category === "All" || car.category === category)) { filtered.push(car); } }
        displayCars(filtered);
    }

    function applyPendingFilters() {
        $("#carSearch").val("");
        $("#brandFilter").val(pendingBrand || "All");
        $("#categoryFilter").val(pendingCategory || "All");
        pendingBrand = "";
        pendingCategory = "";
        filterCars();
    }

    function displayCars(cars) {
        if (cars.length === 0) { $("#carGrid").html('<div class="col-12 no-results"><h3>No vehicles found</h3><p class="text-muted">Try changing or clearing the filters.</p></div>'); $("#carShowMoreArea").remove(); return; }
        var html = "";
        for (var i = 0; i < cars.length; i++) { var car = cars[i]; html += '<div class="col-sm-6 col-xl-4 vehicle-column" data-vehicle-brand="' + car.brand + '" data-aos="fade-up"><article class="vehicle-card"><div class="vehicle-image"><img src="' + car.image + '" alt="' + car.brand + ' ' + car.model + '" loading="lazy"><span class="vehicle-category">' + car.category + '</span></div><div class="vehicle-body"><span class="vehicle-brand">' + car.brand + '</span><h3>' + car.model + '</h3><div class="vehicle-meta"><span><i class="bi bi-calendar3 me-1"></i>' + car.year + '</span><span><i class="bi bi-fuel-pump me-1"></i>' + car.fuelType + '</span></div><div class="vehicle-footer"><span class="vehicle-price">' + car.price + '</span><button type="button" class="btn btn-gold" data-car-id="' + car.id + '">View Details</button></div></div></article></div>'; }
        $("#carGrid").html(html);
        applyIndependentLimits();
        if (typeof AOS !== "undefined") { AOS.refresh(); }
    }

    function applyIndependentLimits() {
        $("#carShowMoreArea").remove();
        var $cards = $("#carGrid .vehicle-column");
        var groups = {};
        $cards.each(function () { var brand = $(this).attr("data-vehicle-brand"); if (!groups[brand]) { groups[brand] = []; } groups[brand].push($(this)); });

        for (var brand in groups) {
            var cards = groups[brand];
            for (var i = 0; i < cards.length; i++) { $(cards[i]).toggle(i < 4 || expandedBrands[brand] === true); }
        }

        var html = '<div id="carShowMoreArea" class="row g-2 mt-3">';
        for (var name in groups) { if (groups[name].length > 4) { html += '<div class="col-sm-6 col-lg-4"><button type="button" class="btn btn-outline-dark w-100 vehicle-show-toggle" data-show-brand="' + name + '"><i class="bi bi-plus-circle me-1"></i> ' + (expandedBrands[name] ? "Show Less " : "Show More ") + name + '</button></div>'; } }
        html += '</div>';
        $("#vehicles .container").append(html);
    }

    $(document).on("click", "#carShowMoreArea [data-show-brand]", function () {
        var brand = $(this).attr("data-show-brand"); expandedBrands[brand] = !expandedBrands[brand]; applyIndependentLimits();
    });

    $(document).on("click", "[data-car-id]", function () {
        var selected = null; for (var i = 0; i < allCars.length; i++) { if (allCars[i].id === $(this).attr("data-car-id")) { selected = allCars[i]; break; } }
        if (!selected) { return; }
        $("#carDetailsTitle").text(selected.brand + " " + selected.model);
        var features = ""; for (var f = 0; f < selected.features.length; f++) { features += '<span><i class="bi bi-check2 me-1"></i>' + selected.features[f] + '</span>'; }
        $("#carDetailsBody").html('<div class="row g-4"><div class="col-lg-7"><img class="detail-image" src="' + selected.image + '" alt="' + selected.brand + ' ' + selected.model + '"></div><div class="col-lg-5"><div class="detail-list"><div class="detail-item"><small>BRAND</small><strong>' + selected.brand + '</strong></div><div class="detail-item"><small>MODEL</small><strong>' + selected.model + '</strong></div><div class="detail-item"><small>YEAR</small><strong>' + selected.year + '</strong></div><div class="detail-item"><small>PRICE</small><strong>' + selected.price + '</strong></div><div class="detail-item"><small>ENGINE</small><strong>' + selected.engine + '</strong></div><div class="detail-item"><small>TRANSMISSION</small><strong>' + selected.transmission + '</strong></div><div class="detail-item"><small>FUEL TYPE</small><strong>' + selected.fuelType + '</strong></div><div class="detail-item"><small>CATEGORY</small><strong>' + selected.category + '</strong></div></div></div></div><hr class="my-4"><div class="row g-4"><div class="col-md-7"><h3 class="h5 fw-bold">Vehicle Description</h3><p class="text-secondary">' + selected.description + '</p></div><div class="col-md-5"><h3 class="h6 fw-bold">Main Features</h3><div class="feature-list">' + features + '</div></div></div><div class="alert alert-light border mt-3 mb-0"><i class="bi bi-geo-alt me-2 text-warning"></i><strong>Dealer location:</strong> ' + selected.location + '</div>');
        new bootstrap.Modal(document.getElementById("carDetailsModal")).show();
    });
});
