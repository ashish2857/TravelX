
const fs = require("fs");
const path = require("path");

const filePath = path.join(__dirname, "bookings.json");

function getBookings() {
    if (!fs.existsSync(filePath)) {
        fs.writeFileSync(filePath, "[]");
    }

    const data = fs.readFileSync(filePath, "utf8");
    return JSON.parse(data);
}

function saveBooking(booking) {
    const bookings = getBookings();
    bookings.push(booking);

    fs.writeFileSync(
        filePath,
        JSON.stringify(bookings, null, 2)
    );
}

module.exports = {
    getBookings,
    saveBooking
};
