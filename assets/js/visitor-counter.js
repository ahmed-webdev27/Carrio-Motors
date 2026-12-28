// Browser-local session visitor demonstration.
// localStorage stores the browser-local total and sessionStorage prevents refreshes in the same tab from counting again.
$(document).ready(function () {
    if (sessionStorage.getItem("carrioSessionCounted") !== "yes") {
        var storedTotal = parseInt(localStorage.getItem("carrioVisitorCount") || "0", 10);
        var total = (Number.isFinite(storedTotal) ? storedTotal : 0) + 1;
        localStorage.setItem("carrioVisitorCount", total);
        sessionStorage.setItem("carrioSessionCounted", "yes");
    }

    function displayVisitorCount() {
        $("#visitorCount").text(localStorage.getItem("carrioVisitorCount") || "1");
    }

    $(document).on("carrio:component-loaded", function (event, componentName) {
        if (componentName === "visitorCounter") { displayVisitorCount(); }
    });

    displayVisitorCount();
});
