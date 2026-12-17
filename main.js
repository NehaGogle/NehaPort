const prevBtn = document.querySelector("#prev-btn");
const nextBtn = document.querySelector("#next-btn");
const book = document.querySelector("#book");
const page = document.querySelectorAll(".paper");
const numOfPapers = page.length;
let currentLocation = 1;
const maxLocation = parseInt(numOfPapers) + 1;

const MOBILE_BREAKPOINT = 768;
const NAV_COLLAPSE_BREAKPOINT = 1100;
const mobileQuery = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT}px)`);
const navCollapseQuery = window.matchMedia(`(max-width: ${NAV_COLLAPSE_BREAKPOINT}px)`);
const totalMobilePages = numOfPapers * 2;
let mobilePageIndex = 0;
let wasMobile = isMobile();
let isFlipping = false;

prevBtn.addEventListener("click", goPrevPage);
nextBtn.addEventListener("click", goNextPage);

function initTheme() {
    const saved = localStorage.getItem("portfolio-theme");
    const theme = saved === "light" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", theme);
}

function toggleTheme() {
    const current = document.documentElement.getAttribute("data-theme") || "dark";
    const next = current === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("portfolio-theme", next);
}

const themeToggleBtn = document.getElementById("theme-toggle");
if (themeToggleBtn) {
    themeToggleBtn.addEventListener("click", toggleTheme);
}

initTheme();

function isMobile() {
    return mobileQuery.matches;
}

function isNavCollapsed() {
    return navCollapseQuery.matches;
}

function closeNavMenu() {
    const timeline = document.getElementById('timelineSection');
    const btn = document.querySelector('.timeline-toggle');
    timeline.classList.remove('active');
    if (btn) btn.textContent = 'Show Navigation';
}

function targetToMobileIndex(paperNum, side) {
    return (paperNum - 1) * 2 + (side === "back" ? 1 : 0);
}

function mobileIndexToDesktopLocation(index) {
    if (index === 0) return 1;
    return Math.ceil(index / 2) + 1;
}

function desktopLocationToMobileIndex(loc) {
    if (loc <= 1) return 0;
    return Math.min((loc - 1) * 2 - 1, totalMobilePages - 1);
}

function updateTimelineHighlight(paperNum, side) {
    document.querySelectorAll(".timeline li").forEach(li => li.classList.remove("active"));

    let item = document.querySelector(`.timeline li[data-target="p${paperNum}-${side}"]`);
    if (!item && side === "front" && paperNum > 1) {
        item = document.querySelector(`.timeline li[data-target="p${paperNum - 1}-back"]`);
    }
    if (item) item.classList.add("active");
}

function updateMobileButtons() {
    prevBtn.disabled = mobilePageIndex === 0;
    nextBtn.disabled = mobilePageIndex === totalMobilePages - 1;
}

function showMobilePage(index) {
    mobilePageIndex = Math.max(0, Math.min(index, totalMobilePages - 1));

    page.forEach(p => {
        p.classList.remove("mobile-active");
        p.querySelector(".front").classList.remove("mobile-visible");
        p.querySelector(".back").classList.remove("mobile-visible");
    });

    const paperNum = Math.floor(mobilePageIndex / 2) + 1;
    const side = mobilePageIndex % 2 === 0 ? "front" : "back";
    const paper = document.querySelector(`#p${paperNum}`);

    paper.classList.add("mobile-active");
    paper.querySelector(`.${side}`).classList.add("mobile-visible");

    if (mobilePageIndex === totalMobilePages - 1) {
        const thankYou = document.querySelector(".thank-you-content");
        if (thankYou) thankYou.classList.add("fade-in");
    }

    updateTimelineHighlight(paperNum, side);
    updateMobileButtons();
    updateZIndices();
}

function enterMobileMode() {
    document.body.classList.add("single-page-mode");
    book.classList.add("mobile-flat");
    book.style.transform = "translateX(0)";
    mobilePageIndex = desktopLocationToMobileIndex(currentLocation);
    showMobilePage(mobilePageIndex);
}

function exitMobileMode() {
    document.body.classList.remove("single-page-mode");
    book.classList.remove("mobile-flat");

    page.forEach(p => {
        p.classList.remove("mobile-active");
        p.querySelector(".front").classList.remove("mobile-visible");
        p.querySelector(".back").classList.remove("mobile-visible");
    });

    syncDesktopFromMobileIndex(mobilePageIndex);
}

function syncDesktopFromMobileIndex(index) {
    currentLocation = mobileIndexToDesktopLocation(index);

    for (let i = 1; i <= numOfPapers; i++) {
        const paper = document.querySelector(`#p${i}`);
        if (i < currentLocation) {
            paper.classList.add("flipped");
        } else {
            paper.classList.remove("flipped");
        }
    }

    if (currentLocation === 1) {
        closeBook(true);
    } else if (currentLocation >= maxLocation) {
        closeBook(false);
    } else {
        openBook();
    }

    updateZIndices();
    applyBookTransform();
}

function applyBookTransform() {
    if (isMobile()) return;

    if (currentLocation === 1) {
        book.style.transform = "translateX(0%)";
        book.classList.remove("book-open");
    } else if (currentLocation >= maxLocation) {
        book.style.transform = "translateX(100%)";
        book.classList.remove("book-open");
    } else {
        book.style.transform = "translateX(50%)";
        book.classList.add("book-open");
    }
}

function openBook() {
    if (isMobile()) return;
    book.style.transform = "translateX(50%)";
    book.classList.add("book-open");
}

function closeBook(isAtBeginning) {
    if (isMobile()) return;

    if (isAtBeginning) {
        book.style.transform = "translateX(0%)";
        book.classList.remove("book-open");
    } else {
        book.style.transform = "translateX(100%)";
        book.classList.remove("book-open");
    }
}

function updateZIndices() {
    for (let i = 1; i <= numOfPapers; i++) {
        const paper = document.querySelector(`#p${i}`);
        if (!paper) continue;

        if (paper.classList.contains("flipped")) {
            paper.style.zIndex = i;
        } else {
            paper.style.zIndex = numOfPapers - i;
        }
        paper.style.pointerEvents = "none";
    }

    if (isMobile()) {
        const activePaper = document.querySelector(".paper.mobile-active");
        if (activePaper) {
            activePaper.style.zIndex = numOfPapers + 10;
            activePaper.style.pointerEvents = "auto";
        }
        return;
    }

    if (currentLocation === 1) {
        const cover = document.querySelector("#p1");
        if (cover) {
            cover.style.zIndex = numOfPapers + 10;
            cover.style.pointerEvents = "auto";
        }
    } else if (currentLocation > numOfPapers) {
        const last = document.querySelector(`#p${numOfPapers}`);
        if (last) {
            last.style.zIndex = numOfPapers + 10;
            last.style.pointerEvents = "auto";
        }
    } else {
        const leftPage = document.querySelector(`#p${currentLocation - 1}`);
        const rightPage = document.querySelector(`#p${currentLocation}`);
        if (leftPage) {
            leftPage.style.zIndex = numOfPapers + 11;
            leftPage.style.pointerEvents = "auto";
        }
        if (rightPage) {
            rightPage.style.zIndex = numOfPapers + 12;
            rightPage.style.pointerEvents = "auto";
        }
    }
}

function goNextPage() {
    if (isMobile()) {
        if (mobilePageIndex < totalMobilePages - 1) {
            showMobilePage(mobilePageIndex + 1);
        }
        return;
    }

    if (currentLocation < maxLocation) {
        const paper = document.querySelector(`#p${currentLocation}`);
        paper.classList.add("flipped");
        if (currentLocation === 1) openBook();
        if (currentLocation === numOfPapers) closeBook(false);
        currentLocation++;
        updateZIndices();
        showThankYouIfLastPage();
        applyBookTransform();
    }
}

function showThankYouIfLastPage() {
    if (currentLocation === numOfPapers + 1) {
        const thankYou = document.querySelector('.thank-you-content');
        if (thankYou) {
            thankYou.classList.add('fade-in');
        }
    }
}

function goPrevPage() {
    if (isMobile()) {
        if (mobilePageIndex > 0) {
            showMobilePage(mobilePageIndex - 1);
        }
        return;
    }

    if (isFlipping) return;
    isFlipping = true;
    setTimeout(() => { isFlipping = false; }, 600);

    if (currentLocation > 1) {
        currentLocation--;
        const paper = document.querySelector(`#p${currentLocation}`);
        paper.classList.remove("flipped");
        if (currentLocation === 1) closeBook(true);
        if (currentLocation === numOfPapers) openBook();
        updateZIndices();
        applyBookTransform();
    }
}

const welcomeText = "HELLO, I AM";
const nameText = "Neha Gogle";
const roleList = ["Full-Stack Developer", "Problem Solver", "Tech Enthusiast"];

const welcomeElement = document.getElementById("typewriter-welcome");
const nameElement = document.getElementById("typewriter-name");
const roleElement = document.getElementById("typewriter-role");

let welcomeIndex = 0;
let nameIndex = 0;
let roleCharIndex = 0;
let isDeletingRole = false;
let currentRoleIndex = 0;

function toggleTimeline() {
    const timeline = document.getElementById('timelineSection');
    const btn = document.querySelector('.timeline-toggle');
    timeline.classList.toggle('active');
    if (btn) {
        btn.textContent = timeline.classList.contains('active') ? 'Hide Navigation' : 'Show Navigation';
    }
}

function typeWriterWelcome() {
    if (welcomeIndex < welcomeText.length) {
        welcomeElement.innerHTML += welcomeText.charAt(welcomeIndex);
        welcomeIndex++;
        setTimeout(typeWriterWelcome, 100);
    } else {
        setTimeout(typeWriterName, 500);
    }
}

function typeWriterName() {
    if (nameIndex < nameText.length) {
        nameElement.innerHTML += nameText.charAt(nameIndex);
        nameIndex++;
        setTimeout(typeWriterName, 100);
    } else {
        setTimeout(typeWriterRole, 500);
    }
}

function typeWriterRole() {
    const currentRole = roleList[currentRoleIndex];

    if (!isDeletingRole && roleCharIndex < currentRole.length) {
        roleElement.textContent = currentRole.substring(0, roleCharIndex + 1);
        roleCharIndex++;
        setTimeout(typeWriterRole, 90);
        return;
    }

    if (!isDeletingRole) {
        setTimeout(() => {
            isDeletingRole = true;
            typeWriterRole();
        }, 1800);
        return;
    }

    if (isDeletingRole && roleCharIndex > 0) {
        roleCharIndex--;
        roleElement.textContent = currentRole.substring(0, roleCharIndex);
        setTimeout(typeWriterRole, 50);
        return;
    }

    isDeletingRole = false;
    currentRoleIndex = (currentRoleIndex + 1) % roleList.length;
    setTimeout(typeWriterRole, 400);
}

function initCardSliders() {
    document.querySelectorAll('.card-slider').forEach(slider => {
        if (slider.dataset.initialized === 'true') return;

        const track = slider.querySelector('.card-slider-track');
        const cards = slider.querySelectorAll('.portfolio-card');
        const prevBtn = slider.querySelector('.card-slider-btn.prev');
        const nextBtn = slider.querySelector('.card-slider-btn.next');
        const dotsContainer = slider.querySelector('.card-slider-dots');
        let current = 0;

        dotsContainer.innerHTML = '';
        cards.forEach((card, i) => {
            const dot = document.createElement('button');
            dot.type = 'button';
            dot.className = 'card-slider-dot' + (i === 0 ? ' active' : '');
            const title = card.querySelector('.card-title').textContent.trim();
            dot.setAttribute('aria-label', `Show ${title} (${i + 1} of ${cards.length})`);
            dot.title = title;
            dot.addEventListener('click', (e) => {
                e.stopPropagation();
                goTo(i);
            });
            dotsContainer.appendChild(dot);
        });

        const dots = dotsContainer.querySelectorAll('.card-slider-dot');

        function goTo(index) {
            current = Math.max(0, Math.min(index, cards.length - 1));
            // Each card is one track width, even when the book resizes or flips.
            track.style.transform = `translateX(-${current * 100}%)`;
            cards.forEach((card, i) => {
                card.inert = i !== current;
                dots[i].classList.toggle('active', i === current);
                dots[i].setAttribute('aria-current', String(i === current));
            });
            prevBtn.disabled = current === 0;
            nextBtn.disabled = current === cards.length - 1;
        }

        prevBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            e.preventDefault();
            goTo(current - 1);
        });

        nextBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            e.preventDefault();
            goTo(current + 1);
        });

        slider.dataset.initialized = 'true';
        goTo(0);
    });
}

const viewWorkBtn = document.getElementById('view-work-btn');
if (viewWorkBtn) {
    viewWorkBtn.addEventListener('click', () => {
        document.querySelector('.timeline [data-target="p2-back"]').click();
    });
}

const contactForm = document.getElementById('contact-form');
if (contactForm) {
    const submit = contactForm.querySelector('.contact-submit');
    const status = contactForm.querySelector('.contact-status');
    const fields = contactForm.querySelectorAll('[required]');
    submit.disabled = false;

    contactForm.addEventListener('input', (event) => {
        event.target.setCustomValidity('');
        status.textContent = '';
    });

    contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (submit.disabled || contactForm.elements.sf_extra.value) return;

        const data = new FormData(contactForm);
        for (const field of fields) {
            const value = field.value.trim();
            if (!value) {
                field.setCustomValidity('Please fill in this field.');
                field.reportValidity();
                return;
            }
            data.set(field.name, value);
        }

        submit.disabled = true;
        submit.textContent = 'Sending…';
        fields.forEach(field => field.readOnly = true);
        status.textContent = '';
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 25000);
        try {
            const response = await fetch(contactForm.action, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
                body: JSON.stringify(Object.fromEntries(data)),
                redirect: 'error',
                signal: controller.signal
            });
            const result = await response.json();
            if (!response.ok || result.status !== 'success') {
                throw new Error('Submission was not confirmed');
            }
            contactForm.reset();
            status.dataset.state = 'success';
            status.textContent = 'Message sent! Thanks for getting in touch.';
        } catch {
            status.dataset.state = 'error';
            status.textContent = 'Delivery unconfirmed. Please try again.';
        } finally {
            clearTimeout(timeout);
            fields.forEach(field => field.readOnly = false);
            submit.disabled = false;
            submit.textContent = 'Send Message';
            const contactPage = contactForm.closest('.contact-form-page');
            contactPage.scrollTop = contactPage.scrollHeight;
        }
    });
}

typeWriterWelcome();
initCardSliders();

document.querySelectorAll('.timeline li').forEach(item => {
    item.addEventListener('click', () => {
        const target = isMobile() && item.dataset.mobileTarget
            ? item.dataset.mobileTarget : item.dataset.target;
        const [paperId, side] = target.split('-');
        const paperNum = parseInt(paperId.replace('p', ''));

        if (isMobile()) {
            showMobilePage(targetToMobileIndex(paperNum, side));
            closeNavMenu();
            return;
        }

        if (isFlipping) return;
        isFlipping = true;
        setTimeout(() => { isFlipping = false; }, 600);

        if (isNavCollapsed()) {
            closeNavMenu();
        }

        const allPages = document.querySelectorAll('.paper');

        allPages.forEach((pg, idx) => {
            if (idx < paperNum - 1) {
                pg.classList.add('flipped');
            } else {
                pg.classList.remove('flipped');
            }
        });

        const thisPage = document.getElementById(`p${paperNum}`);
        if (side === "back") {
            thisPage.classList.add("flipped");
            currentLocation = paperNum + 1;
        } else {
            thisPage.classList.remove("flipped");
            currentLocation = paperNum;
        }

        if (currentLocation === 1) {
            closeBook(true);
        } else if (currentLocation === allPages.length + 1) {
            closeBook(false);
        } else {
            openBook();
        }

        updateZIndices();
        applyBookTransform();

        document.querySelectorAll('.timeline li').forEach(li => li.classList.remove('active'));
        item.classList.add('active');
    });
});

function handleResize() {
    const nowMobile = isMobile();

    if (nowMobile && !wasMobile) {
        enterMobileMode();
    } else if (!nowMobile && wasMobile) {
        exitMobileMode();
    } else if (nowMobile) {
        showMobilePage(mobilePageIndex);
    } else {
        applyBookTransform();
    }

    if (!isNavCollapsed()) {
        closeNavMenu();
    }

    wasMobile = nowMobile;
}

mobileQuery.addEventListener('change', handleResize);
window.addEventListener('resize', handleResize);

if (isMobile()) {
    enterMobileMode();
} else {
    applyBookTransform();
}
updateZIndices();
