const testimonials = [
  {
    name: "Ramesh Thakur",
    location: "Bilaspur, HP",
    stars: 5,
    product: "Rolling Shutters",
    text: "Got my shop shutters made by Rana Shutters 10 years ago. They still work like new! The quality is unmatched in the entire district. Highly recommend to everyone.",
    date: "January 2025",
    avatar: "RT",
  },
  {
    name: "Sunita Devi",
    location: "Jahu, HP",
    stars: 5,
    product: "Gates",
    text: "Beautiful iron gate for our home entrance. The design work is extraordinary and the lifetime warranty gave us complete peace of mind. Family business you can truly trust.",
    date: "March 2025",
    avatar: "SD",
  },
  {
    name: "Vikram Singh",
    location: "Mandi, HP",
    stars: 5,
    product: "Railings",
    text: "Ordered railings for our new house staircase. The finishing is excellent and they completed the work ahead of schedule. Fair pricing and honest dealing.",
    date: "February 2025",
    avatar: "VS",
  },
  {
    name: "Priya Sharma",
    location: "Hamirpur, HP",
    stars: 5,
    product: "Kanchi Gates",
    text: "The Kanchi gate they built for our farmhouse looks absolutely regal. Heavy-duty construction and the craftsmanship is something you rarely see these days.",
    date: "April 2025",
    avatar: "PS",
  },
  {
    name: "Mohan Lal",
    location: "Una, HP",
    stars: 5,
    product: "Water Tank Stands",
    text: "Very sturdy water tank stand. It has been holding our 5000L tank for 3 years without any issues. Galvanizing quality is top-notch. Will definitely order again.",
    date: "December 2024",
    avatar: "ML",
  },
  {
    name: "Anita Verma",
    location: "Solan, HP",
    stars: 5,
    product: "Design Shutters",
    text: "The design shutter for my boutique is a showstopper! People stop and ask me where I got it made. Rana Shutters is absolutely the best in business. 10/10!",
    date: "May 2025",
    avatar: "AV",
  },
];

const products = [
  [
    "Rolling Shutters",
    "Shutters",
    "Galvanised iron shutters for shops, warehouses and commercial entrances.",
    "Manual or motorised operation",
    "Custom sizes",
    "Weather-resistant finish",
  ],
  [
    "Iron Gates",
    "Gates",
    "Entrance gates for homes and commercial properties.",
    "Single or double leaf",
    "Decorative ironwork",
    "Anti-corrosion coating",
  ],
  [
    "Railings",
    "More ironwork",
    "Balcony and staircase railings for indoor and outdoor spaces.",
    "Modern or traditional designs",
    "Powder-coated finish",
  ],
  [
    "Design Shutters",
    "Shutters",
    "Decorative metal shutters for boutiques and restaurants.",
    "Laser-cut patterns",
    "Choice of finishes",
  ],
  [
    "Kanchi Gates",
    "Gates",
    "Traditional iron gates with spear-tip detailing.",
    "Heavy-gauge iron",
    "Custom dimensions",
  ],
  [
    "Water Tank Stands",
    "More ironwork",
    "Raised tank supports built to suit your tank and site.",
    "Galvanised coating",
    "Various capacities",
  ],
  [
    "Angles & Sections",
    "More ironwork",
    "Iron sections for building and fabrication.",
    "Angles, channels and flat bars",
    "Standard or custom lengths",
  ],
  [
    "Custom Ironwork",
    "More ironwork",
    "Bring your sketch or idea to our Jahu workshop.",
    "Made to measure",
    "Custom patterns and finishes",
  ],
];
const $ = (selector) => document.querySelector(selector);
const all = (selector) => [...document.querySelectorAll(selector)];
const header = $("header");
function toggleMenu(open) {
  header.classList.toggle("open", open);
  $("#menu").setAttribute("aria-expanded", String(open));
  $("#menu").textContent = open ? "×" : "☰";
}
$("#menu").onclick = () => toggleMenu(!header.classList.contains("open"));
document.addEventListener("click", (event) => {
  if (!event.target.closest("#menu")) toggleMenu(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && header.classList.contains("open")) {
    toggleMenu(false);
    $("#menu").focus();
  }
});
const sections = all("main section");
function updateHeader() {
  header.classList.toggle("solid", scrollY > 32);
  const current = sections
    .filter((section) => section.getBoundingClientRect().top <= 115)
    .pop();
  all("nav a").forEach((link) =>
    link.classList.toggle("active", link.hash === "#" + current?.id),
  );
}
window.addEventListener("scroll", updateHeader, { passive: true });
updateHeader();

all("dialog").forEach((dialog) => {
  dialog.querySelector(".close").onclick = () => dialog.close();
  dialog.onclick = (event) => {
    if (event.target === dialog && !dialog.matches(":hover")) dialog.close();
  };
});
function showProduct(index) {
  const [name, , description, ...features] = products[index];
  $("#title").textContent = name;
  $("#photo").src = "assets/item" + index + ".webp";
  $("#photo").alt = name;
  $("#description").textContent = description;
  $("#features").replaceChildren(
    ...features.map((text) => {
      const li = document.createElement("li");
      li.textContent = text;
      return li;
    }),
  );
  $("#enquire").onclick = () => {
    $("#service").value = name;
    $("#product").close();
  };
  $("#product").showModal();
  $("#product").scrollTop = 0;
}
products.forEach(([name, group], index) => {
  all("select").forEach((select) => select.add(new Option(name, name)));
  const card = document.createElement("button");
  card.className = "card";
  card.dataset.group = group;
  card.innerHTML =
    '<div><img loading="lazy" alt="" src="assets/item' +
    index +
    '.webp"></div><span aria-hidden="true">↗</span>';
  card.append(name);
  card.onclick = () => showProduct(index);
  $("#gallery").append(card);
});
all("#filters button").forEach((button) => {
  button.setAttribute("aria-pressed", String(button.textContent === "All"));
  button.onclick = () => {
    all("#filters button").forEach((item) =>
      item.setAttribute("aria-pressed", String(item === button)),
    );
    all(".card").forEach((card) => {
      card.hidden =
        button.textContent !== "All" &&
        card.dataset.group !== button.textContent;
    });
  };
});

let first = 0;
function renderReviews(step) {
  first = (first + step + testimonials.length) % testimonials.length;
  $("#quotes").replaceChildren();
  for (let i = 0; i < 3; i++) {
    const review = testimonials[(first + i) % testimonials.length];
    const card = document.createElement("blockquote");
    card.innerHTML = "<strong>★★★★★</strong><p></p><b></b><small></small>";
    card.querySelector("p").textContent = "“" + review.text + "”";
    card.querySelector("b").textContent = review.name;
    card.querySelector("small").textContent =
      review.location + " · " + review.product;
    $("#quotes").append(card);
  }
}
all(".controls button").forEach(
  (button, i) => (button.onclick = () => renderReviews(i ? 1 : -1)),
);
renderReviews(0);
$("#write").onclick = () => $("#feedback").showModal();
for (let i = 1; i <= 5; i++) {
  const label = document.createElement("label");
  label.innerHTML =
    '<input type="radio" name="rating" required aria-label="' +
    i +
    ' stars" value="' +
    i +
    '">★';
  $("fieldset").append(label);
}
$("#feedback textarea").oninput = (event) => {
  $("output").textContent = event.target.value.length + " / 300";
  event.target.setCustomValidity(
    event.target.value.trim() ? "" : "Please enter your review.",
  );
};
const mobile = $("input[type=tel]");
mobile.oninput = () => {
  const valid = /^(?:[+]?91|0)?[6-9][0-9]{9}$/.test(
    mobile.value.replace(/[\s()-]/g, ""),
  );
  mobile.setCustomValidity(
    valid ? "" : "Enter a 10-digit Indian mobile number, optionally with +91.",
  );
};
// Customers send the final message in their chosen app.
function destination(form, channel) {
  const data = Object.fromEntries(new FormData(form));
  const quote = form.id === "quote";
  const subject = (quote ? "Quote request for " : "Review for ") + data.product;
  const details = quote
    ? data.mobile
    : [data.town, data.rating + "/5 stars"].filter(Boolean).join(" · ");
  const body = [
    "Hello Rana Shutters,",
    subject,
    data.customer.trim(),
    details,
    data.message.trim(),
  ].join("\n");
  return channel === "wa"
    ? "https://wa.me/919418081944?text=" + encodeURIComponent(body)
    : "mailto:dcrana.jahu@gmail.com?subject=" +
        encodeURIComponent(subject) +
        "&body=" +
        encodeURIComponent(body);
}
all("form").forEach(
  (form) =>
    (form.onsubmit = (event) => {
      event.preventDefault();
      const channel = event.submitter?.value || "mail";
      const url = destination(form, channel);
      if (channel === "wa") window.open(url, "_blank", "noopener,noreferrer");
      else location.href = url;
    }),
);
function hours() {
  const time = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date());
  $("#status").textContent =
    time >= "08:30" && time < "19:00" ? "Open now" : "Closed now";
}
hours();
setInterval(hours, 30000);
$("#year").textContent = new Date().getFullYear();
