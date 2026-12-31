// Hash-routed SPA view loader.
document.addEventListener("DOMContentLoaded", function () {
    var routes = [
        "home", "brands", "performance", "vehicles", "warranty",
        "finance", "videos", "locations", "gallery", "about", "contact"
    ];
    var viewCache = new Map();
    var app = document.getElementById("app-content");
    var currentRoute = "";
    var navigationId = 0;
    var sharedUiPromise = null;
    document.getElementById("copyrightYear").textContent = new Date().getFullYear();

    function loadSharedUi() {
        if (sharedUiPromise) { return sharedUiPromise; }
        var toastContainer = document.createElement("div");
        toastContainer.id = "toastContainer";
        toastContainer.className = "toast-container position-fixed bottom-0 end-0 p-3";
        document.body.appendChild(toastContainer);

        sharedUiPromise = fetch("./components/modals.html")
            .then(function (response) {
                if (!response.ok) {
                    throw new Error("Modal markup request failed: " + response.status);
                }
                return response.text();
            })
            .then(function (html) {
                var template = document.createElement("template");
                template.innerHTML = html;
                document.body.appendChild(template.content);
                return true;
            })
            .catch(function (error) {
                console.error("Could not load shared modal markup.", error);
                return false;
            });
        return sharedUiPromise;
    }

    function getView(route) {
        if (!viewCache.has(route)) {
            var request = fetch("./pages/" + route + ".html")
                .then(function (response) {
                    if (!response.ok) {
                        throw new Error("Page request failed: " + response.status);
                    }
                    return response.text();
                })
                .catch(function (error) {
                    viewCache.delete(route);
                    throw error;
                });
            viewCache.set(route, request);
        }
        return viewCache.get(route);
    }

    function showLoading() {
        app.setAttribute("aria-busy", "true");
        app.innerHTML = '<div class="section-loading" role="status"><span class="spinner-border text-warning" aria-hidden="true"></span><span>Loading Carrio Motors...</span></div>';
    }

    function showError(error) {
        console.error("Could not load the requested page.", error);
        app.setAttribute("aria-busy", "false");
        app.innerHTML = '<section class="section-padding"><div class="container"><div class="alert alert-danger" role="alert">This page could not be loaded. Please check your connection and try again.</div></div></section>';
    }

    function renderRoute(route) {
        if (!routes.includes(route)) {
            if (route) {
                window.location.hash = "#home";
                return;
            }
            route = "home";
        }

        var requestId = ++navigationId;
        var previousRoute = currentRoute;
        currentRoute = route;
        if (previousRoute) {
            $(document).trigger("carrio:view-unloading", [previousRoute]);
        }

        showLoading();
        loadSharedUi().then(function (sharedUiLoaded) {
            return getView(route).then(function (html) {
                if (requestId !== navigationId) { return; }

                var template = document.createElement("template");
                template.innerHTML = html;
                app.replaceChildren(template.content.cloneNode(true));
                app.setAttribute("aria-busy", "false");
                $(document).trigger("carrio:view-loaded", [route]);
                if (!sharedUiLoaded) {
                    console.error("Some page dialogs are unavailable because shared markup failed to load.");
                }
                if (typeof AOS !== "undefined") { AOS.refresh(); }
                window.scrollTo({
                    top: 0,
                    behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"
                });
            });
        }).catch(function (error) {
            if (requestId === navigationId) { showError(error); }
        });
    }

    document.addEventListener("click", function (event) {
        var link = event.target.closest('a[href^="#"]');
        if (!link) { return; }
        var href = link.getAttribute("href");
        if (href === "#") {
            event.preventDefault();
            return;
        }
        var route = href.slice(1).toLowerCase();
        if (!routes.includes(route)) { return; }

        event.preventDefault();
        if (window.location.hash === "#" + route) {
            renderRoute(route);
        } else {
            window.location.hash = route;
        }

        var menu = document.getElementById("mainMenu");
        if (menu && menu.classList.contains("show")) {
            bootstrap.Collapse.getOrCreateInstance(menu).hide();
        }
    });

    window.addEventListener("hashchange", function () {
        renderRoute(window.location.hash.slice(1).toLowerCase());
    });

    loadSharedUi();
    var initialRoute = window.location.hash.slice(1).toLowerCase();
    if (!initialRoute) {
        window.location.hash = "#home";
    } else {
        renderRoute(initialRoute);
    }
});
