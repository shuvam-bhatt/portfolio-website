(function () {
    'use strict';

    // ─── Boot Sequence ────────────────────────────────
    const bootScreen = document.getElementById('boot-screen');
    const bootBar = document.getElementById('boot-progress');
    const terminal = document.getElementById('terminal');

    let bootProgress = 0;
    const bootInterval = setInterval(() => {
        bootProgress += Math.random() * 8 + 2;
        if (bootProgress >= 100) bootProgress = 100;
        bootBar.style.width = bootProgress + '%';
        if (bootProgress >= 100) {
            clearInterval(bootInterval);
            setTimeout(() => {
                bootScreen.classList.add('done');
                terminal.classList.remove('hidden');
                terminal.classList.add('visible');
                setTimeout(() => {
                    bootScreen.style.display = 'none';
                    startTypingSequence();
                }, 600);
            }, 400);
        }
    }, 80);

    // ─── Typing Animation ─────────────────────────────
    function typeCommand(el) {
        return new Promise((resolve) => {
            const text = el.getAttribute('data-cmd');
            if (!text) { resolve(); return; }
            el.classList.add('typing');
            let i = 0;
            const speed = 35 + Math.random() * 25;
            function tick() {
                if (i <= text.length) {
                    el.textContent = text.slice(0, i);
                    // Grow width to fit
                    el.style.maxWidth = (i * 0.65) + 'em';
                    i++;
                    setTimeout(tick, speed);
                } else {
                    el.classList.remove('typing');
                    el.classList.add('done');
                    el.style.maxWidth = 'none';
                    resolve();
                }
            }
            tick();
        });
    }

    function showBlock(section) {
        const blocks = section.querySelectorAll('.fade-up');
        blocks.forEach((b) => b.classList.add('show'));
    }

    async function startTypingSequence() {
        const sections = document.querySelectorAll('.sec');

        for (const sec of sections) {
            const cmd = sec.querySelector('.cmd');
            await sleep(300);

            if (cmd) await typeCommand(cmd);
            await sleep(200);
            showBlock(sec);
            await sleep(600);
        }
    }

    function sleep(ms) {
        return new Promise((r) => setTimeout(r, ms));
    }

    // ─── Live Uptime Counter ──────────────────────────
    const uptimeEl = document.getElementById('uptime');
    if (uptimeEl) {
        // Start from the initial value and count up
        let baseHours = 14208;
        let baseMins = 45;
        setInterval(() => {
            baseMins++;
            if (baseMins >= 60) { baseMins = 0; baseHours++; }
            uptimeEl.textContent =
                baseHours.toLocaleString() + ' hours, ' + baseMins + ' mins';
        }, 60000);
    }

    // ─── Contact Form (Web3Forms) ───────────────────────
    const contactForm = document.getElementById('contact-form');
    const sendBtn = document.getElementById('send-btn');

    if (contactForm) {
        contactForm.addEventListener('submit', function (e) {
            e.preventDefault();

            sendBtn.textContent = '[ TRANSMITTING... ]';
            sendBtn.disabled = true;

            const existingMsg = contactForm.parentNode.querySelector('.transmission-status');
            if (existingMsg) existingMsg.remove();

            // Collect form data as JSON for Web3Forms
            const formData = new FormData(contactForm);
            const jsonData = {};
            formData.forEach((value, key) => { jsonData[key] = value; });

            fetch('https://api.web3forms.com/submit', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify(jsonData)
            })
                .then(response => response.json())
                .then(data => {
                    if (data.success) {
                        sendBtn.textContent = '[ TRANSMITTED ]';
                        sendBtn.classList.add('sent');

                        const output = document.createElement('div');
                        output.className = 'transmission-status flicker';
                        output.style.color = 'var(--green)';
                        output.style.marginTop = '0.75rem';
                        output.style.fontSize = '0.85rem';
                        output.textContent = '[+] Transmission routed to inbox.';
                        contactForm.parentNode.appendChild(output);

                        contactForm.reset();
                        setTimeout(() => {
                            sendBtn.textContent = '[ TRANSMIT ]';
                            sendBtn.disabled = false;
                            sendBtn.classList.remove('sent');
                        }, 5000);
                    } else {
                        throw new Error(data.message || 'Submission failed');
                    }
                })
                .catch(error => {
                    console.warn('Form submission error:', error);
                    sendBtn.textContent = '[ FAILED ]';

                    const output = document.createElement('div');
                    output.className = 'transmission-status';
                    output.style.color = 'var(--red)';
                    output.style.marginTop = '0.75rem';
                    output.style.fontSize = '0.85rem';
                    output.innerHTML = '[!] Delivery network error. Direct email link: <a href="mailto:shuvambhattsb2021@gmail.com" style="color:var(--blue);text-decoration:underline;">shuvambhattsb2021@gmail.com</a>';
                    contactForm.parentNode.appendChild(output);

                    setTimeout(() => {
                        sendBtn.textContent = '[ TRANSMIT ]';
                        sendBtn.disabled = false;
                    }, 5000);
                });
        });
    }

    // ─── Intersection Observer for re-visits ──────────
    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    const blocks = entry.target.querySelectorAll('.fade-up');
                    blocks.forEach((b) => b.classList.add('show'));
                }
            });
        },
        { threshold: 0.1 }
    );
    document.querySelectorAll('.sec').forEach((s) => observer.observe(s));
})();
