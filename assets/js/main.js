// Carrio Motors modular SPA loader.
// Loads shared components and section files separately using jQuery AJAX.

$(document).ready(function () {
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
    var completedSections = 0;

    function markSectionComplete() {
        completedSections++;
        if (completedSections === sections.length) {
            $(document).trigger("carrio:sections-loaded");
        }
    }

    function hidePageLoader() {
        $("#sectionLoading").remove();
        $("#pageLoader").addClass("loaded");
    }

    function checkInitialContent() {
        if ($("#home").length && $("#mainNavbar").length) {
            hidePageLoader();
        }
    }

    window.setTimeout(hidePageLoader, 8000);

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
                $(document).trigger("carrio:section-loaded", [sectionName]);
                checkInitialContent();
                markSectionComplete();
            },
            error: function () {
                $("#spaContent").append('<section class="section-padding"><div class="container"><div class="alert alert-danger">Could not load ' + sectionName + '.html.</div></div></section>');
                if (sectionName === "home") { hidePageLoader(); }
                markSectionComplete();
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

    function loadComponent(name, url, target, callback) {
        $.ajax({
            url: url,
            method: "GET",
            dataType: "html",
            success: function (html) {
                $(target).html(html);
                if (callback) { callback(); }
                $(document).trigger("carrio:component-loaded", [name]);
                checkInitialContent();
            },
            error: function () {
                $(target).html('<div class="alert alert-danger m-3">Could not load component: ' + name + '</div>');
                if (name === "navbar") { hidePageLoader(); }
            }
        });
    }
});
