/* ==============================
   SITE BEHAVIOUR
   Config: content/site.config.js
   ============================== */

(function () {
    "use strict";

    const config = window.WEDDING_SITE_CONFIG || {};
    const prefersReducedMotion = Boolean(
        window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );

    /* --------------------------------------------------
       REVEAL ON SCROLL
       Elements are only hidden once this script confirms
       IntersectionObserver support and no reduced-motion preference.
       -------------------------------------------------- */

    if (!prefersReducedMotion && "IntersectionObserver" in window) {
        const revealSelector = [
            ".hero-badge", ".hero-title", ".hero-subtitle", ".hero-date-card",
            ".hero-location", ".hero-actions",
            ".section-heading", ".detail-card", ".story-image-wrapper",
            ".story-content", ".timeline-item", ".seating-text", ".seating-card",
            ".gallery-item", ".rsvp-form", ".contact-card", ".footer .container"
        ].join(", ");

        const revealTargets = Array.from(document.querySelectorAll(revealSelector));

        revealTargets.forEach(el => {
            el.setAttribute("data-reveal", "");
            const siblings = el.parentElement ? Array.from(el.parentElement.children) : [];
            const index = siblings.indexOf(el);
            const delay = Math.max(0, Math.min(index, 5)) * 70;
            el.style.setProperty("--reveal-delay", `${delay}ms`);
        });

        document.documentElement.classList.add("reveal-ready");

        const revealObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add("is-visible");
                observer.unobserve(entry.target);
            });
        }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });

        revealTargets.forEach(el => revealObserver.observe(el));
    }

    const heroMediaImage = document.querySelector(".hero-media img");

    function updateHeroParallax() {
        if (!heroMediaImage) return;
        if (prefersReducedMotion || window.innerWidth <= 900) {
            heroMediaImage.style.transform = "";
            return;
        }
        const distance = Math.min(window.scrollY, window.innerHeight);
        heroMediaImage.style.transform = `translate3d(0, ${distance * 0.06}px, 0) scale(1.12)`;
    }

    updateHeroParallax();

    /* --------------------------------------------------
       MOBILE NAVIGATION & OVERLAY
       -------------------------------------------------- */

    const menuToggle = document.getElementById("menuToggle");
    const navMenu = document.getElementById("navMenu");
    const navOverlay = document.getElementById("navOverlay");

    function syncNavAccessibility() {
        if (!navMenu) return;
        const isMobileMenu = window.innerWidth <= 900;
        const hidden = isMobileMenu && !navMenu.classList.contains("active");
        if ("inert" in navMenu) navMenu.inert = hidden;
        navMenu.setAttribute("aria-hidden", String(hidden));
    }

    function setMenu(open) {
        if (!navMenu) return;

        const isOpen = Boolean(open);
        navMenu.classList.toggle("active", isOpen);
        navOverlay && navOverlay.classList.toggle("active", isOpen);
        navOverlay && navOverlay.setAttribute("aria-hidden", String(!isOpen));
        menuToggle && menuToggle.classList.toggle("active", isOpen);
        menuToggle && menuToggle.setAttribute("aria-expanded", String(isOpen));
        menuToggle && menuToggle.setAttribute(
            "aria-label",
            isOpen ? "Close navigation menu" : "Open navigation menu"
        );
        document.body.classList.toggle("menu-open", isOpen);
        syncNavAccessibility();
    }

    function toggleMenu(forceOpen) {
        const shouldOpen = typeof forceOpen === "boolean"
            ? forceOpen
            : !(navMenu && navMenu.classList.contains("active"));
        setMenu(shouldOpen);
    }

    if (menuToggle) {
        menuToggle.addEventListener("click", () => toggleMenu());
    }

    if (navOverlay) {
        navOverlay.addEventListener("click", () => {
            setMenu(false);
            menuToggle && menuToggle.focus();
        });
    }

    document.querySelectorAll(".nav-menu a").forEach(link => {
        link.addEventListener("click", () => setMenu(false));
    });

    document.addEventListener("keydown", event => {
        if (event.key === "Escape" && navMenu && navMenu.classList.contains("active")) {
            setMenu(false);
            menuToggle && menuToggle.focus();
        }
    });

    window.addEventListener("resize", () => {
        if (window.innerWidth > 900 && navMenu && navMenu.classList.contains("active")) {
            setMenu(false);
        }
        syncNavAccessibility();
        updateHeroParallax();
    });

    syncNavAccessibility();

    /* --------------------------------------------------
       HEADER SCROLL STATE & ACTIVE SECTION
       -------------------------------------------------- */

    const header = document.getElementById("header");
    const sections = Array.from(document.querySelectorAll("section[id]"));
    const navLinks = Array.from(document.querySelectorAll(".nav-menu a[href^='#']"));

    function updateHeader() {
        if (!header) return;
        header.classList.toggle("scrolled", window.scrollY > 50);
    }

    function highlightNavOnScroll() {
        const position = window.scrollY + 100;
        let currentId = "";

        sections.forEach(section => {
            if (position >= section.offsetTop && position < section.offsetTop + section.offsetHeight) {
                currentId = section.id;
            }
        });

        navLinks.forEach(link => {
            const isActive = currentId !== "" && link.getAttribute("href") === `#${currentId}`;
            link.classList.toggle("active", isActive);
            if (isActive) {
                link.setAttribute("aria-current", "page");
            } else {
                link.removeAttribute("aria-current");
            }
        });
    }

    let scrollScheduled = false;
    window.addEventListener("scroll", () => {
        if (scrollScheduled) return;
        scrollScheduled = true;
        window.requestAnimationFrame(() => {
            updateHeader();
            highlightNavOnScroll();
            updateHeroParallax();
            scrollScheduled = false;
        });
    }, { passive: true });

    updateHeader();
    highlightNavOnScroll();

    /* --------------------------------------------------
       COUNTDOWN / PAST-EVENT STATE
       -------------------------------------------------- */

    const countdownEl = document.getElementById("countdown");
    const countdownPastEl = document.getElementById("countdownPast");
    const countdownLabel = document.getElementById("countdownLabel");

    const dateConfig = config.date || {};
    let targetTime = NaN;
    if (dateConfig.iso) {
        // Date-only target; no time or timezone was supplied by the owner.
        targetTime = new Date(`${dateConfig.iso}T00:00:00`).getTime();
    }

    const isPast = dateConfig.isPast === true || (Number.isFinite(targetTime) && targetTime <= Date.now());

    if (isPast) {
        if (countdownEl) countdownEl.hidden = true;
        if (countdownPastEl) {
            countdownPastEl.hidden = false;
            countdownPastEl.textContent = `Celebrated on ${dateConfig.display ? dateConfig.display.full : "our wedding day"}`;
        }
        if (countdownLabel) countdownLabel.textContent = "The celebration";
    } else {
        if (countdownPastEl) countdownPastEl.hidden = true;

        const fields = {
            days: document.getElementById("days"),
            hours: document.getElementById("hours"),
            minutes: document.getElementById("minutes"),
            seconds: document.getElementById("seconds")
        };

        function updateCountdown() {
            if (!Object.values(fields).every(Boolean)) return;

            const difference = Number.isFinite(targetTime) ? targetTime - Date.now() : 0;
            if (difference <= 0) {
                Object.values(fields).forEach(el => { el.textContent = "00"; });
                return;
            }

            const seconds = Math.floor(difference / 1000);
            fields.days.textContent = String(Math.floor(seconds / 86400)).padStart(2, "0");
            fields.hours.textContent = String(Math.floor((seconds % 86400) / 3600)).padStart(2, "0");
            fields.minutes.textContent = String(Math.floor((seconds % 3600) / 60)).padStart(2, "0");
            fields.seconds.textContent = String(seconds % 60).padStart(2, "0");
        }

        updateCountdown();
        window.setInterval(updateCountdown, 1000);
    }

    /* --------------------------------------------------
       RSVP FORM
       -------------------------------------------------- */

    const rsvpForm = document.getElementById("rsvpForm");
    const successMessage = document.getElementById("successMessage");
    const rsvpSubmit = document.getElementById("rsvpSubmit");
    const rsvpSubmitText = document.getElementById("rsvpSubmitText");
    const formStatus = document.getElementById("formStatus");
    const statusSpinner = document.getElementById("statusSpinner");
    const statusText = document.getElementById("statusText");

    function validateEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 254;
    }

    if (rsvpForm) {
        const nameInput = document.getElementById("name");
        const emailInput = document.getElementById("email");
        const attendanceInput = document.getElementById("attendance");
        const guestsInput = document.getElementById("guests");
        const dietaryInput = document.getElementById("dietary");
        const messageInput = document.getElementById("message");

        const fields = [
            { input: nameInput, error: document.getElementById("nameError") },
            { input: emailInput, error: document.getElementById("emailError") },
            { input: attendanceInput, error: document.getElementById("attendanceError") }
        ];

        let isSubmitting = false;
        let successTimer = null;

        function clearError(field) {
            if (!field.input) return;
            field.input.classList.remove("input-error");
            field.input.removeAttribute("aria-invalid");
            if (field.error) field.error.textContent = "";
        }

        function showError(field, message) {
            if (field.input) {
                field.input.classList.add("input-error");
                field.input.setAttribute("aria-invalid", "true");
            }
            if (field.error) field.error.textContent = message;
        }

        function hideStatus() {
            if (!formStatus) return;
            formStatus.hidden = true;
            formStatus.classList.remove("is-loading", "is-error");
            if (statusSpinner) statusSpinner.setAttribute("aria-hidden", "true");
            if (statusText) statusText.textContent = "";
        }

        function showStatus(kind, message) {
            if (!formStatus || !statusText) return;
            if (successMessage) successMessage.classList.remove("show");
            formStatus.hidden = false;
            formStatus.classList.toggle("is-loading", kind === "loading");
            formStatus.classList.toggle("is-error", kind === "error");
            statusText.textContent = message;
        }

        function setSubmitting(submitting) {
            isSubmitting = submitting;
            if (rsvpSubmit) {
                rsvpSubmit.disabled = submitting;
                rsvpSubmit.setAttribute("aria-disabled", String(submitting));
            }
            if (rsvpSubmitText) {
                rsvpSubmitText.textContent = submitting ? "Sending RSVP…" : "Send RSVP";
            }
            rsvpForm.setAttribute("aria-busy", String(submitting));
        }

        fields.forEach(field => {
            if (!field.input) return;
            const eventName = field.input.tagName === "SELECT" ? "change" : "input";
            field.input.addEventListener(eventName, () => clearError(field));
        });

        // Supabase REST insert — no third-party client dependency and only the
        // public anon/publishable key is used. RLS is enforced by the database.
        async function submitRsvp(payload) {
            const supabase = config.supabase || {};
            const rawUrl = typeof supabase.url === "string" ? supabase.url.trim() : "";
            const rawKey = typeof supabase.anonKey === "string" ? supabase.anonKey.trim() : "";
            const table = typeof supabase.table === "string" ? supabase.table.trim() : "rsvp_responses";

            const isPlaceholder = !rawUrl || !rawKey ||
                /^YOUR_/i.test(rawUrl) || /^YOUR_/i.test(rawKey);

            if (isPlaceholder) {
                const contact = config.contact && config.contact.phoneDisplay;
                throw new Error(
                    "RSVP is not configured yet." +
                    (contact ? ` Please contact us at ${contact} in the meantime.` : "")
                );
            }

            if (!/^https:\/\/[^\s/]+$/.test(rawUrl)) {
                throw new Error("RSVP service URL is invalid. Please contact us by phone.");
            }

            if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(table)) {
                throw new Error("RSVP service table is invalid. Please contact us by phone.");
            }

            const endpoint = `${rawUrl.replace(/\/+$/, "")}/rest/v1/${encodeURIComponent(table)}`;

            let response;
            try {
                response = await fetch(endpoint, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "apikey": rawKey,
                        "Authorization": `Bearer ${rawKey}`,
                        "Prefer": "return=minimal"
                    },
                    body: JSON.stringify(payload)
                });
            } catch (networkError) {
                throw new Error("We couldn't reach the RSVP service. Please check your connection and try again.");
            }

            if (!response.ok) {
                let details = null;
                try {
                    details = await response.json();
                } catch (parseError) {
                    // Non-JSON error response; use the generic message below.
                }

                if (details && details.code === "23505") {
                    throw new Error("An RSVP has already been submitted with this email address. Please contact us if you need to change it.");
                }

                throw new Error("Your RSVP could not be sent right now. Please try again or contact us by phone.");
            }
        }

        rsvpForm.addEventListener("submit", async event => {
            event.preventDefault();

            // Guard against double-clicks and repeated submits while in flight.
            if (isSubmitting) return;

            fields.forEach(clearError);
            hideStatus();
            if (successTimer) {
                window.clearTimeout(successTimer);
                successTimer = null;
            }
            if (successMessage) successMessage.classList.remove("show");

            let firstInvalid = null;

            if (!nameInput || !nameInput.value.trim()) {
                if (nameInput) showError(fields[0], "Please enter your full name.");
                firstInvalid = firstInvalid || nameInput;
            } else if (nameInput.value.trim().length > 120) {
                showError(fields[0], "Please keep your name under 120 characters.");
                firstInvalid = firstInvalid || nameInput;
            }

            const email = emailInput ? emailInput.value.trim().toLowerCase() : "";
            if (!validateEmail(email)) {
                if (emailInput) showError(fields[1], "Please enter a valid email address.");
                firstInvalid = firstInvalid || emailInput;
            }

            if (!attendanceInput || !attendanceInput.value) {
                if (attendanceInput) showError(fields[2], "Please select your attendance.");
                firstInvalid = firstInvalid || attendanceInput;
            }

            const guestsRaw = guestsInput ? guestsInput.value : "1";
            const attendees = Number.parseInt(guestsRaw, 10);
            if (!Number.isInteger(attendees) || attendees < 1 || attendees > 4) {
                showStatus("error", "Please choose between 1 and 4 guests.");
                firstInvalid = firstInvalid || guestsInput;
            }

            const dietary = dietaryInput ? dietaryInput.value.trim() : "";
            if (dietary.length > 500) {
                showStatus("error", "Please keep dietary requirements under 500 characters.");
                firstInvalid = firstInvalid || dietaryInput;
            }

            const message = messageInput ? messageInput.value.trim() : "";
            if (message.length > 2000) {
                showStatus("error", "Please keep your message under 2000 characters.");
                firstInvalid = firstInvalid || messageInput;
            }

            if (firstInvalid) {
                firstInvalid.focus();
                return;
            }

            const payload = {
                guest_name: nameInput.value.trim(),
                email: email,
                attendance: attendanceInput.value,
                attendees: attendees,
                dietary_requirements: dietary || null,
                message: message || null
                // submitted_at is generated by the database, not the browser.
            };

            setSubmitting(true);
            showStatus("loading", "Sending your RSVP…");

            try {
                await submitRsvp(payload);

                // Success is shown only after Supabase confirms the insert.
                hideStatus();
                if (successMessage) {
                    successMessage.classList.add("show");
                    successTimer = window.setTimeout(() => {
                        successMessage.classList.remove("show");
                        successTimer = null;
                    }, 7000);
                }
                rsvpForm.reset();
            } catch (error) {
                showStatus("error", error && error.message
                    ? error.message
                    : "Your RSVP could not be sent right now. Please try again or contact us by phone.");
            } finally {
                setSubmitting(false);
            }
        });
    }

    /* --------------------------------------------------
       GALLERY LIGHTBOX
       -------------------------------------------------- */

    const galleryItems = Array.from(document.querySelectorAll(".gallery-item"));
    const lightbox = document.getElementById("lightbox");
    const lightboxImage = document.getElementById("lightboxImage");
    const lightboxCaption = document.getElementById("lightboxCaption");
    const lightboxClose = document.getElementById("lightboxClose");
    const lightboxPrev = document.getElementById("lightboxPrev");
    const lightboxNext = document.getElementById("lightboxNext");
    const backgroundRegions = Array.from(document.querySelectorAll("header, main, footer"));

    let currentGalleryIndex = 0;
    let lastFocusedElement = null;

    const lightboxControls = [lightboxClose, lightboxPrev, lightboxNext].filter(Boolean);

    function showGalleryImage(index) {
        if (!galleryItems.length || !lightboxImage) return;

        if (index < 0) {
            currentGalleryIndex = galleryItems.length - 1;
        } else if (index >= galleryItems.length) {
            currentGalleryIndex = 0;
        } else {
            currentGalleryIndex = index;
        }

        const currentItem = galleryItems[currentGalleryIndex];
        const thumbnail = currentItem.querySelector("img");

        lightboxImage.src = currentItem.getAttribute("data-image") || "";
        lightboxImage.alt = thumbnail ? thumbnail.alt : "Wedding photo";
        if (lightboxCaption) {
            lightboxCaption.textContent = currentItem.getAttribute("data-caption") || "";
        }
    }

    function setBackgroundInert(inert) {
        backgroundRegions.forEach(region => {
            if ("inert" in region) region.inert = inert;
        });
    }

    function openLightbox(index, trigger) {
        if (!lightbox || !galleryItems.length) return;
        lastFocusedElement = trigger || document.activeElement;
        showGalleryImage(index);
        lightbox.classList.add("show");
        lightbox.setAttribute("aria-hidden", "false");
        setBackgroundInert(true);
        if (lightboxClose) lightboxClose.focus();
    }

    function closeLightbox() {
        if (!lightbox || !lightbox.classList.contains("show")) return;
        lightbox.classList.remove("show");
        lightbox.setAttribute("aria-hidden", "true");
        if (lightboxImage) {
            lightboxImage.src = "";
            lightboxImage.alt = "";
        }
        if (lightboxCaption) lightboxCaption.textContent = "";
        setBackgroundInert(false);
        if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
            lastFocusedElement.focus();
        }
    }

    galleryItems.forEach((item, index) => {
        item.addEventListener("click", () => openLightbox(index, item));
    });

    if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);

    if (lightboxPrev) {
        lightboxPrev.addEventListener("click", event => {
            event.stopPropagation();
            showGalleryImage(currentGalleryIndex - 1);
        });
    }

    if (lightboxNext) {
        lightboxNext.addEventListener("click", event => {
            event.stopPropagation();
            showGalleryImage(currentGalleryIndex + 1);
        });
    }

    if (lightbox) {
        lightbox.addEventListener("click", event => {
            if (event.target === lightbox || event.target.classList.contains("lightbox-content")) {
                closeLightbox();
            }
        });
    }

    document.addEventListener("keydown", event => {
        if (!lightbox || !lightbox.classList.contains("show")) return;

        if (event.key === "Escape") {
            closeLightbox();
        } else if (event.key === "ArrowLeft") {
            showGalleryImage(currentGalleryIndex - 1);
        } else if (event.key === "ArrowRight") {
            showGalleryImage(currentGalleryIndex + 1);
        } else if (event.key === "Tab" && lightboxControls.length) {
            const first = lightboxControls[0];
            const last = lightboxControls[lightboxControls.length - 1];
            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
            }
        }
    });
})();
