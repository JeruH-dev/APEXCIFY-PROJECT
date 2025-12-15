// Smooth scroll
document.querySelectorAll('nav ul li').forEach(item => {
    item.addEventListener('click', () => {
        const section = document.getElementById(item.dataset.target);
        if (section) section.scrollIntoView({ behavior: 'smooth' });
    });
});

// Filter logic
const filterBtns = document.querySelectorAll('.filter-btn');
const cards = document.querySelectorAll('.card');

filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const filter = btn.dataset.filter;
        cards.forEach(card => {
            card.classList.remove('hidden');
            if (filter !== 'all' && card.dataset.category !== filter) {
                card.classList.add('hidden');
            }
        });
    });
});

// Counter animation
const counters = document.querySelectorAll('.counter');
const runCounters = () => {
    counters.forEach(counter => {
        const target = +counter.dataset.target;
        const update = () => {
            const value = +counter.innerText;
            const inc = target / 100;
            if (value < target) {
                counter.innerText = Math.ceil(value + inc);
                setTimeout(update, 20);
            } else {
                counter.innerText = target;
            }
        };
        update();
    });
};

// FAQ Accordion
document.querySelectorAll('.faq-item').forEach(item => {
    item.addEventListener('click', () => {
        item.classList.toggle('active');
    });
});

// Trigger counters on scroll
window.addEventListener('scroll', () => {
    const stats = document.getElementById('stats');
    if (stats.getBoundingClientRect().top < window.innerHeight) {
        runCounters();
    }
});

// Testimonials slider
let index = 0;
const testimonials = document.querySelectorAll('.testimonial');
setInterval(() => {
    testimonials.forEach(t => t.classList.remove('active'));
    testimonials[index].classList.add('active');
    index = (index + 1) % testimonials.length;
}, 4000);
