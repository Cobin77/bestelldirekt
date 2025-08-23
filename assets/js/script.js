document.addEventListener('DOMContentLoaded', () => {

    // --- Hamburger Menu Logic ---
    const hamburger = document.getElementById('hamburger-menu');
    const nav = document.getElementById('main-nav');

    if (hamburger && nav) {
        hamburger.addEventListener('click', () => {
            nav.classList.toggle('is-open');
            hamburger.classList.toggle('is-open');
        });
    }

    // Close menu when a link is clicked
    document.querySelectorAll('#main-nav a').forEach(link => {
        link.addEventListener('click', () => {
            nav.classList.remove('is-open');
            hamburger.classList.remove('is-open');
        });
    });

    // --- Smooth Scrolling for Anchor Links ---
    document.querySelectorAll('a.smooth-scroll[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            document.querySelector(targetId).scrollIntoView({
                behavior: 'smooth'
            });
        });
    });

    // --- Form Handling for Contact Form ---
    const contactForm = document.getElementById('contact-form');
    const formMessageDiv = document.getElementById('form-message');

    if (contactForm && formMessageDiv) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault(); 

            const nameInput = document.getElementById('name');
            const emailInput = document.getElementById('email');
            const messageInput = document.getElementById('message');

            if (!nameInput.value || !emailInput.value || !messageInput.value) {
                formMessageDiv.textContent = 'Bitte füllen Sie alle erforderlichen Felder aus.';
                formMessageDiv.style.color = 'var(--color-error)';
                formMessageDiv.classList.remove('success');
                formMessageDiv.classList.add('error', 'visible');
                return;
            }

            const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailPattern.test(emailInput.value)) {
                formMessageDiv.textContent = 'Bitte geben Sie eine gültige E-Mail-Adresse ein.';
                formMessageDiv.style.color = 'var(--color-error)';
                formMessageDiv.classList.remove('success');
                formMessageDiv.classList.add('error', 'visible');
                return;
            }
            
            formMessageDiv.textContent = 'Sende Nachricht...';
            formMessageDiv.style.color = 'var(--color-neutral)';
            formMessageDiv.classList.remove('success', 'error');
            formMessageDiv.classList.add('visible');

            const formData = new FormData(this);
            fetch(this.action, {
                method: this.method,
                body: formData,
                headers: {
                    'Accept': 'application/json'
                }
            }).then(response => {
                if (response.ok) {
                    formMessageDiv.textContent = 'Ihre Nachricht wurde erfolgreich gesendet!';
                    formMessageDiv.style.color = 'var(--color-success)';
                    formMessageDiv.classList.remove('error');
                    formMessageDiv.classList.add('success');
                    contactForm.reset();
                } else {
                    response.json().then(data => {
                        if (Object.hasOwnProperty.call(data, 'errors')) {
                            formMessageDiv.textContent = data.errors.map(error => error.message).join(", ");
                        } else {
                            formMessageDiv.textContent = 'Beim Senden der Nachricht ist ein Fehler aufgetreten.';
                        }
                    });
                    formMessageDiv.style.color = 'var(--color-error)';
                    formMessageDiv.classList.remove('success');
                    formMessageDiv.classList.add('error');
                }
            }).catch(error => {
                formMessageDiv.textContent = 'Es gab ein Problem mit der Verbindung. Bitte versuchen Sie es später erneut.';
                formMessageDiv.style.color = 'var(--color-error)';
                formMessageDiv.classList.remove('success');
                formMessageDiv.classList.add('error');
            });
        });
    }

    // --- Application Form Handling ---
    const applicationForm = document.getElementById('application-form');
    const applicationMessageDiv = document.getElementById('application-message');
    const b2bApplicationForm = document.getElementById('b2b-application-form');
    const b2bApplicationMessageDiv = document.getElementById('application-message-status');

    // Funktion zum Hinzufügen der Bewerbungslogik
    const setupApplicationForm = (form, messageDiv) => {
        if (!form || !messageDiv) return;

        // --- Neuer Abschnitt für die Dateianzeige ---
        const resumeInput = form.querySelector('input[type="file"]');
        const fileNameDisplay = form.parentElement.querySelector('.file-name-display');

        if (resumeInput && fileNameDisplay) {
            resumeInput.addEventListener('change', () => {
                if (resumeInput.files.length > 0) {
                    const fileName = resumeInput.files[0].name;
                    fileNameDisplay.textContent = `Ausgewählt: ${fileName}`;
                } else {
                    fileNameDisplay.textContent = '';
                }
            });
        }
        // --- Ende des neuen Abschnitts ---

        form.addEventListener('submit', async function(e) {
            e.preventDefault();

            const nameInput = form.querySelector('input[name="name"]');
            const emailInput = form.querySelector('input[name="email"]');
            const phoneInput = form.querySelector('input[name="phone"]');
            const resumeInput = form.querySelector('input[name="resume"]');
            
            const maxFileSize = 5 * 1024 * 1024; // 5MB in bytes
            const allowedFileTypes = ['application/pdf'];

            // Form Validation
            if (!nameInput.value || !emailInput.value) {
                messageDiv.textContent = 'Bitte füllen Sie Name und E-Mail aus.';
                messageDiv.classList.remove('success');
                messageDiv.classList.add('error', 'visible');
                return;
            }

            const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailPattern.test(emailInput.value)) {
                messageDiv.textContent = 'Bitte geben Sie eine gültige E-Mail-Adresse ein.';
                messageDiv.classList.remove('success');
                messageDiv.classList.add('error', 'visible');
                return;
            }

            // File Validation (only for forms with file input)
            if (resumeInput && resumeInput.files.length === 0) {
                messageDiv.textContent = 'Bitte laden Sie Ihren Lebenslauf hoch.';
                messageDiv.classList.remove('success');
                messageDiv.classList.add('error', 'visible');
                return;
            }
            if (resumeInput) {
                const file = resumeInput.files[0];
                if (file.size > maxFileSize) {
                    messageDiv.textContent = 'Die Datei ist zu groß. Maximale Größe: 5 MB.';
                    messageDiv.classList.remove('success');
                    messageDiv.classList.add('error', 'visible');
                    return;
                }
                if (!allowedFileTypes.includes(file.type)) {
                    messageDiv.textContent = 'Ungültiges Dateiformat. Es werden nur PDF-Dateien akzeptiert.';
                    messageDiv.classList.remove('success');
                    messageDiv.classList.add('error', 'visible');
                    return;
                }
            }


            // Show "Sending..." message
            messageDiv.textContent = 'Sende Bewerbung...';
            messageDiv.classList.remove('success', 'error', 'visually-hidden');
            messageDiv.classList.add('visible');

            // Submit form via Fetch API
            const formData = new FormData(this);
            try {
                const response = await fetch(this.action, {
                    method: 'POST',
                    body: formData
                });

                if (response.ok) {
                    messageDiv.textContent = 'Ihre Bewerbung wurde erfolgreich gesendet!';
                    messageDiv.classList.remove('error');
                    messageDiv.classList.add('success');
                    form.reset();
                    if (fileNameDisplay) {
                        fileNameDisplay.textContent = '';
                    }
                } else {
                    const data = await response.json();
                    if (Object.hasOwnProperty.call(data, 'errors')) {
                        messageDiv.textContent = data.errors.map(error => error.message).join(", ");
                    } else {
                        messageDiv.textContent = 'Beim Senden der Bewerbung ist ein Fehler aufgetreten.';
                    }
                    messageDiv.classList.remove('success');
                    messageDiv.classList.add('error');
                }
            } catch (error) {
                console.error('Error submitting application:', error);
                messageDiv.textContent = 'Es gab ein Problem mit der Verbindung. Bitte versuchen Sie es später erneut.';
                messageDiv.classList.remove('success');
                messageDiv.classList.add('error');
            }
        });
    };
    
    // Anwenden der Logik auf beide Formulare
    setupApplicationForm(applicationForm, applicationMessageDiv);
    setupApplicationForm(b2bApplicationForm, b2bApplicationMessageDiv);

    // --- Intersection Observer for Animations ---
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.1
    };

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('in-view');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    document.querySelectorAll('.animate-on-scroll').forEach(element => {
        observer.observe(element);
    });

    // Handle Hero content on load
    const heroContent = document.querySelector('.hero-content');
    if (heroContent) {
        heroContent.classList.add('is-loaded');
    }

    // Handle career hero content on load
    const careerHeroContent = document.querySelector('.career-hero .container');
    if (careerHeroContent) {
        careerHeroContent.classList.add('animate-on-load');
    }
    
    // --- Akkordeon-Logik für FAQ-Seite ---
    const accordionHeaders = document.querySelectorAll('.accordion-header');
    accordionHeaders.forEach(header => {
        header.addEventListener('click', () => {
            const accordionItem = header.parentElement;
            const accordionContent = accordionItem.querySelector('.accordion-content');
            const isActive = accordionItem.classList.contains('active');

            // Toggle active class on clicked item
            accordionItem.classList.toggle('active');

            // Handle content height for smooth transition
            if (isActive) {
                accordionContent.style.maxHeight = '0';
                accordionContent.style.padding = '0 20px'; // Korrigiert: 0px Padding für geschlossenen Zustand
            } else {
                accordionContent.style.maxHeight = accordionContent.scrollHeight + 'px';
                accordionContent.style.padding = '15px 20px 24px 56px'; // Korrigiert: korrekte Padding-Werte
            }

            // Close other open items
            document.querySelectorAll('.accordion-item.active').forEach(item => {
                if (item !== accordionItem) {
                    item.classList.remove('active');
                    item.querySelector('.accordion-content').style.maxHeight = '0';
                    item.querySelector('.accordion-content').style.padding = '0 20px'; // Korrigiert
                }
            });
        });
    });

    // --- Sticky Navbar on Scroll ---
    const header = document.querySelector('.header');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('header-scrolled');
        } else {
            header.classList.remove('header-scrolled');
        }
    });
});