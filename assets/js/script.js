// Carrio Motors - Main JavaScript
// This file uses simple variables, arrays, objects, loops and jQuery AJAX.

$(document).ready(function () {
    // Store all AJAX-loaded data in simple global variables.
    var allCars = [];
    var allWarranty = [];
    var allFinance = [];

    // Initialize page extensions.
    initializeAOS();
    updateVisitorCount();
    updateDateTime();
    setInterval(updateDateTime, 1000);
    setCopyrightYear();

    // Load the three JSON data sources with jQuery AJAX.
    loadCars();
    loadWarranty();
    loadFinance();

    // Initialize navigation and filtering behavior.
    initializeNavigation();
    initializeFilters();
    initializeGallery();
    initializeContactForm();
    initializeBackToTop();

    // ==============================
    // Vehicle inventory functions
    // ==============================

    // Load vehicles from the local JSON file.
    function loadCars() {
        $.ajax({
            url: "data/cars.json",
            method: "GET",
            dataType: "json",
            success: function (cars) {
                allCars = cars;
                $("#carLoading").addClass("d-none");
                displayCars(allCars);
            },
            error: function () {
                $("#carLoading").addClass("d-none");
                $("#carError").removeClass("d-none").text("We could not load the vehicle collection. Please check that data/cars.json is available.");
            }
        });
    }

    // Display vehicle cards in the inventory grid.
    function displayCars(cars) {
        var html = "";

        if (cars.length === 0) {
            $("#carGrid").html('<div class="col-12 no-results"><i class="bi bi-car-front fs-2 d-block mb-2 text-secondary"></i><h3>No vehicles found</h3><p class="text-muted">Try changing or clearing the filters.</p></div>');
            return;
        }

        for (var i = 0; i < cars.length; i++) {
            var car = cars[i];
            html += '<div class="col-sm-6 col-xl-4" data-aos="fade-up">';
            html += '  <article class="vehicle-card">';
            html += '    <div class="vehicle-image">';
            html += '      <img src="' + car.image + '" alt="' + car.brand + ' ' + car.model + '" onerror="this.src=\'https://placehold.co/800x500/07111f/c9a45c?text=' + car.brand + '+Vehicle\'">';
            html += '      <span class="vehicle-category">' + car.category + '</span>';
            html += '    </div>';
            html += '    <div class="vehicle-body">';
            html += '      <span class="vehicle-brand">' + car.brand + '</span>';
            html += '      <h3>' + car.model + '</h3>';
            html += '      <div class="vehicle-meta"><span><i class="bi bi-calendar3 me-1"></i>' + car.year + '</span><span><i class="bi bi-fuel-pump me-1"></i>' + car.fuelType + '</span></div>';
            html += '      <div class="vehicle-footer"><span class="vehicle-price">' + car.price + '</span><button type="button" class="btn btn-gold" data-car-id="' + car.id + '">View Details</button></div>';
            html += '    </div>';
            html += '  </article>';
            html += '</div>';
        }

        $("#carGrid").html(html);
        AOS.refresh();
    }

    // Filter cars by search text, brand and performance category.
    function filterCars() {
        var searchText = $("#carSearch").val().toLowerCase();
        var brand = $("#brandFilter").val();
        var category = $("#categoryFilter").val();
        var filteredCars = [];

        for (var i = 0; i < allCars.length; i++) {
            var car = allCars[i];
            var combinedName = (car.brand + " " + car.model).toLowerCase();
            var matchesSearch = combinedName.indexOf(searchText) !== -1;
            var matchesBrand = brand === "All" || car.brand === brand;
            var matchesCategory = category === "All" || car.category === category;

            if (matchesSearch && matchesBrand && matchesCategory) {
                filteredCars.push(car);
            }
        }

        displayCars(filteredCars);
    }

    // Open a reusable modal and fill it with the selected vehicle.
    function showCarDetails(carId) {
        var selectedCar = null;

        for (var i = 0; i < allCars.length; i++) {
            if (allCars[i].id === carId) {
                selectedCar = allCars[i];
                break;
            }
        }

        if (!selectedCar) {
            return;
        }

        $("#carDetailsTitle").text(selectedCar.brand + " " + selectedCar.model);

        var features = "";
        for (var f = 0; f < selectedCar.features.length; f++) {
            features += '<span><i class="bi bi-check2 me-1"></i>' + selectedCar.features[f] + '</span>';
        }

        var html = '<div class="row g-4">';
        html += '  <div class="col-lg-7"><img class="detail-image" src="' + selectedCar.image + '" alt="' + selectedCar.brand + ' ' + selectedCar.model + '" onerror="this.src=\'https://placehold.co/900x600/07111f/c9a45c?text=Vehicle+Image\'"></div>';
        html += '  <div class="col-lg-5"><div class="detail-list">';
        html += '    <div class="detail-item"><small>BRAND</small><strong>' + selectedCar.brand + '</strong></div>';
        html += '    <div class="detail-item"><small>MODEL</small><strong>' + selectedCar.model + '</strong></div>';
        html += '    <div class="detail-item"><small>YEAR</small><strong>' + selectedCar.year + '</strong></div>';
        html += '    <div class="detail-item"><small>PRICE</small><strong>' + selectedCar.price + '</strong></div>';
        html += '    <div class="detail-item"><small>ENGINE</small><strong>' + selectedCar.engine + '</strong></div>';
        html += '    <div class="detail-item"><small>TRANSMISSION</small><strong>' + selectedCar.transmission + '</strong></div>';
        html += '    <div class="detail-item"><small>FUEL TYPE</small><strong>' + selectedCar.fuelType + '</strong></div>';
        html += '    <div class="detail-item"><small>CATEGORY</small><strong>' + selectedCar.category + '</strong></div>';
        html += '  </div></div></div>';
        html += '  <hr class="my-4">';
        html += '  <div class="row g-4"><div class="col-md-7"><h3 class="h5 fw-bold">Vehicle Description</h3><p class="text-secondary">' + selectedCar.description + '</p></div>';
        html += '  <div class="col-md-5"><h3 class="h6 fw-bold">Main Features</h3><div class="feature-list">' + features + '</div></div></div>';
        html += '  <div class="alert alert-light border mt-3 mb-0"><i class="bi bi-geo-alt me-2 text-warning"></i><strong>Dealer location:</strong> ' + selectedCar.location + '</div>';

        $("#carDetailsBody").html(html);
        var modal = new bootstrap.Modal(document.getElementById("carDetailsModal"));
        modal.show();
    }

    // ==============================
    // Warranty functions
    // ==============================

    function loadWarranty() {
        $.ajax({
            url: "data/warranty.json",
            method: "GET",
            dataType: "json",
            success: function (warranties) {
                allWarranty = warranties;
                $("#warrantyLoading").addClass("d-none");

                var html = "";
                for (var i = 0; i < warranties.length; i++) {
                    var warranty = warranties[i];
                    html += '<div class="col-md-6 col-lg-4" data-aos="zoom-in"><article class="warranty-card">';
                    html += '  <span class="demo-badge">Sample / Demo Scheme</span><div class="warranty-icon"><i class="bi bi-shield-check"></i></div>';
                    html += '  <h3>' + warranty.brand + '</h3><div class="warranty-duration">' + warranty.duration + '</div>';
                    html += '  <p>' + warranty.summary + '</p><button type="button" class="btn btn-gold btn-sm" data-warranty-id="' + warranty.id + '">View Details</button>';
                    html += '</article></div>';
                }
                $("#warrantyGrid").html(html);
                AOS.refresh();
            },
            error: function () {
                $("#warrantyLoading").addClass("d-none");
                $("#warrantyError").removeClass("d-none").text("We could not load warranty schemes. Please check that data/warranty.json is available.");
            }
        });
    }

    function showWarrantyDetails(warrantyId) {
        var selected = null;
        for (var i = 0; i < allWarranty.length; i++) {
            if (allWarranty[i].id === warrantyId) {
                selected = allWarranty[i];
                break;
            }
        }
        if (!selected) { return; }

        $("#warrantyModalTitle").text(selected.brand + " Warranty");
        var conditions = "";
        for (var c = 0; c < selected.conditions.length; c++) {
            conditions += '<li class="mb-2">' + selected.conditions[c] + '</li>';
        }

        var html = '<div class="alert alert-warning"><strong>Demonstration only:</strong> ' + selected.disclaimer + '</div>';
        html += '<div class="detail-list mb-4"><div class="detail-item"><small>DURATION</small><strong>' + selected.duration + '</strong></div><div class="detail-item"><small>COVERAGE TYPE</small><strong>' + selected.coverageType + '</strong></div></div>';
        html += '<h3 class="h5 fw-bold">Coverage Information</h3><p>' + selected.coverage + '</p><h3 class="h6 fw-bold mt-4">Important Conditions</h3><ul>' + conditions + '</ul>';
        $("#warrantyModalBody").html(html);
        new bootstrap.Modal(document.getElementById("warrantyModal")).show();
    }

    // ==============================
    // Finance functions
    // ==============================

    function loadFinance() {
        $.ajax({
            url: "data/finance.json",
            method: "GET",
            dataType: "json",
            success: function (options) {
                allFinance = options;
                $("#financeLoading").addClass("d-none");

                var html = "";
                for (var i = 0; i < options.length; i++) {
                    var option = options[i];
                    html += '<div class="col-md-6 col-lg-4" data-aos="fade-up"><article class="finance-card">';
                    html += '  <span class="finance-brand">' + option.brand + '</span><h3>' + option.schemeTitle + '</h3><div class="finance-model">' + option.model + '</div>';
                    html += '  <div class="finance-values"><div><small>DOWN PAYMENT</small><strong>' + option.downPayment + '</strong></div><div><small>INSTALLMENT</small><strong>' + option.installment + '</strong></div></div>';
                    html += '  <button type="button" class="btn btn-gold btn-sm" data-finance-id="' + option.id + '">View Scheme</button>';
                    html += '</article></div>';
                }
                $("#financeGrid").html(html);
                AOS.refresh();
            },
            error: function () {
                $("#financeLoading").addClass("d-none");
                $("#financeError").removeClass("d-none").text("We could not load financing options. Please check that data/finance.json is available.");
            }
        });
    }

    function showFinanceDetails(financeId) {
        var selected = null;
        for (var i = 0; i < allFinance.length; i++) {
            if (allFinance[i].id === financeId) {
                selected = allFinance[i];
                break;
            }
        }
        if (!selected) { return; }

        $("#financeModalTitle").text(selected.schemeTitle);
        var html = '<div class="alert alert-warning"><strong>Illustrative offer:</strong> ' + selected.disclaimer + '</div>';
        html += '<div class="detail-list mb-4"><div class="detail-item"><small>BRAND</small><strong>' + selected.brand + '</strong></div><div class="detail-item"><small>MODEL</small><strong>' + selected.model + '</strong></div><div class="detail-item"><small>DOWN PAYMENT</small><strong>' + selected.downPayment + '</strong></div><div class="detail-item"><small>INSTALLMENT</small><strong>' + selected.installment + '</strong></div><div class="detail-item"><small>DURATION</small><strong>' + selected.duration + '</strong></div><div class="detail-item"><small>ESTIMATED APR</small><strong>' + selected.apr + '</strong></div></div>';
        html += '<h3 class="h5 fw-bold">Scheme Information</h3><p>' + selected.details + '</p><h3 class="h6 fw-bold mt-3">Key Conditions</h3><p>' + selected.conditions + '</p>';
        $("#financeModalBody").html(html);
        new bootstrap.Modal(document.getElementById("financeModal")).show();
    }

    // ==============================
    // Navigation and filter behavior
    // ==============================

    function initializeNavigation() {
        $(".navbar-nav .nav-link").on("click", function () {
            $(".navbar-nav .nav-link").removeClass("active");
            $(this).addClass("active");

            if ($(".navbar-collapse").hasClass("show")) {
                bootstrap.Collapse.getOrCreateInstance(document.getElementById("mainMenu")).hide();
            }
        });

        $(".navbar-brand").on("click", function () {
            $(".navbar-collapse").removeClass("show");
        });

        $(window).on("scroll", function () {
            if ($(window).scrollTop() > 50) { $("#mainNavbar").addClass("scrolled"); }
            else { $("#mainNavbar").removeClass("scrolled"); }
            updateActiveNavigation();
        });
    }

    function updateActiveNavigation() {
        var scrollPosition = $(window).scrollTop() + 150;
        $("main section[id], header[id]").each(function () {
            var sectionTop = $(this).offset().top;
            var sectionBottom = sectionTop + $(this).outerHeight();
            var sectionId = $(this).attr("id");

            if (scrollPosition >= sectionTop && scrollPosition < sectionBottom) {
                $(".navbar-nav .nav-link").removeClass("active");
                $(".navbar-nav .nav-link[href='#" + sectionId + "']").addClass("active");
            }
        });
    }

    function initializeFilters() {
        $("#carSearch").on("input", filterCars);
        $("#brandFilter").on("change", filterCars);
        $("#categoryFilter").on("change", filterCars);

        $("#clearFilters").on("click", function () {
            $("#carSearch").val("");
            $("#brandFilter").val("All");
            $("#categoryFilter").val("All");
            $(".brand-card").removeClass("active");
            $('.brand-card[data-brand="All"]').addClass("active");
            filterCars();
        });

        $("#brandGrid").on("click", ".brand-card", function () {
            var brand = $(this).attr("data-brand");
            $(".brand-card").removeClass("active");
            $(this).addClass("active");
            $("#brandFilter").val(brand);
            filterCars();
            $("html, body").animate({ scrollTop: $("#cars").offset().top - 78 }, 650);
        });

        $("#performance").on("click", "[data-category]", function () {
            var category = $(this).attr("data-category");
            $("#categoryFilter").val(category);
            filterCars();
            $("html, body").animate({ scrollTop: $("#cars").offset().top - 78 }, 650);
        });

        $("#carGrid").on("click", "[data-car-id]", function () {
            showCarDetails($(this).attr("data-car-id"));
        });

        $("#warrantyGrid").on("click", "[data-warranty-id]", function () {
            showWarrantyDetails($(this).attr("data-warranty-id"));
        });

        $("#financeGrid").on("click", "[data-finance-id]", function () {
            showFinanceDetails($(this).attr("data-finance-id"));
        });

        $("[data-footer-brand]").on("click", function () {
            var brand = $(this).attr("data-footer-brand");
            $("#brandFilter").val(brand);
            filterCars();
        });
    }

    // ==============================
    // Gallery, contact and utility functions
    // ==============================

    function initializeGallery() {
        var galleryImages = [
            { src: "https://images.unsplash.com/photo-1504215680853-026ed2a45def?auto=format&fit=crop&w=1600&q=88", title: "Sports Car Detail" },
            { src: "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1600&q=88", title: "Modern Sedan" },
            { src: "https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&w=1600&q=88", title: "Urban SUV" },
            { src: "https://images.unsplash.com/photo-1553440569-bcc63803a83d?auto=format&fit=crop&w=1600&q=88", title: "Luxury Interior" },
            { src: "https://images.unsplash.com/photo-1514867644123-6385d1b5d2bb?auto=format&fit=crop&w=1600&q=88", title: "Premium Vehicle" }
        ];

        $(".gallery-item").on("click", function () {
            var index = parseInt($(this).attr("data-gallery-index"), 10);
            $("#galleryModalTitle").text(galleryImages[index].title);
            $("#galleryModalImage").attr("src", galleryImages[index].src);
            new bootstrap.Modal(document.getElementById("galleryModal")).show();
        });
    }

    function initializeContactForm() {
        var form = document.getElementById("contactForm");

        $("#contactForm").on("submit", function (event) {
            event.preventDefault();

            if (!form.checkValidity()) {
                $("#formSuccess").addClass("d-none");
                form.classList.add("was-validated");
                return;
            }

            form.classList.add("was-validated");
            $("#formSuccess").removeClass("d-none");
            form.reset();
            form.classList.remove("was-validated");
        });
    }

    function initializeBackToTop() {
        $(window).on("scroll", function () {
            if ($(window).scrollTop() > 500) { $("#backToTop").addClass("show"); }
            else { $("#backToTop").removeClass("show"); }
        });

        $("#backToTop").on("click", function () {
            $("html, body").animate({ scrollTop: 0 }, 650);
        });
    }

    function initializeAOS() {
        if (typeof AOS !== "undefined") {
            AOS.init({ duration: 700, once: true, offset: 80, easing: "ease-out-cubic" });
        }
    }

    // This is a browser-local demo counter, not a real global visitor counter.
    function updateVisitorCount() {
        // localStorage stores the browser-local demo total; sessionStorage prevents refreshes from counting again.
        if (sessionStorage.getItem("carrioSessionCounted") !== "yes") {
            var count = parseInt(localStorage.getItem("carrioVisitorCount") || "0", 10);
            count += 1;
            localStorage.setItem("carrioVisitorCount", count);
            sessionStorage.setItem("carrioSessionCounted", "yes");
        }

        $("#visitorCount").text(localStorage.getItem("carrioVisitorCount") || "1");
    }

    function updateDateTime() {
        var now = new Date();
        var dateOptions = { weekday: "short", year: "numeric", month: "short", day: "numeric" };
        $("#tickerDate").text(now.toLocaleDateString(undefined, dateOptions));
        $("#tickerTime").text(now.toLocaleTimeString());
        $("#copyrightYear").text(now.getFullYear());
    }

    function setCopyrightYear() {
        $("#copyrightYear").text(new Date().getFullYear());
    }

    // Request location once, only in response to normal page load.
    function requestApproximateLocation() {
        $("#tickerLocation").text("Location unavailable");
    }
});

// Upgrade features loaded separately to keep the original beginner-friendly script readable.
$(document).ready(function () {
    var allBrands = [];
    var expandedBrands = {};

    loadBrands();
    loadBrandVideos();
    initializeLoadingScreen();
    initializeScrollProgress();

    function loadBrands() {
        $.ajax({
            url: "data/brands.json",
            method: "GET",
            dataType: "json",
            success: function (brands) {
                allBrands = brands;
                displayBrandCards(brands);
            },
            error: function () {
                $("#brandGrid").html('<div class="col-12"><div class="alert alert-danger">Brand information could not be loaded.</div></div>');
            }
        });
    }

    function displayBrandCards(brands) {
        var html = '<div class="col-6 col-md-4 col-lg-3" data-aos="zoom-in"><button class="brand-card active" type="button" data-brand="All"><span class="brand-logo brand-all"><i class="bi bi-grid-3x3-gap"></i></span><strong>All Brands</strong><small>View Collection</small></button></div>';

        for (var i = 0; i < brands.length; i++) {
            var brand = brands[i];
            html += '<div class="col-6 col-md-4 col-lg-3" data-aos="zoom-in" data-aos-delay="' + ((i % 4) * 50) + '">';
            html += '  <article class="brand-card-premium">';
            html += '    <div class="brand-card-image"><img src="' + brand.logo + '" alt="' + brand.name + ' brand" loading="lazy" onerror="this.src=\'https://placehold.co/900x600/07111f/c9a45c?text=' + brand.name + '\'"></div>';
            html += '    <div class="brand-card-body"><h3>' + brand.name + '</h3><p>' + brand.description + '</p>';
            html += '      <div class="brand-card-actions"><a href="#" class="btn btn-gold btn-sm brand-official-link" target="_blank" rel="noopener" data-official-brand="' + brand.id + '">Official Website</a><button type="button" class="btn btn-outline-dark btn-sm" data-location-brand="' + brand.id + '">Company Location</button></div>';
            html += '      <div class="brand-mini-gallery">';
            for (var g = 0; g < brand.images.length; g++) {
                html += '<button type="button" data-brand-image="' + brand.images[g] + '" data-brand-title="' + brand.name + '" aria-label="Preview ' + brand.name + ' image"><img src="' + brand.images[g] + '" alt="' + brand.name + ' vehicle image ' + (g + 1) + '" loading="lazy"></button>';
            }
            html += '      </div>';
            html += '    </div></article></div>';
        }

        $("#brandGrid").html(html);

        $(".brand-official-link").on("click", function (event) {
            event.preventDefault();
            var brandId = $(this).attr("data-official-brand");
            var selected = null;
            for (var b = 0; b < allBrands.length; b++) { if (allBrands[b].id === brandId) { selected = allBrands[b]; break; } }
            if (selected) { window.open(selected.officialWebsite, "_blank", "noopener"); }
        });

        $("#brandGrid").on("click", "[data-brand-image]", function () {
            $("#brandImageModalTitle").text($(this).attr("data-brand-title") + " Brand Image");
            $("#brandImagePreview").attr("src", $(this).attr("data-brand-image"));
            new bootstrap.Modal(document.getElementById("brandImageModal")).show();
        });

        AOS.refresh();
    }

    function loadBrandVideos() {
        $.ajax({
            url: "data/brands.json",
            method: "GET",
            dataType: "json",
            success: function (brands) {
                allBrands = brands;
                var html = "";
                for (var i = 0; i < brands.length; i++) {
                    for (var v = 0; v < brands[i].videos.length; v++) {
                        var video = brands[i].videos[v];
                        html += '<div class="col-sm-6 col-lg-3" data-aos="zoom-in"><article class="video-card">';
                        html += '  <button type="button" class="video-thumbnail" data-video-file="' + video.file + '" data-video-title="' + video.title + '" data-video-poster="' + video.poster + '" aria-label="Play ' + video.title + '"><img src="' + video.poster + '" alt="' + video.title + '" loading="lazy"><span class="video-play"><i class="bi bi-play-fill"></i></span><small>' + video.duration + '</small></button>';
                        html += '  <div class="video-card-body"><span>' + brands[i].name + '</span><h3>' + video.title + '</h3></div></article></div>';
                    }
                }
                $("#videoLoading").addClass("d-none");
                $("#videoGrid").html(html);

                $("#videoGrid").on("click", "[data-video-file]", function () {
                    var file = $(this).attr("data-video-file");
                    var title = $(this).attr("data-video-title");
                    var poster = $(this).attr("data-video-poster");
                    var player = document.getElementById("brandVideoPlayer");
                    $("#videoModalTitle").text(title);
                    player.poster = poster;
                    player.pause();
                    player.removeAttribute("src");
                    player.load();
                    $(player).off("error").on("error", function () { showToast("Video placeholder", "No downloaded video is available for this preview yet. Add the MP4 file in assets/videos and keep this filename.", "warning"); });
                    player.setAttribute("src", file);
                    player.load();
                    new bootstrap.Modal(document.getElementById("videoModal")).show();
                });

                $("#videoModal").on("hidden.bs.modal", function () {
                    var player = document.getElementById("brandVideoPlayer");
                    player.pause();
                    player.removeAttribute("src");
                    player.load();
                });

                AOS.refresh();
            },
            error: function () {
                $("#videoLoading").addClass("d-none");
                $("#videoGrid").html('<div class="col-12"><div class="alert alert-danger">Brand videos could not be loaded.</div></div>');
            }
        });
    }

    // Limit long vehicle lists without changing the original filter logic.
    var observer = new MutationObserver(function () {
        window.clearTimeout(window.carLimitTimer);
        window.carLimitTimer = window.setTimeout(limitVehicleCards, 120);
    });

    if (document.getElementById("carGrid")) {
        observer.observe(document.getElementById("carGrid"), { childList: true });
    }

    function limitVehicleCards() {
        var $cards = $("#carGrid > [class*='col']");
        var brands = {};

        $cards.each(function () {
            var brand = $(this).find(".vehicle-brand").text().trim();
            if (!brand) { return; }
            if (!brands[brand]) { brands[brand] = []; }
            brands[brand].push($(this));
        });

        $("#carShowMoreArea").remove();

        var html = '<div id="carShowMoreArea" class="row g-2 mt-2">';
        for (var brandName in brands) {
            if (brands[brandName].length > 4) {
                html += '<div class="col-sm-6 col-lg-4"><button type="button" class="btn btn-outline-dark w-100 car-show-toggle" data-show-brand="' + brandName + '"><i class="bi bi-plus-circle me-1"></i> Show More ' + brandName + '</button></div>';
            }
        }
        html += '</div>';
        $("#cars .container").append(html);

        for (var name in brands) {
            var cards = brands[name];
            for (var c = 0; c < cards.length; c++) {
                $(cards[c]).toggle(c < 4 || expandedBrands[name] === true);
            }
        }

        $("#carShowMoreArea").off("click").on("click", "[data-show-brand]", function () {
            var brandName = $(this).attr("data-show-brand");
            expandedBrands[brandName] = !expandedBrands[brandName];
            limitVehicleCards();
            $(this).html(expandedBrands[brandName] ? '<i class="bi bi-dash-circle me-1"></i> Show Less ' + brandName : '<i class="bi bi-plus-circle me-1"></i> Show More ' + brandName);
        });
    }

    function initializeLoadingScreen() {
        $(window).on("load", function () { $("#pageLoader").addClass("loaded"); });
        window.setTimeout(function () { $("#pageLoader").addClass("loaded"); }, 1800);
    }

    function initializeScrollProgress() {
        $(window).on("scroll", function () {
            var height = document.documentElement.scrollHeight - window.innerHeight;
            var progress = height > 0 ? (window.scrollY / height) * 100 : 0;
            $("#scrollProgress").css("width", progress + "%");
        });
    }

    function showToast(title, message, type) {
        var headerClass = type === "danger" ? "text-danger" : type === "warning" ? "text-warning" : "text-success";
        var toast = $('<div class="toast carrio-toast" role="alert"><div class="toast-header"><strong class="me-auto ' + headerClass + '">' + title + '</strong><button type="button" class="btn-close" data-bs-dismiss="toast"></button></div><div class="toast-body">' + message + '</div></div>');
        $("#toastContainer").append(toast);
        new bootstrap.Toast(toast[0], { delay: 6000 }).show();
    }
});
