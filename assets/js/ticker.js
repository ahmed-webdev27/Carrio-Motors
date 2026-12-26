// Pakistan date and time ticker.
$(document).ready(function () {
    function updateTicker() {
        var now = new Date();
        var date = now.toLocaleDateString("en-GB", { timeZone: "Asia/Karachi", day: "2-digit", month: "2-digit", year: "numeric" }).replace(/-/g, "-");
        var time = now.toLocaleTimeString("en-PK", { timeZone: "Asia/Karachi", hour: "2-digit", minute: "2-digit", second: "2-digit" });
        $("#tickerDate").text(date);
        $("#tickerTime").text(time + " PKT");
        $("#copyrightYear").text(now.toLocaleDateString("en-GB", { timeZone: "Asia/Karachi", year: "numeric" }));
    }
    updateTicker();
    setInterval(updateTicker, 1000);
});
