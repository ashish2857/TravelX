
// ========================================
// TRAVELX WEBSITE JAVASCRIPT
// ========================================

// 1. DARK AND LIGHT MODE
const themeToggle = document.getElementById("themeToggle");
const htmlElement = document.documentElement;

let savedTheme = localStorage.getItem("travelXTheme") || "light";

function applyTheme(theme) {
    htmlElement.setAttribute("data-theme", theme);

    if (theme === "dark") {
        themeToggle.textContent = "☀️";
        themeToggle.setAttribute("aria-label", "Switch to light mode");
    } else {
        themeToggle.textContent = "🌙";
        themeToggle.setAttribute("aria-label", "Switch to dark mode");
    }

    localStorage.setItem("travelXTheme", theme);
}

applyTheme(savedTheme);

themeToggle.addEventListener("click", function() {
    const currentTheme = htmlElement.getAttribute("data-theme");
    const newTheme = currentTheme === "light" ? "dark" : "light";
    applyTheme(newTheme);
});


// 2. DESTINATION IMAGE BACKUPS
document.querySelectorAll(".destination-card img").forEach(img => {
    img.addEventListener("error", function() {
        if (this.dataset.fallback && !this.dataset.fallbackUsed) {
            this.dataset.fallbackUsed = "true";
            this.src = this.dataset.fallback;
        } else {
            this.alt = "Destination photo unavailable";
        }
    });
});


// 3. CLICKABLE DESTINATION CARDS
const destinationCards = document.querySelectorAll(".destination-card");
const destinationDropdown = document.getElementById("destination");

destinationCards.forEach(card => {
    function selectDestination() {
        const destination = card.dataset.destination;
        destinationDropdown.value = destination;

        document.getElementById("booking").scrollIntoView({
            behavior: "smooth"
        });
    }

    card.addEventListener("click", selectDestination);

    card.addEventListener("keydown", function(event) {
        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            selectDestination();
        }
    });
});


// 4. PACKAGE SELECTION
let selectedPackage = null;

const packageButtons = document.querySelectorAll(".package-select");
const bookingForm = document.getElementById("bookingForm");
const bookingMessage = document.getElementById("bookingMessage");
const travelersInput = document.getElementById("travelers");
const selectedPackageBox = document.getElementById("selectedPackage");
const bookingTotal = document.getElementById("bookingTotal");
const packageNameInput = document.getElementById("packageName");

packageButtons.forEach(button => {
    button.addEventListener("click", function() {
        selectedPackage = {
            name: this.dataset.package,
            price: Number(this.dataset.price)
        };

        packageNameInput.value = selectedPackage.name;

        document.querySelectorAll(".package-card").forEach(card => {
            card.classList.remove("selected");
        });

        this.closest(".package-card").classList.add("selected");

        selectedPackageBox.textContent =
            "Selected Package: " + selectedPackage.name;

        bookingMessage.innerHTML = "";

        updateTotal();

        document.getElementById("booking").scrollIntoView({
            behavior: "smooth"
        });
    });
});


// 5. PRICE CALCULATION
function updateTotal() {
    if (!selectedPackage) {
        bookingTotal.textContent = "₹0";
        return;
    }

    const travelers = Number(travelersInput.value) || 1;
    const total = selectedPackage.price * travelers;

    bookingTotal.textContent = "₹" + total.toLocaleString("en-IN");
}

travelersInput.addEventListener("input", updateTotal);


// 6. MINIMUM TRAVEL DATE
const today = new Date();

const localToday = new Date(
    today.getTime() - today.getTimezoneOffset() * 60000
).toISOString().split("T")[0];

document.getElementById("travelDate").min = localToday;


// 7. SAFE TEXT DISPLAY
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}


// 8. BOOKING SUBMISSION
bookingForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    if (!selectedPackage) {
        bookingMessage.innerHTML =
            '<div class="error-message">Please select a travel package first.</div>';
        return;
    }

    const travelers = Number(travelersInput.value);

    if (!Number.isInteger(travelers) || travelers < 1 || travelers > 20) {
        bookingMessage.innerHTML =
            '<div class="error-message">Please enter between 1 and 20 travellers.</div>';
        return;
    }

    const booking = {
        name: document.getElementById("name").value.trim(),
        email: document.getElementById("email").value.trim(),
        destination: destinationDropdown.value,
        travelDate: document.getElementById("travelDate").value,
        travelers: travelers,
        packageName: selectedPackage.name,
        packagePrice: selectedPackage.price,
        total: selectedPackage.price * travelers
    };

    bookingMessage.textContent = "Submitting your booking...";

    try {
        const response = await fetch("/api/bookings", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(booking)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Booking failed.");
        }

        const savedBooking = result.booking;

        bookingMessage.innerHTML = `
            <div class="success-message">
                <h2>🎉 Booking Request Saved!</h2>
                <p>Thank you, <strong>${escapeHTML(booking.name)}</strong>!</p>
                <p>Your booking request has been saved successfully.</p>
                <p><strong>Package:</strong> ${escapeHTML(booking.packageName)}</p>
                <p><strong>Destination:</strong> ${escapeHTML(booking.destination)}</p>
                <p><strong>Travel Date:</strong> ${escapeHTML(booking.travelDate)}</p>
                <p><strong>Travellers:</strong> ${booking.travelers}</p>
                <p><strong>Total:</strong> ₹${booking.total.toLocaleString("en-IN")}</p>
                <p><strong>Booking ID:</strong> ${escapeHTML(savedBooking.id)}</p>
            </div>
        `;

        bookingForm.reset();

        selectedPackage = null;

        document.querySelectorAll(".package-card").forEach(card => {
            card.classList.remove("selected");
        });

        selectedPackageBox.textContent =
            "Please select a travel package first.";

        updateTotal();

    } catch (error) {
        bookingMessage.innerHTML = `
            <div class="error-message">${escapeHTML(error.message)}</div>
        `;
    }
});
