/* ============================================================
   Published reviews — these appear as comments on the page.
   This is a static site, so reviews are NOT collected automatically:
   when someone's review arrives by email, you approve it and paste
   it here, then push. It shows up for every visitor.

   Add one object per review, most recent first:

     { name: "Amine", rating: 5, date: "2026-12-02",
       text: "Great pizza, fast delivery." }

   - rating: 1 to 5 (controls the stars)
   - date:   "YYYY-MM-DD" (shown as a localised date, optional)
   - text:   the review body (required)

   To hide all reviews, set the list back to:  window.MENU_REVIEWS = [];
   ============================================================ */
window.MENU_REVIEWS = [];
