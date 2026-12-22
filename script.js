/* =========================================================
   script.js: shared by every page.
   ========================================================= */

const root = document.documentElement;
const header = document.querySelector(".site-header");
const navElement = document.querySelector(".nav-container nav");
const navLinks = document.querySelector(".nav-links");

// True if the visitor asked their device to reduce motion
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;


/* ---------------------------------------------------------
   1. DARK / LIGHT MODE
   --------------------------------------------------------- */
if (navElement) {
  const themeButton = document.createElement("button");
  themeButton.className = "theme-toggle";
  themeButton.type = "button";
  navElement.appendChild(themeButton);

  function showThemeButton() {
    const isDark = root.dataset.theme === "dark";
    themeButton.textContent = isDark ? "\u2600" : "\u263E";      // sun or moon
    themeButton.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
  }

  themeButton.addEventListener("click", function () {
    const newTheme = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = newTheme;
    try {
      localStorage.setItem("theme", newTheme);                   
    } catch (error) {
      
    }
    showThemeButton();
  });

  
  function syncTheme() {
    try {
      const saved = localStorage.getItem("theme");
      if (saved && saved !== root.dataset.theme) {
        root.dataset.theme = saved;
        showThemeButton();
      }
    } catch (error) {
      
    }
  }
  window.addEventListener("storage", syncTheme);     
  window.addEventListener("pageshow", syncTheme);    

  showThemeButton();
}


/* ---------------------------------------------------------
   2. MOBILE MENU
   Creates a menu button. Clicking it adds or removes the
   class "open" on .nav-links.
   --------------------------------------------------------- */
if (navElement && navLinks) {
  const menuButton = document.createElement("button");
  menuButton.className = "menu-toggle";
  menuButton.type = "button";
  menuButton.textContent = "\u2630";                             // the ☰ icon
  menuButton.setAttribute("aria-label", "Open menu");
  menuButton.setAttribute("aria-expanded", "false");
  navElement.appendChild(menuButton);

  function setMenu(isOpen) {
    navLinks.classList.toggle("open", isOpen);
    menuButton.setAttribute("aria-expanded", String(isOpen));
    menuButton.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
  }

  menuButton.addEventListener("click", function () {
    setMenu(!navLinks.classList.contains("open"));
  });

  
  navLinks.addEventListener("click", function (event) {
    if (event.target.tagName === "A") setMenu(false);
  });
}


/* ---------------------------------------------------------
   3. ACTIVE NAV LINK
   Adds the class "active" to the link for the current page.
   --------------------------------------------------------- */
const currentPage = (location.pathname.split("/").pop() || "index.html").toLowerCase();

document.querySelectorAll(".nav-links a").forEach(function (link) {
  const linkPage = link.getAttribute("href").split("#")[0].toLowerCase();
  if (linkPage === currentPage) {
    link.classList.add("active");
    link.setAttribute("aria-current", "page");
  }
});


/* ---------------------------------------------------------
   4. SCROLL EFFECTS
   - progress bar at the top of the page
   - shadow under the header after scrolling
   - "back to top" button on the mobile 
   --------------------------------------------------------- */
const progressBar = document.createElement("div");
progressBar.className = "scroll-progress";
document.body.appendChild(progressBar);

const backToTop = document.createElement("button");
backToTop.className = "back-to-top";
backToTop.type = "button";
backToTop.textContent = "\u2191";                                // the ↑ arrow
backToTop.setAttribute("aria-label", "Back to top");
document.body.appendChild(backToTop);

backToTop.addEventListener("click", function () {
  window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
});

function onScroll() {
  const scrolled = window.scrollY;
  const maxScroll = root.scrollHeight - window.innerHeight;

  progressBar.style.width = (maxScroll > 0 ? (scrolled / maxScroll) * 100 : 0) + "%";
  if (header) header.classList.toggle("scrolled", scrolled > 10);
  backToTop.classList.toggle("show", scrolled > 400);
}

window.addEventListener("scroll", onScroll, { passive: true });
onScroll();


/* ---------------------------------------------------------
   5. TYPING EFFECT (home page)
   --------------------------------------------------------- */
const typedText = document.querySelector(".typed");

if (typedText && !reduceMotion) {
  const words = typedText.dataset.words.split(",");
  let wordIndex = 0;
  let letterCount = 0;
  let isDeleting = false;

  function typeNext() {
    const word = words[wordIndex];
    letterCount += isDeleting ? -1 : 1;
    typedText.textContent = word.slice(0, letterCount);

    let delay = isDeleting ? 40 : 80;

    if (!isDeleting && letterCount === word.length) {
      isDeleting = true;                                         
      delay = 1600;
    } else if (isDeleting && letterCount === 0) {
      isDeleting = false;                                      
      wordIndex = (wordIndex + 1) % words.length;
      delay = 400;
    }

    setTimeout(typeNext, delay);
  }

  typedText.textContent = "";
  typeNext();
}


/* ---------------------------------------------------------
   6. SLIDE-UP ON SCROLL
   Adds the class "reveal" to these elements, then "visible"
   when  scroll into view.
   --------------------------------------------------------- */
const revealItems = document.querySelectorAll(
  ".project-card, .timeline-item, .skills-card, .contact-card, .contact-form, .case-study, .now-card"
);

revealItems.forEach(function (item, index) {
  item.classList.add("reveal");
  item.style.setProperty("--reveal-delay", (index % 3) * 0.12 + "s");
});

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);                       
      }
    });
  }, { threshold: 0.15 });

  revealItems.forEach(function (item) {
    observer.observe(item);
  });
} else {
  
  revealItems.forEach(function (item) {
    item.classList.add("visible");
  });
}


/* ---------------------------------------------------------
   7. CONTACT FORM 
   Shows a message in when an approprate message is entered
   --------------------------------------------------------- */
const contactForm = document.querySelector(".contact-form");

if (contactForm) {
  // Create the status message line if it is not in the HTML
  let status = contactForm.querySelector(".form-status");
  if (!status) {
    status = document.createElement("p");
    status.className = "form-status";
    status.setAttribute("role", "status");
    contactForm.appendChild(status);
  }

  const submitButton = contactForm.querySelector("button[type='submit']");

  contactForm.addEventListener("submit", function (event) {
    event.preventDefault();                                     

    submitButton.disabled = true;
    submitButton.textContent = "Sending...";
    status.className = "form-status";
    status.textContent = "";

    fetch(contactForm.action, {
      method: "POST",
      body: new FormData(contactForm),
      headers: { Accept: "application/json" }                    // tells Formspree to reply with data, not a page
    })
      .then(function (response) {
        if (response.ok) {
          contactForm.reset();
          status.textContent = "Thank you! Your message has been sent.";
          status.classList.add("success");
        } else {
          throw new Error("Request failed");
        }
      })
      .catch(function () {
        status.textContent = "Sorry, something went wrong. Please try again or email me directly.";
        status.classList.add("error");
      })
      .finally(function () {
        submitButton.disabled = false;
        submitButton.textContent = "Send Message";
      });
  });
}


/* ---------------------------------------------------------
   8. COPY BUTTON
    when clicked, then shows "Copied!" for 2 seconds.
   --------------------------------------------------------- */
document.querySelectorAll("[data-copy]").forEach(function (button) {
  const originalText = button.textContent;

  button.addEventListener("click", function () {
    navigator.clipboard.writeText(button.dataset.copy)
      .then(function () {
        button.textContent = "Copied!";
      })
      .catch(function () {
        button.textContent = "Copy failed";
      })
      .finally(function () {
        setTimeout(function () {
          button.textContent = originalText;
        }, 2000);
      });
  });
});
