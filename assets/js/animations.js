// AOS and professional reveal setup.
$(document).ready(function () {
    window.setTimeout(function () {
        if (typeof AOS !== "undefined") {
            AOS.init({ duration: 700, once: true, offset: 70, easing: "ease-out-cubic" });
        }
    }, 500);
});
