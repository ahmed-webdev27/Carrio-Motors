// Finance cards and Pakistan EMI calculator.
$(document).ready(function () {
    var finance = null;

    $(document).on("carrio:view-loaded", function (event, viewName) {
        if (viewName !== "finance") { return; }
        if (finance) {
            renderFinance(finance);
            return;
        }
        $.ajax({
            url: "./data/finance.json",
            method: "GET",
            dataType: "json",
            success: function (items) { finance = items; renderFinance(items); },
            error: function () { $("#financeLoading").addClass("d-none"); $("#financeError").removeClass("d-none").text("Finance data could not be loaded."); }
        });
    });

    $(document).on("click", "#calculateEmi", calculateEmi);
    function calculateEmi() {
        var price = parseFloat($("#emiPrice").val()) || 0;
        var downPercent = parseFloat($("#emiDown").val()) || 0;
        var months = parseInt($("#emiMonths").val(), 10);
        var downPayment = price * downPercent / 100;
        var loanAmount = price - downPayment;
        var monthlyRate = 0.011;
        var monthly = loanAmount * monthlyRate * Math.pow(1 + monthlyRate, months) / (Math.pow(1 + monthlyRate, months) - 1);
        $("#emiResult").text("Estimated monthly installment: PKR " + Math.round(monthly).toLocaleString("en-PK") + " (demo rate)");
    }

    $(document).on("click", "[data-finance-id]", function () {
        var selected = null;
        if (!finance) { return; }
        for (var i = 0; i < finance.length; i++) { if (finance[i].id === $(this).attr("data-finance-id")) { selected = finance[i]; break; } }
        if (!selected) { return; }
        $("#financeModalTitle").text(selected.schemeTitle);
        $("#financeModalBody").html('<div class="alert alert-warning"><strong>Illustrative offer:</strong> ' + selected.disclaimer + '</div><div class="detail-list mb-4"><div class="detail-item"><small>BRAND</small><strong>' + selected.brand + '</strong></div><div class="detail-item"><small>MODEL</small><strong>' + selected.model + '</strong></div><div class="detail-item"><small>DOWN PAYMENT</small><strong>' + selected.downPayment + '</strong></div><div class="detail-item"><small>DURATION</small><strong>' + selected.duration + '</strong></div></div><h3 class="h5 fw-bold">Scheme Information</h3><p>' + selected.details + '</p><p><strong>Conditions:</strong> ' + selected.conditions + '</p>');
        new bootstrap.Modal(document.getElementById("financeModal")).show();
    });

    function renderFinance(items) {
        $("#financeLoading").addClass("d-none");
        var html = "";
        for (var i = 0; i < items.length; i++) { var item = items[i]; html += '<div class="col-md-6 col-lg-4"><article class="finance-card"><span class="finance-brand">' + item.brand + '</span><h3>' + item.schemeTitle + '</h3><div class="finance-model">' + item.model + '</div><div class="finance-values"><div><small>DOWN PAYMENT</small><strong>' + item.downPayment + '</strong></div><div><small>DURATION</small><strong>' + item.duration + '</strong></div></div><button type="button" class="btn btn-gold btn-sm" data-finance-id="' + item.id + '">View Scheme</button></article></div>'; }
        $("#financeGrid").html(html);
    }
});
