// =====================================================================
// reviews.js: shows customer testimonials from reviews.json.
//  - index.html   shows only the first 3 (data-limit="3") and a "See all" button
//  - reviews.html shows all of them
// When reviews.json is empty ([]), the section on the main page stays hidden.
//
// One testimonial in reviews.json:
// { "name": "Maria S.", "order": "50 pieces, birthday", "text": "Lami kaayo!",
//   "photo": "images/review-maria.jpg", "alt": "Box of empanada on a party table" }
// "photo" and "alt" are optional. Put the newest one first.
// Delivery photo without a review: leave out "text". Use a tall photo (3:4, 720x960).
// =====================================================================

function reviewText(tag, className, text) {
  const el = document.createElement(tag);
  el.className = className;
  el.textContent = text; // textContent: safe, never runs HTML from the data
  return el;
}

function createReview(review) {
  const li = document.createElement("li");
  li.className = "review";

  // Only our own pictures, for example "images/review-maria.jpg"
  if (/^images\/[\w\-.]+$/.test(review.photo || "")) {
    const img = document.createElement("img");
    img.src = review.photo;
    img.alt = review.alt || "";
    img.width = 600;
    img.height = 450;
    img.loading = "lazy";
    li.append(img);
  }

  const figure = document.createElement("figure");
  if (review.text) {
    const quote = document.createElement("blockquote");
    quote.append(reviewText("p", "review-text", review.text));
    figure.append(quote);
  } else {
    li.classList.add("review-delivery"); // no words from the customer: a tall photo card
  }
  const caption = document.createElement("figcaption");
  caption.append(reviewText("span", "review-name", review.name));
  if (review.order) caption.append(reviewText("span", "review-order", review.order));
  figure.append(caption);
  li.append(figure);
  return li;
}

async function showReviews() {
  const list = document.getElementById("review-list");
  const section = document.getElementById("reviews");
  const message = document.getElementById("review-message"); // only on reviews.html
  try {
    const response = await fetch("reviews.json", { cache: "no-cache" });
    if (!response.ok) throw new Error("HTTP " + response.status);
    const reviews = await response.json();
    if (!reviews.length) return; // nothing yet: keep the section hidden / the message visible

    const limit = Number(list.dataset.limit) || reviews.length;
    list.append(...reviews.slice(0, limit).map(createReview));
    section.hidden = false;
    if (message) message.hidden = true;
  } catch (error) {
    console.error("Could not load reviews.json:", error);
    if (message) message.textContent = "Sorry, the reviews could not load. Please refresh the page.";
  }
}

showReviews();
