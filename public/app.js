
document.addEventListener("DOMContentLoaded", () => {
    const root = document.documentElement;

    const themeToggle = document.getElementById("themeToggle");
    const destinationSelect = document.getElementById("destination");
    const travelersInput = document.getElementById("travelers");
    const packageNameInput = document.getElementById("packageName");
    const selectedPackageBox = document.getElementById("selectedPackage");
    const bookingTotal = document.getElementById("bookingTotal");
    const bookingForm = document.getElementById("bookingForm");
    const bookingMessage = document.getElementById("bookingMessage");
    const destinationCards = [...document.querySelectorAll(".destination-card")];
    const packageButtons = [...document.querySelectorAll(".package-select")];
    const packageCards = [...document.querySelectorAll(".package-card")];
    const destinationContainer = document.querySelector(".destination-container");

    /*
      Destination prices are sample starting estimates per person.
      They are not live booking prices.
    */

    const destinationPrices = {
        "Agra": 5999,
        "Goa": 13499,
        "Manali": 14999,
        "Jaipur": 10499,
        "Udaipur": 11999,
        "Jaisalmer": 12499,
        "Kerala": 13999,
        "Kashmir": 18999,
        "Shimla": 11499,
        "Darjeeling": 12999,
        "Rishikesh": 8499,
        "Varanasi": 8999,
        "Mumbai": 9999,
        "Hyderabad": 5999,
        "Andaman": 19999,
        "Hampi": 9499,
        "Ooty": 10999,
        "Coorg": 11999,
        "Pondicherry": 9999,
        "Munnar": 13999,
        "Lakshadweep": 22999,
        "Leh-Ladakh": 21999,
        "Spiti Valley": 18999,
        "Amritsar": 8999,
        "Rann of Kutch": 12999,
        "Rameswaram": 10999,
        "Mahabalipuram": 7999,
        "Mussoorie": 10999,
        "Nainital": 9999,
        "Meghalaya": 16999
    };

    /*
      Extra amount per person for each package.
      The destination's own starting price is added to this.
    */

    const packageAddons = {
        "Weekend Escape": 0,
        "Adventure Trip": 5000,
        "Luxury Holiday": 15000
    };

    let selectedPackage = "";
    let selectedDestination = "";

    // -----------------------------
    // THEME
    // -----------------------------

    function setTheme(theme) {
        root.setAttribute("data-theme", theme);

        if (themeToggle) {
            themeToggle.textContent = theme === "dark" ? "☀️" : "🌙";
            themeToggle.setAttribute(
                "aria-label",
                theme === "dark" ? "Switch to light theme" : "Switch to dark theme"
            );
        }

        try {
            localStorage.setItem("travelx-theme", theme);
        } catch (error) {
            // Theme still works if browser storage is unavailable.
        }
    }

    let savedTheme = "light";

    try {
        savedTheme = localStorage.getItem("travelx-theme") || "light";
    } catch (error) {
        savedTheme = "light";
    }

    setTheme(savedTheme);

    themeToggle?.addEventListener("click", () => {
        const currentTheme = root.getAttribute("data-theme") || "light";
        setTheme(currentTheme === "light" ? "dark" : "light");
    });

    // -----------------------------
    // PRICE FORMAT
    // -----------------------------

    function formatPrice(amount) {
        return "₹" + Number(amount).toLocaleString("en-IN");
    }

    function getDestinationPrice(destination) {
        return destinationPrices[destination] || 9999;
    }

    function getPackagePrice(destination, packageName) {
        const destinationPrice = getDestinationPrice(destination);
        const packageAddon = packageAddons[packageName] || 0;

        return destinationPrice + packageAddon;
    }

    // -----------------------------
    // DESTINATION PRICE LABELS
    // -----------------------------

    destinationCards.forEach((card) => {
        const destination = card.dataset.destination;
        const info = card.querySelector(".destination-info");

        if (!info || !destination) return;

        const priceLabel = document.createElement("div");
        priceLabel.className = "destination-price";
        priceLabel.textContent =
            "From " + formatPrice(getDestinationPrice(destination)) + " / person";

        info.appendChild(priceLabel);

        // Improve keyboard accessibility.
        card.setAttribute("aria-label", `Explore ${destination}`);
    });

    // -----------------------------
    // SEARCH DESTINATIONS
    // -----------------------------

    const toolsBar = document.createElement("div");
    toolsBar.className = "destination-tools";

    const searchInput = document.createElement("input");
    searchInput.type = "search";
    searchInput.className = "destination-search";
    searchInput.placeholder = "Search destinations...";
    searchInput.setAttribute("aria-label", "Search destinations");

    const countLabel = document.createElement("span");
    countLabel.className = "destination-count";

    toolsBar.append(searchInput, countLabel);

    if (destinationContainer) {
        destinationContainer.parentNode.insertBefore(
            toolsBar,
            destinationContainer
        );
    }

    function filterDestinations() {
        const searchTerm = searchInput.value.trim().toLowerCase();
        let visibleCount = 0;

        destinationCards.forEach((card) => {
            const destination = card.dataset.destination || "";
            const text = card.textContent.toLowerCase();

            const matches =
                destination.toLowerCase().includes(searchTerm) ||
                text.includes(searchTerm);

            card.style.display = matches ? "" : "none";

            if (matches) visibleCount++;
        });

        countLabel.textContent =
            `${visibleCount} destination${visibleCount === 1 ? "" : "s"} found`;

        let noResults = destinationContainer.querySelector(".no-results");

        if (visibleCount === 0) {
            if (!noResults) {
                noResults = document.createElement("p");
                noResults.className = "no-results";
                noResults.textContent =
                    "No destinations found. Try another search.";
                destinationContainer.appendChild(noResults);
            }
        } else if (noResults) {
            noResults.remove();
        }
    }

    searchInput.addEventListener("input", filterDestinations);
    filterDestinations();

    // -----------------------------
    // PACKAGE PRICES
    // -----------------------------

    function updatePackageCardPrices() {
        packageCards.forEach((card) => {
            const button = card.querySelector(".package-select");
            const priceElement = card.querySelector(".price");

            if (!button || !priceElement) return;

            const packageName = button.dataset.package;
            const amount = getPackagePrice(
                selectedDestination || "Agra",
                packageName
            );

            priceElement.innerHTML =
                `${formatPrice(amount)} <small>/ person</small>`;
        });
    }

    // -----------------------------
    // BOOKING PRICE
    // -----------------------------

    function updateBookingTotal() {
        const destination = destinationSelect.value;
        const travelers = Math.max(
            1,
            Number.parseInt(travelersInput.value, 10) || 1
        );

        if (!destination || !selectedPackage) {
            bookingTotal.textContent = "₹0";
            selectedPackageBox.textContent =
                "Please select a destination and travel package first.";
            return;
        }

        const pricePerPerson = getPackagePrice(
            destination,
            selectedPackage
        );

        const total = pricePerPerson * travelers;

        selectedPackageBox.textContent =
            `${selectedPackage} to ${destination} — ` +
            `${formatPrice(pricePerPerson)} per person`;

        bookingTotal.textContent = formatPrice(total);
    }

    // -----------------------------
    // SELECT DESTINATION
    // -----------------------------

    function chooseDestination(destination) {
        if (!destinationPrices[destination]) return;

        selectedDestination = destination;
        destinationSelect.value = destination;

        updatePackageCardPrices();
        updateBookingTotal();

        bookingMessage.textContent = "";
        bookingMessage.className = "";
    }

    destinationCards.forEach((card) => {
        const destination = card.dataset.destination;

        card.addEventListener("click", () => {
            chooseDestination(destination);

            document.getElementById("booking").scrollIntoView({
                behavior: "smooth"
            });
        });

        card.addEventListener("keydown", (event) => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                chooseDestination(destination);

                document.getElementById("booking").scrollIntoView({
                    behavior: "smooth"
                });
            }
        });
    });

    destinationSelect.addEventListener("change", () => {
        chooseDestination(destinationSelect.value);
    });

    // -----------------------------
    // SELECT PACKAGE
    // -----------------------------

    function choosePackage(packageName) {
        selectedPackage = packageName;
        packageNameInput.value = packageName;

        packageButtons.forEach((button) => {
            const isSelected = button.dataset.package === packageName;

            button.classList.toggle("selected", isSelected);
            button.textContent = isSelected
                ? "Package Selected ✓"
                : "Choose Package";
        });

        updatePackageCardPrices();
        updateBookingTotal();

        bookingMessage.textContent = "";
        bookingMessage.className = "";
    }

    packageButtons.forEach((button) => {
        button.addEventListener("click", () => {
            choosePackage(button.dataset.package);

            document.getElementById("booking").scrollIntoView({
                behavior: "smooth"
            });
        });
    });

    travelersInput.addEventListener("input", updateBookingTotal);

    // -----------------------------
    // DATE VALIDATION
    // -----------------------------

    const travelDateInput = document.getElementById("travelDate");

    if (travelDateInput) {
        const today = new Date();
        const localDate = new Date(
            today.getTime() - today.getTimezoneOffset() * 60000
        ).toISOString().split("T")[0];

        travelDateInput.min = localDate;
    }

    // -----------------------------
    // BOOKING FORM
    // -----------------------------

    bookingForm.addEventListener("submit", (event) => {
        event.preventDefault();

        const name = document.getElementById("name").value.trim();
        const email = document.getElementById("email").value.trim();
        const destination = destinationSelect.value;
        const travelDate = travelDateInput.value;
        const travelers = Number.parseInt(travelersInput.value, 10);

        if (!name || !email || !destination || !travelDate) {
            bookingMessage.textContent =
                "Please complete all required fields.";
            bookingMessage.className = "error";
            return;
        }

        if (!selectedPackage) {
            bookingMessage.textContent =
                "Please choose a travel package.";
            bookingMessage.className = "error";
            return;
        }

        if (!Number.isInteger(travelers) || travelers < 1 || travelers > 20) {
            bookingMessage.textContent =
                "Please enter between 1 and 20 travellers.";
            bookingMessage.className = "error";
            return;
        }

        const pricePerPerson = getPackagePrice(
            destination,
            selectedPackage
        );

        const booking = {
            name,
            email,
            destination,
            travelDate,
            travelers,
            package: selectedPackage,
            pricePerPerson,
            estimatedTotal: pricePerPerson * travelers,
            createdAt: new Date().toISOString()
        };

        /*
          This is a front-end demo.
          It stores the request in this browser only.
          It does not send an email or make a real reservation.
        */

        try {
            const existingBookings = JSON.parse(
                localStorage.getItem("travelx-bookings") || "[]"
            );

            existingBookings.push(booking);

            localStorage.setItem(
                "travelx-bookings",
                JSON.stringify(existingBookings)
            );

            bookingMessage.textContent =
                `Booking request saved! ${destination} for ` +
                `${travelers} traveller(s). Estimated total: ` +
                `${formatPrice(booking.estimatedTotal)}.`;

            bookingMessage.className = "success";
        } catch (error) {
            bookingMessage.textContent =
                "Your details are valid, but this browser could not save the request.";
            bookingMessage.className = "error";
        }
    });

    // Initial setup
    updatePackageCardPrices();
    updateBookingTotal();
});
