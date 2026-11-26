
const express = require("express");
const path = require("path");
const { getBookings, saveBooking } = require("./database");

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// Check server status
app.get("/api/status", (req, res) => {
    res.json({
        message: "TravelX server is running successfully!"
    });
});

// Get all bookings
app.get("/api/bookings", (req, res) => {
    try {
        const bookings = getBookings();
        res.json(bookings);
    } catch (error) {
        res.status(500).json({
            message: "Unable to retrieve bookings."
        });
    }
});

// Save a new booking
app.post("/api/bookings", (req, res) => {
    try {
        const {
            name,
            email,
            destination,
            travelDate,
            travelers,
            packageName,
            packagePrice
        } = req.body;

        // Validate booking details
        if (
            !name ||
            !email ||
            !destination ||
            !travelDate ||
            !travelers ||
            !packageName ||
            !packagePrice
        ) {
            return res.status(400).json({
                message: "Please fill in all booking details."
            });
        }

        const numberOfTravelers = Number(travelers);
        const price = Number(packagePrice);

        if (
            !Number.isInteger(numberOfTravelers) ||
            numberOfTravelers < 1 ||
            numberOfTravelers > 20 ||
            !Number.isFinite(price) ||
            price <= 0
        ) {
            return res.status(400).json({
                message: "Invalid number of travellers or package price."
            });
        }

        // Create booking
        const booking = {
            id: Date.now(),
            name: name.trim(),
            email: email.trim(),
            destination,
            travelDate,
            travelers: numberOfTravelers,
            packageName,
            packagePrice: price,
            total: price * numberOfTravelers,
            createdAt: new Date().toISOString()
        };

        // Save booking in bookings.json
        saveBooking(booking);

        res.status(201).json({
            message: "Your booking has been saved successfully!",
            booking
        });

    } catch (error) {
        console.error("Booking error:", error);

        res.status(500).json({
            message: "Something went wrong while saving your booking."
        });
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`TravelX server is running at http://localhost:${PORT}`);
});
