// Store contact enquiries in this browser; submissions are not sent to a server.
$(document).ready(function () {
    $(document).on("submit", "#contactForm", function (event) {
        event.preventDefault();
        var form = this;
        var nameInput = form.querySelector("#fullName");
        var fullName = nameInput.value.trim().replace(/\s+/g, " ");
        nameInput.setCustomValidity("");
        if (fullName.length < 3 || fullName.length > 16 || !/^[\p{L}]+(?:[ '\u2019-][\p{L}]+)*$/u.test(fullName)) {
            nameInput.setCustomValidity("Use 3 to 16 letters, spaces, apostrophes, or hyphens only.");
        }

        if (!form.checkValidity()) {
            $("#formFeedback").addClass("d-none");
            form.classList.add("was-validated");
            return;
        }

        var submission = {
            name: fullName,
            email: $("#emailAddress").val().trim(),
            phone: $("#phoneNumber").val().trim(),
            subject: $("#subject").val().trim(),
            message: $("#message").val().trim(),
            submittedAt: new Date().toISOString()
        };

        try {
            var savedSubmissions = JSON.parse(localStorage.getItem("carrioContactSubmissions") || "[]");
            if (!Array.isArray(savedSubmissions)) {
                throw new Error("Stored contact submissions are not a list.");
            }
            savedSubmissions.push(submission);
            localStorage.setItem("carrioContactSubmissions", JSON.stringify(savedSubmissions));
        } catch (error) {
            $("#formFeedback")
                .removeClass("d-none alert-success")
                .addClass("alert-danger")
                .text("Your message could not be saved in this browser. Check your storage settings and try again.");
            return;
        }

        $("#formFeedback")
            .removeClass("d-none alert-danger")
            .addClass("alert-success")
            .text("Thank you, " + submission.name + "! We'll catch you soon.");
        form.reset();
        form.classList.remove("was-validated");
    });

    $(document).on("input", "#fullName", function () {
        this.setCustomValidity("");
    });
});
