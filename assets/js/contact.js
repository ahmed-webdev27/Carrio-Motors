// Frontend-only contact form validation.
$(document).ready(function () {
    $(document).on("submit", "#contactForm", function (event) {
        event.preventDefault();
        var form = this;
        if (!form.checkValidity()) {
            $("#formSuccess").addClass("d-none");
            form.classList.add("was-validated");
            return;
        }
        $("#formSuccess").removeClass("d-none");
        form.reset();
        form.classList.remove("was-validated");
    });
});
