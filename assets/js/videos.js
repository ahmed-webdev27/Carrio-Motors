// Brand video cards and modal playback control.
$(document).ready(function () {
    var brands = null;

    $(document).on("carrio:view-loaded", function (event, viewName) {
        if (viewName !== "videos") { return; }
        if (brands) {
            renderVideos(brands);
            return;
        }
        $.ajax({
            url: "./data/brands.json",
            method: "GET",
            dataType: "json",
            success: function (items) { brands = items; renderVideos(items); },
            error: function () { $("#videoLoading").addClass("d-none"); $("#videoGrid").html('<div class="col-12"><div class="alert alert-danger">Video information could not be loaded.</div></div>'); }
        });
    });

    $(document).on("click", "[data-video-file]", function () {
        var player = document.getElementById("brandVideoPlayer");
        $("#videoModalTitle").text($(this).attr("data-video-title"));
        player.poster = $(this).attr("data-video-poster"); player.pause(); player.removeAttribute("src"); player.load(); player.setAttribute("src", $(this).attr("data-video-file")); player.load();
        $(player).off("error").on("error", function () { showVideoToast(); });
        new bootstrap.Modal(document.getElementById("videoModal")).show();
    });
    $(document).on("hidden.bs.modal", "#videoModal", function () { var player = document.getElementById("brandVideoPlayer"); player.pause(); player.removeAttribute("src"); player.load(); });

    function showVideoToast() { var toast = $('<div class="toast carrio-toast" role="alert"><div class="toast-header"><strong class="me-auto text-warning">Video placeholder</strong><button type="button" class="btn-close" data-bs-dismiss="toast"></button></div><div class="toast-body">Licensed MP4 footage has not been downloaded. Add the named file inside assets/videos to enable playback.</div></div>'); $("#toastContainer").append(toast); new bootstrap.Toast(toast[0], { delay: 7000 }).show(); }

    function renderVideos(items) {
        var html = "";
        for (var i = 0; i < items.length; i++) {
            for (var v = 0; v < items[i].videos.length; v++) {
                var video = items[i].videos[v];
                html += '<div class="col-sm-6 col-lg-3"><article class="video-card"><button type="button" class="video-thumbnail" data-video-file="' + video.file + '" data-video-title="' + video.title + '" data-video-poster="' + video.poster + '"><img src="' + video.poster + '" alt="' + video.title + '" loading="lazy"><span class="video-play"><i class="bi bi-play-fill"></i></span><small>' + video.duration + '</small></button><div class="video-card-body"><span>' + items[i].name + '</span><h3>' + video.title + '</h3></div></article></div>';
            }
        }
        $("#videoLoading").addClass("d-none");
        $("#videoGrid").html(html);
    }
});
