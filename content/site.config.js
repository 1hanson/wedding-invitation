/* ==============================
   SITE CONTENT CONFIGURATION
   ------------------------------
   Single source of truth for content and asset paths.

   Values below come from the site owner unless marked "existing text",
   which means the original repository copy was preserved unchanged.
   No details or descriptions have been invented.

   Static copy is still rendered in index.html; this config drives the
   interactive behaviour (countdown state, gallery metadata, media paths)
   and is the reference for the remaining content during the migration.
   ============================== */

window.WEDDING_SITE_CONFIG = {
    meta: {
        title: "Sarah & Kenneth | Wedding Invitation",
        description: "You are warmly invited to celebrate the wedding of Sarah and Kenneth."
    },

    /* ============================================================
       SUPABASE CONFIGURATION — REPLACE THE TWO PLACEHOLDERS BELOW
       ------------------------------------------------------------
       url:     Project URL, e.g. https://abcdefgh.supabase.co
       anonKey: public anon / publishable key (safe for browser code)

       NEVER use a service-role key here. Row Level Security in
       supabase/schema.sql is what protects guest responses.
       While these placeholders remain, the form validates normally
       but shows a configuration error instead of a false success.
       ============================================================ */
    supabase: {
        url: "https://ieczrfjyzlhfqaaliret.supabase.co",
        anonKey: "sb_publishable_RF_6v2oMaaOVZxM0L-6Mng_BgnhbR1k",
        table: "rsvp_responses"
    },

    couple: {
        // Display order supplied by the owner: Sarah & Kenneth.
        display: ["Sarah", "Kenneth"],
        initials: { first: "S", second: "K" }
    },

    date: {
        // Owner supplied 03/06/24, confirmed as 3 June 2024 (DD/MM/YY).
        // No time was supplied for the date itself; existing event times below are preserved.
        iso: "2024-06-03",
        display: {
            weekday: "Monday",
            day: "03",
            monthYear: "June 2024",
            full: "Monday, 3 June 2024"
        },
        // The event is in the past, so the countdown renders a past-event state.
        isPast: true
    },

    rsvpDeadline: "28 May 2024",

    hero: {
        eyebrow: "Together with their families",
        subtitle: "Invite you to celebrate their wedding",
        location: "Lancaster"
    },

    events: {
        ceremony: {
            title: "Wedding Ceremony",
            date: "Monday, 3 June 2024",
            time: "2:00 PM", // existing time, unchanged
            venueLines: ["Lancaster"]
        },
        reception: {
            title: "Wedding Reception",
            badge: "Main Event",
            date: "Monday, 3 June 2024",
            time: "5:00 PM", // existing time, unchanged
            venueLines: ["Lancaster"]
        },
        dressCode: {
            title: "Dress Code",
            summary: "Formal Attire",
            ladies: "Elegant dresses",
            gentlemen: "Suits or traditional formal wear"
        }
    },

    story: {
        heading: "It All Started With a Hello", // existing text
        paragraphs: [
            "Sometimes the most beautiful stories begin with the simplest moments. We met, became friends, and slowly discovered that we had found something truly special in one another.",
            "Through countless conversations, adventures, laughter, and unforgettable memories, our love continued to grow.",
            "Now, we are excited to begin our next chapter together and would love for you to be part of it."
        ],
        signature: "Sarah & Kenneth"
    },

    schedule: [
        { time: "1:30 PM", title: "Guest Arrival", description: "Please arrive early and take your seats before the ceremony begins." },
        { time: "2:00 PM", title: "Wedding Ceremony", description: "Join us as we exchange our vows and officially begin our journey as a married couple." },
        { time: "3:30 PM", title: "Photos & Refreshments", description: "Enjoy drinks, light refreshments, and photographs with the newlyweds." },
        { time: "5:00 PM", title: "Reception", description: "Dinner, dancing, speeches, laughter, and a celebration of love." }
    ],

    seating: {
        heading: "Your Seat Awaits", // existing text
        paragraphs: [
            "Seating arrangements will be available at the reception entrance. Please check the seating chart when you arrive.",
            "If you have any accessibility requirements or special seating requests, please let us know through the RSVP form."
        ],
        cardTitle: "Seating Information",
        cardText: "Table assignments will be announced on the day of the celebration.",
        cardSubtext: "We look forward to celebrating with you!"
    },

    contact: {
        phoneDisplay: "+233 50 445 7689",
        phoneHref: "tel:+233504457689"
        // No email or coordinator was supplied; the placeholder cards were removed
        // rather than inventing replacements.
    },

    footer: {
        quote: "With love, Sarah & Kenneth",
        copyright: "© 2024 Sarah & Kenneth. Made with love."
    },

    assets: {
        // Original repository assets — preserved, nothing deleted or overwritten.
        existing: {
            hero: "assets/images/hero.jpg",
            couple: "assets/images/couple-1.jpg",
            gallery: [
                "assets/images/gallery-1.jpg",
                "assets/images/gallery-2.jpg",
                "assets/images/gallery-3.jpg",
                "assets/images/gallery-4.jpg",
                "assets/images/gallery-5.jpg",
                "assets/images/gallery-6.jpg"
            ]
        },
        // Responsive JPEG derivatives (480w/720w) generated from the owner's
        // originals. The originals are preserved and used by the lightbox.
        derivedPattern: "assets/images/derived/photo-NN-{480,720}.jpg",

        // Owner-supplied photos, byte-identical copies of the Downloads originals.
        userPhotos: [
            "assets/images/user-photos/photo-01.jpg",
            "assets/images/user-photos/photo-02.jpg",
            "assets/images/user-photos/photo-03.jpg",
            "assets/images/user-photos/photo-04.jpg",
            "assets/images/user-photos/photo-05.jpg",
            "assets/images/user-photos/photo-06.jpg",
            "assets/images/user-photos/photo-07.jpg",
            "assets/images/user-photos/photo-08.jpg",
            "assets/images/user-photos/photo-09.jpg",
            "assets/images/user-photos/photo-10.jpg"
        ]
    },

    roles: {
        hero: "assets/images/user-photos/photo-01.jpg",
        story: "assets/images/user-photos/photo-03.jpg",
        gallery: [
            "assets/images/user-photos/photo-04.jpg",
            "assets/images/user-photos/photo-02.jpg",
            "assets/images/user-photos/photo-05.jpg",
            "assets/images/user-photos/photo-06.jpg",
            "assets/images/user-photos/photo-07.jpg",
            "assets/images/user-photos/photo-08.jpg"
        ]
    },

    galleryLabels: {
        style: "neutral",
        // Neutral labels only — no subject or event detail is claimed.
        captions: [
            "Wedding photo 04",
            "Wedding photo 02",
            "Wedding photo 05",
            "Wedding photo 06",
            "Wedding photo 07",
            "Wedding photo 08"
        ]
    }
};
