// Local gallery preview modal.
$(document).ready(function () {
    $(document).on("click", "[data-gallery-index]", function () {
        var image = $(this).find("img").attr("src");
        var title = $(this).find("img").attr("alt") || "Gallery Preview";
        $("#galleryModalTitle").text(title);
        $("#galleryModalImage").attr("src", image).attr("alt", title);
        new bootstrap.Modal(document.getElementById("galleryModal")).show();
    });
});
