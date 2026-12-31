// Active navigation state and responsive menu behavior.
$(document).ready(function () {
    $(document).on("carrio:view-loaded", function (event, route) {
        $(".navbar-nav .nav-link")
            .removeClass("active")
            .filter("[href='#" + route + "']")
            .addClass("active");
    });

    $(window).on("scroll", function () {
        $("#mainNavbar").toggleClass("scrolled", $(window).scrollTop() > 50);
    });
});
