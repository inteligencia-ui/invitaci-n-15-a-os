// Funciones principales del sitio

// Variables globales
let countdownInterval;
let isMusicPlaying = false;
let backgroundMusic;
let celebrationSound;

// Inicialización cuando el DOM está cargado
document.addEventListener('DOMContentLoaded', function() {
    initParticles();
    initCountdown();
    initScrollAnimations();
    initForm();
    initAudio(); // Ahora initAudio intenta reproducir automáticamente
});

// 1. Sistema de Partículas
function initParticles() {
    const particlesContainer = document.getElementById('particles');
    const particleCount = 50;
    
    for (let i = 0; i < particleCount; i++) {
        createParticle(particlesContainer);
    }
}

function createParticle(container) {
    const particle = document.createElement('div');
    particle.className = 'particle';
    particle.style.left = Math.random() * 100 + '%';
    particle.style.top = Math.random() * 100 + '%';
    const size = Math.random() * 4 + 2;
    particle.style.width = size + 'px';
    particle.style.height = size + 'px';
    particle.style.animationDelay = Math.random() * 6 + 's';
    particle.style.animationDuration = (Math.random() * 3 + 4) + 's';
    container.appendChild(particle);
    
    setTimeout(() => {
        if (particle.parentNode) {
            particle.parentNode.removeChild(particle);
            createParticle(container);
        }
    }, 8000);
}

// 2. Cuenta Regresiva
function initCountdown() {
    const eventDate = new Date('2025-11-22T17:00:00').getTime();
    
    function updateCountdown() {
        const now = new Date().getTime();
        const distance = eventDate - now;
        
        if (distance < 0) {
            document.getElementById('countdown').innerHTML = '<h3>¡La celebración ha comenzado!</h3>';
            clearInterval(countdownInterval);
            return;
        }
        
        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);
        
        animateNumber('days', days);
        animateNumber('hours', hours);
        animateNumber('minutes', minutes);
        animateNumber('seconds', seconds);
    }
    
    updateCountdown();
    countdownInterval = setInterval(updateCountdown, 1000);
}

function animateNumber(elementId, newValue) {
    const element = document.getElementById(elementId);
    const currentValue = parseInt(element.textContent) || 0;
    
    if (currentValue !== newValue) {
        element.style.transform = 'scale(1.2)';
        element.style.color = '#FFF';
        
        setTimeout(() => {
            element.textContent = newValue.toString().padStart(2, '0');
            element.style.transform = 'scale(1)';
            element.style.color = '';
        }, 150);
    }
}

// 3. Animaciones de Scroll
function initScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                
                if (entry.target.classList.contains('event-info')) {
                    animateDetailCards();
                }
            }
        });
    }, observerOptions);
    
    document.querySelectorAll('.fade-in').forEach(el => {
        observer.observe(el);
    });
}

function animateDetailCards() {
    const cards = document.querySelectorAll('.detail-card');
    cards.forEach((card, index) => {
        setTimeout(() => {
            card.style.transform = 'translateY(0)';
            card.style.opacity = '1';
        }, index * 200);
    });
}

// 4. Funcionalidad del Formulario
function initForm() {
    const form = document.getElementById('rsvpForm');
    const confirmationMessage = document.getElementById('confirmationMessage');
    
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const name = document.getElementById('name').value;
        const guestsSelect = document.getElementById('guests');
        const guestsValue = guestsSelect.value;
        const guestsText = guestsSelect.options[guestsSelect.selectedIndex].text;
        
        const confirmationSelect = document.getElementById('confirmation');
        const confirmation = confirmationSelect.value;
        const message = document.getElementById('message').value;
        
        if (!name || !guestsValue || !confirmation) {
            showNotification('Por favor completa todos los campos requeridos', 'error');
            return;
        }
        
        const submitBtn = form.querySelector('.submit-btn');
        const originalText = submitBtn.innerHTML;
        
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Enviando...';
        submitBtn.disabled = true;
        
        setTimeout(() => {
            const phoneNumber = '584245622216';
            let waMessage = '';

            if (confirmation === 'si') {
                waMessage = `¡Hola Julianny! 👋 \n\nQuiero confirmar mi asistencia a tus Quince Años. 🥳\n\n*Nombre:* ${name}\n*Acompañantes:* ${guestsText}\n*Mensaje:* ${message || '¡No puedo esperar a celebrar contigo!'}`;
            } else {
                waMessage = `Hola Julianny. \n\nLamentablemente no podré asistir a tus Quince Años. 😔\n\n*Nombre:* ${name}\n*Mensaje:* ${message || 'Te envío mis mejores deseos.'}`;
            }
            
            const encodedMessage = encodeURIComponent(waMessage);
            const whatsappURL = `https://wa.me/${phoneNumber}?text=${encodedMessage}`;
            
            window.open(whatsappURL, '_blank');
            
            confirmationMessage.style.display = 'block';
            
            const messageTitle = confirmationMessage.querySelector('h3');
            const messageText = confirmationMessage.querySelector('p');
            
            if (confirmation === 'si') {
                messageTitle.innerHTML = '<i class="fas fa-check-circle"></i> ¡Confirmación Enviada!';
                messageText.textContent = `Gracias ${name}, tu mensaje se está abriendo en WhatsApp. ¡Te esperamos!`;
                confirmationMessage.style.background = 'linear-gradient(135deg, #4CAF50, #45a049)';
                
                createCelebrationEffect();
                playCelebrationSound();

            } else {
                messageTitle.innerHTML = '<i class="fas fa-heart"></i> Gracias por tu Respuesta';
                messageText.textContent = `Gracias ${name} por hacernos saber. Tu mensaje se está abriendo en WhatsApp.`;
                confirmationMessage.style.background = 'linear-gradient(135deg, #FF6B6B, #ee5a52)';
            }
            
            form.reset();
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
            
            confirmationMessage.scrollIntoView({ behavior: 'smooth', block: 'center' });
            
        }, 1000);
    });
}

// Funciones de apoyo al formulario
function showNotification(message, type) {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'error' ? '#f44336' : '#4CAF50'};
        color: white;
        padding: 1rem 2rem;
        border-radius: 10px;
        z-index: 1000;
        animation: slideInRight 0.3s ease-out;
    `;
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease-out';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 3000);
}

function createCelebrationEffect() {
    const colors = ['#D4AF37', '#F8E8E8', '#FFF8F0', '#FFB6C1'];
    for (let i = 0; i < 50; i++) {
        setTimeout(() => {
            createConfetti(colors[Math.floor(Math.random() * colors.length)]);
        }, i * 50);
    }
}

function createConfetti(color) {
    const confetti = document.createElement('div');
    confetti.style.cssText = `
        position: fixed;
        width: 10px;
        height: 10px;
        background: ${color};
        top: -10px;
        left: ${Math.random() * 100}%;
        z-index: 1000;
        animation: confetti-fall 3s linear forwards;
        border-radius: 50%;
    `;
    document.body.appendChild(confetti);
    
    setTimeout(() => {
        if (confetti.parentNode) {
            confetti.parentNode.removeChild(confetti);
        }
    }, 3000);
}

// 5. Funciones de Audio
function initAudio() {
    backgroundMusic = document.getElementById('backgroundMusic');
    const musicBtn = document.getElementById('musicToggle');
    
    try {
        celebrationSound = new Audio('celebration-sound.mp3');
    } catch (error) {
        console.log('No se pudo cargar el sonido de celebración');
    }
    
    backgroundMusic.volume = 0.3;
    if (celebrationSound) {
        celebrationSound.volume = 0.5;
    }

    // --- LÓGICA DE REPRODUCCIÓN AUTOMÁTICA ---
    // Intenta reproducir al cargar. Si el navegador lo bloquea, el usuario debe hacer clic.
    backgroundMusic.play()
        .then(() => {
            // Éxito: La reproducción automática fue permitida
            isMusicPlaying = true;
            musicBtn.classList.add('playing');
            musicBtn.innerHTML = '<i class="fas fa-pause"></i>';
        })
        .catch(e => {
            // Error: La reproducción automática fue bloqueada
            isMusicPlaying = false;
            musicBtn.classList.remove('playing');
            musicBtn.innerHTML = '<i class="fas fa-music"></i>';
            console.log('Reproducción automática bloqueada. El usuario debe interactuar para iniciar la música.');

            // Añade un listener para intentar reproducir con la primera interacción del usuario
            document.addEventListener('click', attemptAutoPlay, { once: true });
        });
}

// Función auxiliar para intentar reproducir en el primer click si falló el autoplay
function attemptAutoPlay() {
    const musicBtn = document.getElementById('musicToggle');
    if (!isMusicPlaying) {
        backgroundMusic.play().then(() => {
            isMusicPlaying = true;
            musicBtn.classList.add('playing');
            musicBtn.innerHTML = '<i class="fas fa-pause"></i>';
            console.log("Música iniciada tras la primera interacción del usuario.");
        }).catch(e => {
            console.log("Fallo al iniciar la música incluso después de la interacción.");
        });
    }
}

function toggleMusic() {
    const musicBtn = document.getElementById('musicToggle');
    
    if (isMusicPlaying) {
        backgroundMusic.pause();
        musicBtn.classList.remove('playing');
        musicBtn.innerHTML = '<i class="fas fa-music"></i>';
        isMusicPlaying = false;
    } else {
        backgroundMusic.play().catch(e => {
            console.log('No se pudo reproducir la música:', e);
        });
        musicBtn.classList.add('playing');
        musicBtn.innerHTML = '<i class="fas fa-pause"></i>';
        isMusicPlaying = true;
    }
}

function playCelebrationSound() {
    if (celebrationSound && isMusicPlaying) {
        celebrationSound.play().catch(e => {
            console.log('No se pudo reproducir el sonido de celebración:', e);
        });
    }
}

// 6. Efectos Adicionales
window.addEventListener('scroll', function() {
    const scrolled = window.pageYOffset;
    const parallax = document.querySelector('.hero');
    if (parallax) {
        parallax.style.transform = `translateY(${scrolled * 0.2}px)`; 
    }
});

function typeWriter(element, text, speed = 100) {
    let i = 0;
    element.innerHTML = '';
    function type() {
        if (i < text.length) {
            element.innerHTML += text.charAt(i);
            i++;
            setTimeout(type, speed);
        }
    }
    type();
}

setTimeout(() => {
    const title = document.querySelector('.hero-title');
    if (title) {
        const originalText = title.textContent;
        typeWriter(title, originalText, 150);
    }
}, 2000);

document.addEventListener('focus', function(e) {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
        document.querySelector('meta[name=viewport]').setAttribute('content', 
            'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no');
    }
}, true);

document.addEventListener('blur', function(e) {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
        setTimeout(() => {
            document.querySelector('meta[name=viewport]').setAttribute('content', 
                'width=device-width, initial-scale=1');
        }, 100);
    }
}, true);

const additionalStyles = `
    @keyframes slideInRight {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    
    @keyframes slideOutRight {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
    
    @keyframes confetti-fall {
        to {
            transform: translateY(100vh) rotate(360deg);
            opacity: 0;
        }
    }
    
    .detail-card {
        transition: all 0.6s ease-out;
    }
    
    .hero {
        transition: transform 0.1s ease-out;
    }
`;

const styleSheet = document.createElement('style');
styleSheet.textContent = additionalStyles;
document.head.appendChild(styleSheet);