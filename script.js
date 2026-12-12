// ==========================================
// 1. THREE.JS SUBTLE GOLDEN GEOMETRY & NODES
// ==========================================
const canvas = document.getElementById('bg-canvas');
const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
    60,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
);
camera.position.z = 28;

const renderer = new THREE.WebGLRenderer({
    canvas: canvas,
    alpha: true,
    antialias: true
});
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

// Central Wireframe Icosahedron (Represents Backend Systems & Nodes)
const icoGeometry = new THREE.IcosahedronGeometry(9, 1);
const icoMaterial = new THREE.MeshBasicMaterial({
    color: 0xD4AF37,
    wireframe: true,
    transparent: true,
    opacity: 0.12
});
const icosahedron = new THREE.Mesh(icoGeometry, icoMaterial);
icosahedron.position.set(7, 0, -4);
scene.add(icosahedron);

// Inner Core Geometry
const coreGeometry = new THREE.OctahedronGeometry(4.5, 0);
const coreMaterial = new THREE.MeshBasicMaterial({
    color: 0xF3E5AB,
    wireframe: true,
    transparent: true,
    opacity: 0.08
});
const innerCore = new THREE.Mesh(coreGeometry, coreMaterial);
icosahedron.add(innerCore);

// Ambient Floating Gold Particles
const isMobile = window.innerWidth < 700;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const particleCount = isMobile ? 70 : 160;
const particleGeometry = new THREE.BufferGeometry();
const positions = new Float32Array(particleCount * 3);

for (let i = 0; i < particleCount * 3; i++) {
    positions[i] = (Math.random() - 0.5) * 65;
}

particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

const particleMaterial = new THREE.PointsMaterial({
    color: 0xD4AF37,
    size: 0.16,
    transparent: true,
    opacity: 0.55
});

const particles = new THREE.Points(particleGeometry, particleMaterial);
scene.add(particles);

// Mouse Parallax Tracking
let mouseX = 0;
let mouseY = 0;
let targetX = 0;
let targetY = 0;

window.addEventListener('mousemove', (event) => {
    mouseX = (event.clientX / window.innerWidth) - 0.5;
    mouseY = (event.clientY / window.innerHeight) - 0.5;
});

// Animation Loop
const clock = new THREE.Clock();

let running = true;
document.addEventListener('visibilitychange', () => {
    running = !document.hidden;
    if (running) animateThree();
});

function animateThree() {
    if (!running) return;
    requestAnimationFrame(animateThree);
    const elapsedTime = reduceMotion ? 0 : clock.getElapsedTime();

    // Smooth continuous rotation
    icosahedron.rotation.y = elapsedTime * 0.12;
    icosahedron.rotation.x = elapsedTime * 0.06;
    innerCore.rotation.y = -elapsedTime * 0.25;

    // Subtle particle drift
    particles.rotation.y = elapsedTime * 0.03;

    // Ease camera toward mouse pointer
    targetX = reduceMotion ? 0 : mouseX * 3;
    targetY = reduceMotion ? 0 : -mouseY * 3;
    camera.position.x += (targetX - camera.position.x) * 0.04;
    camera.position.y += (targetY - camera.position.y) * 0.04;
    camera.lookAt(scene.position);

    renderer.render(scene, camera);
}

animateThree();

// Responsive Resize Handler
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

// ==========================================
// 2. GSAP CHOREOGRAPHY & SCROLL ANIMATIONS
// ==========================================
gsap.registerPlugin(ScrollTrigger);

// Mobile menu
const navToggle = document.querySelector('.nav-toggle');
const navLinks = document.getElementById('nav-links');
navToggle.addEventListener('click', () => {
    const open = navLinks.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', String(open));
});
navLinks.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => {
    navLinks.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
}));

if (reduceMotion) {
    gsap.set('.hero-anim, .reveal', { clearProps: 'all' });
} else {

// Initial Hero Stagger
gsap.from('.hero-anim', {
    y: 28,
    opacity: 0,
    duration: 0.9,
    stagger: 0.14,
    ease: 'power3.out',
    clearProps: 'transform'
});

// Scroll-Triggered Section Reveals
gsap.utils.toArray('.reveal').forEach((element) => {
    gsap.from(element, {
        scrollTrigger: {
            trigger: element,
            start: 'top 86%',
            toggleActions: 'play none none none'
        },
        y: 32,
        opacity: 0,
        duration: 0.8,
        ease: 'power2.out',
        clearProps: 'transform'
    });
});

// Subtle 3D Geometry Shift on Scroll
gsap.to(icosahedron.position, {
    scrollTrigger: {
        trigger: 'body',
        start: 'top top',
        end: 'bottom bottom',
        scrub: 1.5
    },
    x: -6,
    y: -3,
    z: -8
});
}
