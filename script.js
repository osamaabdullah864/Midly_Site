document.addEventListener("DOMContentLoaded", () => {
    // Theme toggle (MidlyTheme Light / Dark)
    const themeToggle = document.getElementById("theme-toggle");
    const savedTheme = localStorage.getItem("midly-theme") || "light";
    if (savedTheme === "dark") {
        document.documentElement.setAttribute("data-theme", "dark");
    }
    if (themeToggle) {
        themeToggle.addEventListener("click", () => {
            const isDark = document.documentElement.getAttribute("data-theme") === "dark";
            const next = isDark ? "light" : "dark";
            if (next === "dark") {
                document.documentElement.setAttribute("data-theme", "dark");
            } else {
                document.documentElement.removeAttribute("data-theme");
            }
            localStorage.setItem("midly-theme", next);
        });
    }

    const navbar = document.querySelector(".navbar");
    const hamburger = document.getElementById("hamburger");
    const navLinks = document.getElementById("nav-links");
    const navBackdrop = document.getElementById("nav-backdrop");
    const backToTop = document.getElementById("back-to-top");
    const navAnchors = Array.from(document.querySelectorAll(".nav-links a[href^='#']"));
    const sections = navAnchors
        .map(a => document.querySelector(a.getAttribute("href")))
        .filter(Boolean);

    // Toggle mobile drawer
    const setMenuOpen = (open) => {
        hamburger.classList.toggle("active", open);
        navLinks.classList.toggle("open", open);
        navBackdrop.classList.toggle("open", open);
        hamburger.setAttribute("aria-expanded", String(open));
    };

    hamburger.addEventListener("click", () => {
        setMenuOpen(!navLinks.classList.contains("open"));
    });

    navBackdrop.addEventListener("click", () => setMenuOpen(false));

    navAnchors.forEach(link => {
        link.addEventListener("click", () => setMenuOpen(false));
    });

    // Smooth scroll with navbar offset
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener("click", (e) => {
            const targetId = anchor.getAttribute("href");
            if (!targetId || targetId === "#") return;
            const target = document.querySelector(targetId);
            if (!target) return;
            e.preventDefault();
            window.scrollTo({
                top: target.offsetTop - 76,
                behavior: "smooth"
            });
        });
    });

    // Throttled passive scroll listener (navbar + active link + back-to-top)
    let scrollTicking = false;
    const onScroll = () => {
        if (scrollTicking) return;
        scrollTicking = true;
        requestAnimationFrame(() => {
            const y = window.scrollY;
            navbar.classList.toggle("scrolled", y > 50);
            if (backToTop) backToTop.classList.toggle("show", y > 500);

            let currentId = sections[0]?.id || "";
            const scrollPos = y + 140;
            for (const sec of sections) {
                if (sec.offsetTop <= scrollPos) {
                    currentId = sec.id;
                }
            }
            navAnchors.forEach(a => {
                a.classList.toggle("active", a.getAttribute("href") === `#${currentId}`);
            });

            scrollTicking = false;
        });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    if (backToTop) {
        backToTop.addEventListener("click", () => {
            window.scrollTo({ top: 0, behavior: "smooth" });
        });
    }

    // Scroll reveal via IntersectionObserver
    const fadeEls = document.querySelectorAll(".fade-in");
    if ("IntersectionObserver" in window) {
        const observer = new IntersectionObserver((entries, obs) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("is-visible");
                    obs.unobserve(entry.target);
                }
            });
        }, { threshold: 0.08, rootMargin: "0px 0px -30px 0px" });

        fadeEls.forEach(el => observer.observe(el));
    } else {
        fadeEls.forEach(el => el.classList.add("is-visible"));
    }

    // Lightbox for gallery screenshots
    const lightbox = document.getElementById("lightbox");
    const lightboxImg = document.getElementById("lightbox-img");
    const lightboxCaption = document.getElementById("lightbox-caption");
    const lightboxClose = document.getElementById("lightbox-close");

    const closeLightbox = () => {
        if (!lightbox) return;
        lightbox.classList.remove("open");
        lightbox.setAttribute("aria-hidden", "true");
        document.body.style.overflow = "";
    };

    document.querySelectorAll(".gallery-item").forEach(item => {
        item.addEventListener("click", () => {
            const img = item.querySelector("img");
            if (!img || !lightbox) return;
            lightboxImg.src = img.currentSrc || img.src;
            lightboxImg.alt = img.alt;
            lightboxCaption.textContent = item.dataset.caption || "";
            lightbox.classList.add("open");
            lightbox.setAttribute("aria-hidden", "false");
            document.body.style.overflow = "hidden";
        });
    });

    if (lightbox) {
        lightboxClose.addEventListener("click", closeLightbox);
        lightbox.addEventListener("click", (e) => {
            if (e.target === lightbox) closeLightbox();
        });
    }

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
            closeLightbox();
            setMenuOpen(false);
        }
    });

    // Toast helper
    const toast = document.getElementById("toast");
    const toastMsg = document.getElementById("toast-msg");
    let toastTimer;
    const showToast = (message, isError = false) => {
        if (!toast) return;
        clearTimeout(toastTimer);
        toastMsg.textContent = message;
        toast.classList.toggle("toast-error", isError);
        toast.classList.add("show");
        toastTimer = setTimeout(() => toast.classList.remove("show"), 5000);
    };

    // Support form submission
    const supportForm = document.getElementById("support-form");
    const submitBtn = document.getElementById("submit-btn");

    if (supportForm && submitBtn) {
        supportForm.addEventListener("submit", async (e) => {
            e.preventDefault();
            const originalHTML = submitBtn.innerHTML;
            submitBtn.innerHTML = '<svg class="icon icon-spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="9" stroke-opacity="0.25"/><path d="M21 12a9 9 0 0 0-9-9" stroke-linecap="round"/></svg><span>جاري الإرسال...</span>';
            submitBtn.disabled = true;

            try {
                const response = await fetch("https://formsubmit.co/ajax/midlysupport@gmail.com", {
                    method: "POST",
                    body: new FormData(supportForm),
                    headers: { "Accept": "application/json" }
                });

                if (response.ok) {
                    showToast("تم إرسال رسالتك بنجاح وسيتواصل معك فريق ميدلي قريباً");
                    supportForm.reset();
                } else {
                    showToast("عذراً، حدث خطأ أثناء إرسال الرسالة. يرجى المحاولة لاحقاً.", true);
                }
            } catch (error) {
                console.error("Error submitting form:", error);
                showToast("عذراً، حدث خطأ في الاتصال. يرجى التأكد من الإنترنت والمحاولة لاحقاً.", true);
            } finally {
                submitBtn.innerHTML = originalHTML;
                submitBtn.disabled = false;
            }
        });
    }
});
