-- Hyderabad, its areas, and the 20 sample places that used to be in
-- data/mock-places.json. They're published, but nobody has checked them yet,
-- so last_checked_at is empty.
INSERT INTO "cities" ("id", "name", "center_lat", "center_lng", "zoom", "status")
VALUES ('hyderabad', 'Hyderabad', 17.4156, 78.4483, 12.2, 'live');
--> statement-breakpoint
INSERT INTO "areas" ("city_id", "id", "name") VALUES
  ('hyderabad', 'banjara-hills', 'Banjara Hills'),
  ('hyderabad', 'red-hills', 'Red Hills'),
  ('hyderabad', 'raidurgam', 'Raidurgam'),
  ('hyderabad', 'film-nagar', 'Film Nagar'),
  ('hyderabad', 'durgam-cheruvu', 'Durgam Cheruvu'),
  ('hyderabad', 'charminar', 'Charminar'),
  ('hyderabad', 'ghansi-bazaar', 'Ghansi Bazaar'),
  ('hyderabad', 'moazzam-jahi-market', 'Moazzam Jahi Market'),
  ('hyderabad', 'abids', 'Abids'),
  ('hyderabad', 'rtc-x-roads', 'RTC X Roads'),
  ('hyderabad', 'koti', 'Koti'),
  ('hyderabad', 'necklace-road', 'Necklace Road'),
  ('hyderabad', 'gachibowli', 'Gachibowli'),
  ('hyderabad', 'nampally', 'Nampally'),
  ('hyderabad', 'secunderabad', 'Secunderabad'),
  ('hyderabad', 'jubilee-hills', 'Jubilee Hills'),
  ('hyderabad', 'kothaguda', 'Kothaguda');
--> statement-breakpoint
INSERT INTO "places" ("id", "city_id", "area_id", "name", "type", "emoji", "lat", "lng", "price_level", "vibes", "description", "must_try", "best_time", "tip", "status") VALUES
  ('roastery-coffee-house', 'hyderabad', 'banjara-hills', 'Roastery Coffee House', 'Cafe', '☕', 17.42328, 78.43155, 2, ARRAY['work-friendly', 'aesthetic', 'date-spot']::text[], 'A leafy house turned coffee roastery, popular for long laptop sessions and slow brunches.', ARRAY['Cranberry coffee', 'Pour-over', 'Cheesecake']::text[], 'Weekday mornings', 'Garden tables go first at weekends.', 'published'),
  ('cafe-niloufer', 'hyderabad', 'red-hills', 'Cafe Niloufer', 'Irani cafe', '🫖', 17.4006, 78.46285, 1, ARRAY['budget-eats', 'heritage']::text[], 'A city favourite for strong Irani chai and fresh bakery biscuits.', ARRAY['Irani chai', 'Osmania biscuits', 'Bun maska']::text[], 'Early morning or evening', 'Pick up a box of biscuits to take home.', 'published'),
  ('concu', 'hyderabad', 'banjara-hills', 'Conçu', 'Patisserie', '🥐', 17.4224, 78.43403, 3, ARRAY['aesthetic', 'date-spot', 'desserts']::text[], 'A bright patisserie known for its neat pastries and celebration cakes.', ARRAY['Croissants', 'Macarons', 'Chocolate cake']::text[], 'Late afternoon', 'Check the pastry counter before ordering from the menu.', 'published'),
  ('shah-ghouse', 'hyderabad', 'raidurgam', 'Shah Ghouse', 'Restaurant', '🍛', 17.42668, 78.37645, 2, ARRAY['late-night', 'budget-eats']::text[], 'A busy biryani stop near the IT corridor, handy after a late shift.', ARRAY['Mutton biryani', 'Haleem in season', 'Roomali roti']::text[], 'Dinner', 'Portions are large, so share.', 'published'),
  ('true-black', 'hyderabad', 'film-nagar', 'True Black', 'Cafe', '🖤', 17.41428, 78.40802, 3, ARRAY['work-friendly', 'aesthetic']::text[], 'A minimal specialty coffee bar that takes its beans seriously.', ARRAY['Pour-over', 'Flat white', 'Cold brew']::text[], 'Weekday mornings', 'Ask what''s fresh on filter.', 'published'),
  ('lamakaan', 'hyderabad', 'banjara-hills', 'Lamakaan', 'Cultural space', '🎭', 17.42107, 78.44727, 1, ARRAY['work-friendly', 'budget-eats', 'heritage']::text[], 'An open cultural space with talks, plays and music, plus a simple canteen.', ARRAY['Chai', 'Samosa', 'Khichdi']::text[], 'Evenings with an event', 'Look up the event calendar before you go.', 'published'),
  ('the-hoppery', 'hyderabad', 'durgam-cheruvu', 'The Hoppery', 'Brewpub', '🌅', 17.43006, 78.39114, 3, ARRAY['date-spot', 'late-night', 'aesthetic']::text[], 'A lakeside brewpub with a wide view of the cable bridge.', ARRAY['Craft beer', 'Wood-fired pizza', 'Small plates']::text[], 'Just before sunset', 'Book ahead for a table facing the lake.', 'published'),
  ('nimrah-cafe', 'hyderabad', 'charminar', 'Nimrah Cafe', 'Irani cafe', '🕌', 17.36139, 78.47429, 1, ARRAY['budget-eats', 'heritage', 'street-food']::text[], 'Irani chai and warm biscuits right beside Charminar.', ARRAY['Irani chai', 'Osmania biscuits', 'Tie biscuits']::text[], 'Early morning', 'Come early to see Charminar without the crowds.', 'published'),
  ('hotel-shadab', 'hyderabad', 'ghansi-bazaar', 'Hotel Shadab', 'Restaurant', '🍲', 17.36875, 78.47554, 2, ARRAY['late-night', 'budget-eats', 'heritage']::text[], 'An Old City classic for biryani and slow-cooked breakfasts.', ARRAY['Mutton biryani', 'Nihari', 'Paya']::text[], 'Breakfast or dinner', 'Go early if you want nihari.', 'published'),
  ('karachi-bakery', 'hyderabad', 'moazzam-jahi-market', 'Karachi Bakery', 'Bakery', '🍪', 17.38346, 78.4749, 1, ARRAY['heritage', 'desserts']::text[], 'The well-known Hyderabad bakery for biscuits that travel well.', ARRAY['Fruit biscuits', 'Osmania biscuits', 'Plum cake']::text[], 'Daytime', 'Good for gifts. Pair it with ice cream at the market.', 'published'),
  ('famous-ice-cream', 'hyderabad', 'moazzam-jahi-market', 'Famous Ice Cream', 'Dessert shop', '🍨', 17.38436, 78.47477, 1, ARRAY['desserts', 'budget-eats', 'heritage', 'late-night']::text[], 'Simple fruit ice creams served in the old stone market.', ARRAY['Mango ice cream', 'Sitaphal ice cream', 'Anjeer ice cream']::text[], 'After dinner', 'Ask which fruit is in season.', 'published'),
  ('taj-mahal-hotel', 'hyderabad', 'abids', 'Taj Mahal Hotel', 'Restaurant', '🥞', 17.3919, 78.47683, 1, ARRAY['budget-eats', 'heritage']::text[], 'An old-school vegetarian spot for South Indian tiffins and meals.', ARRAY['Masala dosa', 'Idli sambar', 'Filter coffee']::text[], 'Breakfast', 'Vegetarian only.', 'published'),
  ('bawarchi', 'hyderabad', 'rtc-x-roads', 'Bawarchi', 'Restaurant', '🍗', 17.40631, 78.49741, 2, ARRAY['budget-eats', 'late-night']::text[], 'A crowded, no-frills name that comes up in every biryani debate.', ARRAY['Chicken biryani', 'Mutton biryani', 'Chicken 65']::text[], 'Early lunch', 'Several places use a similar name, so check the location.', 'published'),
  ('gokul-chat', 'hyderabad', 'koti', 'Gokul Chat', 'Street food', '🥟', 17.38508, 78.48617, 1, ARRAY['street-food', 'budget-eats']::text[], 'A long-running chaat counter, best enjoyed standing up.', ARRAY['Pani puri', 'Dahi puri', 'Ragda']::text[], 'Evening', 'Very busy after work hours.', 'published'),
  ('eat-street', 'hyderabad', 'necklace-road', 'Eat Street', 'Food court', '🍜', 17.4224, 78.46526, 2, ARRAY['street-food', 'date-spot', 'late-night']::text[], 'Casual food stalls by Hussain Sagar, with plenty of outdoor seating.', ARRAY['Chaat', 'Grilled snacks', 'Ice cream']::text[], 'Sunset', 'Walk along the lake after eating.', 'published'),
  ('dlf-street-food', 'hyderabad', 'gachibowli', 'DLF Street Food Lane', 'Street food', '🌯', 17.4486, 78.3532, 1, ARRAY['street-food', 'late-night', 'budget-eats']::text[], 'A lively strip of stalls that feeds the office crowd.', ARRAY['Dosa', 'Maggi', 'Kebab rolls']::text[], 'After 8 pm', 'Carry some cash or have UPI ready.', 'published'),
  ('subhan-bakery', 'hyderabad', 'nampally', 'Subhan Bakery', 'Bakery', '🍞', 17.39224, 78.46513, 1, ARRAY['budget-eats', 'heritage', 'desserts']::text[], 'A traditional bakery with a loyal following for its biscuits.', ARRAY['Osmania biscuits', 'Dum ke roat', 'Khara biscuits']::text[], 'Morning', 'Dum ke roat is a Muharram speciality.', 'published'),
  ('paradise-secunderabad', 'hyderabad', 'secunderabad', 'Paradise', 'Restaurant', '🍚', 17.44148, 78.48731, 2, ARRAY['heritage']::text[], 'The original landmark branch of the city''s best-known biryani name.', ARRAY['Chicken biryani', 'Double ka meetha', 'Kebabs']::text[], 'Lunch', 'Choose this branch for the history.', 'published'),
  ('autumn-leaf', 'hyderabad', 'jubilee-hills', 'Autumn Leaf Cafe', 'Cafe', '🍂', 17.43379, 78.40201, 2, ARRAY['work-friendly', 'aesthetic', 'date-spot']::text[], 'A calm garden cafe that suits both quiet work and long chats.', ARRAY['Cold coffee', 'Pasta', 'Sandwiches']::text[], 'Weekday afternoons', 'Shaded outdoor tables are the best seats.', 'published'),
  ('heart-cup-coffee', 'hyderabad', 'kothaguda', 'Heart Cup Coffee', 'Cafe', '🎸', 17.45971, 78.36865, 2, ARRAY['late-night', 'date-spot', 'work-friendly']::text[], 'An easygoing cafe and bar with music nights near Kondapur.', ARRAY['Cold brew', 'Pizza', 'Nachos']::text[], 'Evening', 'Quieter earlier in the day.', 'published');
