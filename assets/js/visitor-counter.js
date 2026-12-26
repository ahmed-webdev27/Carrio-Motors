// Browser-local session visitor demonstration.
// localStorage stores the browser-local total and sessionStorage prevents refreshes in the same tab from counting again.
$(document).ready(function () {
    if (sessionStorage.getItem("carrioSessionCounted") !== "yes") {
        var total = parseInt(localStorage.getItem("carrioVisitorCount") || "0", 10) + 1;
        localStorage.setItem("carrioVisitorCount", total);
        sessionStorage.setItem("carrioSessionCounted", "yes");
    }

    window.setTimeout(function () {
        $("#visitorCount").text(localStorage.getItem("carrioVisitorCount") || "1");
    }, 300);
});
