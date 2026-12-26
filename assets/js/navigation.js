// Smooth navigation and active menu links.
$(document).ready(function () {
    $(document).on("click", ".nav-link, .navbar-brand, .sitemap-section a, .footer a[href^='#']", function (event) {
        var href = $(this).attr("href");
        if (!href || href.charAt(0) !== "#") { return; }
        var target = $(href);
        if (target.length) {
            event.preventDefault();
            $("html, body").animate({ scrollTop: target.offset().top - 78 }, 650);
        }
        if ($(".navbar-collapse").hasClass("show")) {
            bootstrap.Collapse.getOrCreateInstance(document.getElementById("mainMenu")).hide();
        }
    });

    $(window).on("scroll", function () {
        $("#mainNavbar").toggleClass("scrolled", $(window).scrollTop() > 50);
        var position = $(window).scrollTop() + 150;
        $("main section[id], header[id]").each(function () {
            var top = $(this).offset().top;
            var bottom = top + $(this).outerHeight();
            var id = $(this).attr("id");
            if (position >= top && position < bottom) {
                $(".navbar-nav .nav-link").removeClass("active");
                $(".navbar-nav .nav-link[href='#" + id + "']").addClass("active");
            }
        });

        $("#backToTop").toggleClass("show", $(window).scrollTop() > 500);
        var height = document.documentElement.scrollHeight - window.innerHeight;
        var progress = height > 0 ? ($(window).scrollTop() / height) * 100 : 0;
        $("#scrollProgress").css("width", progress + "%");
    });

    $(document).on("click", "#backToTop", function () { $("html, body").animate({ scrollTop: 0 }, 650); });
});
