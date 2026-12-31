// Brand cards are rendered when their route is active and cached for later visits.
$(document).ready(function () {
    var brands = null;

    $(document).on("carrio:view-loaded", function (event, viewName) {
        if (viewName !== "brands") { return; }
        if (brands) {
            renderBrands(brands);
            return;
        }
        $.ajax({
            url: "./data/brands.json",
            method: "GET",
            dataType: "json",
            success: function (items) { brands = items; renderBrands(items); },
            error: function () { $("#brandGrid").html('<div class="col-12"><div class="alert alert-danger">Brand information could not be loaded.</div></div>'); }
        });
    });

    function renderBrands(items) {
        var html = '<div class="col-6 col-md-4 col-lg-3"><button class="brand-card active" type="button" data-brand="All"><span class="brand-logo brand-all"><i class="bi bi-grid-3x3-gap"></i></span><strong>All Brands</strong><small>View Collection</small></button></div>';
        for (var i = 0; i < items.length; i++) {
            var brand = items[i];
            html += '<div class="col-6 col-md-4 col-lg-3" data-aos="zoom-in"><article class="brand-card-premium"><div class="brand-card-image"><img src="' + brand.logo + '" alt="' + brand.name + ' brand" loading="lazy"></div><div class="brand-card-body"><h3>' + brand.name + '</h3><p>' + brand.description + '</p><div class="brand-card-actions"><a href="' + brand.officialWebsite + '" target="_blank" rel="noopener" class="btn btn-gold btn-sm">Official Website</a><button type="button" class="btn btn-outline-dark btn-sm" data-location-brand="' + brand.id + '">Company Location</button></div><div class="brand-mini-gallery">';
            for (var g = 0; g < brand.images.length; g++) { html += '<button type="button" data-brand-image="' + brand.images[g] + '" data-brand-title="' + brand.name + '" aria-label="Preview ' + brand.name + ' image"><img src="' + brand.images[g] + '" alt="' + brand.name + ' vehicle image ' + (g + 1) + '" loading="lazy"></button>'; }
            html += '</div></div></article></div>';
        }
        $("#brandGrid").html(html);
        $("#brandGrid").off("click").on("click", "[data-brand-image]", function () {
            $("#brandImageModalTitle").text($(this).attr("data-brand-title") + " Brand Image");
            $("#brandImagePreview").attr("src", $(this).attr("data-brand-image"));
            new bootstrap.Modal(document.getElementById("brandImageModal")).show();
        });
        if (typeof AOS !== "undefined") { AOS.refresh(); }
    }
});
