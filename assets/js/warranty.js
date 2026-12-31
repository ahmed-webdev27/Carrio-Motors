// Warranty AJAX cards and dynamic modal.
$(document).ready(function () {
    var warranties = null;

    $(document).on("carrio:view-loaded", function (event, viewName) {
        if (viewName !== "warranty") { return; }
        if (warranties) {
            renderWarranties(warranties);
            return;
        }
        $.ajax({
            url: "./data/warranty.json",
            method: "GET",
            dataType: "json",
            success: function (items) { warranties = items; renderWarranties(items); },
            error: function () { $("#warrantyLoading").addClass("d-none"); $("#warrantyError").removeClass("d-none").text("Warranty data could not be loaded."); }
        });
    });

    $(document).on("click", "[data-warranty-id]", function () {
        var selected = null;
        if (!warranties) { return; }
        for (var i = 0; i < warranties.length; i++) { if (warranties[i].id === $(this).attr("data-warranty-id")) { selected = warranties[i]; break; } }
        if (!selected) { return; }
        $("#warrantyModalTitle").text(selected.brand + " Warranty");
        var conditions = ""; for (var c = 0; c < selected.conditions.length; c++) { conditions += '<li class="mb-2">' + selected.conditions[c] + '</li>'; }
        $("#warrantyModalBody").html('<div class="alert alert-warning"><strong>Demonstration only:</strong> ' + selected.disclaimer + '</div><div class="detail-list mb-4"><div class="detail-item"><small>DURATION</small><strong>' + selected.duration + '</strong></div><div class="detail-item"><small>COVERAGE</small><strong>' + selected.coverageType + '</strong></div></div><h3 class="h5 fw-bold">Coverage Information</h3><p>' + selected.coverage + '</p><h3 class="h6 fw-bold mt-4">Important Conditions</h3><ul>' + conditions + '</ul>');
        new bootstrap.Modal(document.getElementById("warrantyModal")).show();
    });

    function renderWarranties(items) {
        $("#warrantyLoading").addClass("d-none");
        var html = "";
        for (var i = 0; i < items.length; i++) { var item = items[i]; html += '<div class="col-md-6 col-lg-4"><article class="warranty-card"><span class="demo-badge">Sample / Demo Scheme</span><div class="warranty-icon"><i class="bi bi-shield-check"></i></div><h3>' + item.brand + '</h3><div class="warranty-duration">' + item.duration + '</div><p>' + item.summary + '</p><button type="button" class="btn btn-gold btn-sm" data-warranty-id="' + item.id + '">View Details</button></article></div>'; }
        $("#warrantyGrid").html(html);
    }
});
