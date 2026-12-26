// Carrio Motors modular SPA loader.
// Loads shared components and section files separately using jQuery AJAX.

$(document).ready(function () {
    loadComponent("loadingScreen", "components/loading-screen.html", "#loadingScreen");
    loadComponent("navbar", "components/navbar.html", "#navbarContainer", function () {
        loadComponent("visitorCounter", "components/visitor-counter.html", "#visitorCounterContainer");
    });
    loadComponent("ticker", "components/ticker.html", "#tickerContainer");
    loadComponent("backToTop", "components/back-to-top.html", "#backToTopContainer");
    loadComponent("modals", "components/modals.html", "#modalsContainer");

    var sections = [
        "home", "brands", "performance", "vehicles", "warranty",
        "finance", "videos", "locations", "gallery", "about", "contact", "sitemap"
    ];

    var loadedSections = {};

    // Load each section once and place it inside the main SPA element.
    function loadSection(sectionName) {
        if (loadedSections[sectionName]) { return; }
        loadedSections[sectionName] = true;

        $.ajax({
            url: "pages/" + sectionName + ".html",
            method: "GET",
            dataType: "html",
            success: function (html) {
                $("#spaContent").append(html);
            },
            error: function () {
                $("#spaContent").append('<section class="section-padding"><div class="container"><div class="alert alert-danger">Could not load ' + sectionName + '.html.</div></div></section>');
            }
        });
    }

    // Load sections in website order. Footer is loaded after the sitemap.
    for (var i = 0; i < sections.length; i++) {
        loadSection(sections[i]);
    }

    $.ajax({
        url: "pages/footer.html",
        method: "GET",
        dataType: "html",
        success: function (html) { $("#spaContent").append(html); },
        error: function () { $("#spaContent").append('<footer class="footer"><div class="container"><p>Footer could not be loaded.</p></div></footer>'); }
    });

    // Remove the loading indicator after components and sections begin to appear.
    window.setTimeout(function () { $("#sectionLoading").remove(); $("#pageLoader").addClass("loaded"); }, 1600);

    $(window).on("load", function () { $("#pageLoader").addClass("loaded"); });

    function loadComponent(name, url, target, callback) {
        $.ajax({
            url: url,
            method: "GET",
            dataType: "html",
            success: function (html) {
                $(target).html(html);
                if (callback) { callback(); }
            },
            error: function () { $(target).html('<div class="alert alert-danger m-3">Could not load component: ' + name + '</div>'); }
        });
    }
});
