// 1. Hamburger Menu Toggle & Footer Year
const hamburgerIcon = document.querySelector(".hamburger-icon");
const menuLinks = document.querySelector(".menu-links");
const year = document.querySelector("#year");

if (year) {
  year.textContent = new Date().getFullYear();
}

if (hamburgerIcon && menuLinks) {
  hamburgerIcon.addEventListener("click", () => {
    const isOpen = menuLinks.classList.toggle("open");
    hamburgerIcon.classList.toggle("open", isOpen);
    hamburgerIcon.setAttribute("aria-expanded", String(isOpen));
  });

  menuLinks.addEventListener("click", (event) => {
    if (event.target instanceof HTMLAnchorElement) {
      menuLinks.classList.remove("open");
      hamburgerIcon.classList.remove("open");
      hamburgerIcon.setAttribute("aria-expanded", "false");
    }
  });
}

// 2. Lenis Smooth Scroll
let lenis;
if (typeof Lenis !== "undefined") {
  lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // easeOutQuart
    direction: "vertical",
    gestureDirection: "vertical",
    smooth: true,
    mouseMultiplier: 1,
    smoothTouch: false,
    touchMultiplier: 2,
    infinite: false,
  });

  function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
  }
  requestAnimationFrame(raf);

  // Smooth scroll to anchor links
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", function (e) {
      e.preventDefault();
      const targetId = this.getAttribute("href");
      if (targetId === "#") return;
      const targetElement = document.querySelector(targetId);
      if (targetElement) {
        lenis.scrollTo(targetElement);
      }
    });
  });
}

// 3. Three.js 3D Background Scene
if (typeof THREE !== "undefined") {
  const canvas = document.querySelector("#bg-3d");
  if (canvas) {
    const scene = new THREE.Scene();
    
    // Camera Setup
    const camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    camera.position.z = 30;

    // Renderer Setup
    const renderer = new THREE.WebGLRenderer({
      canvas: canvas,
      alpha: true,
      antialias: true,
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // Particle Starfield Setup
    const particlesCount = 1500;
    const positions = new Float32Array(particlesCount * 3);
    const colors = new Float32Array(particlesCount * 3);
    
    // Color palette: Cyan and Electric Purple
    const colorCyan = new THREE.Color("#00f2fe");
    const colorPurple = new THREE.Color("#7f00ff");

    for (let i = 0; i < particlesCount * 3; i += 3) {
      positions[i] = (Math.random() - 0.5) * 80;
      positions[i + 1] = (Math.random() - 0.5) * 80;
      positions[i + 2] = (Math.random() - 0.5) * 80;

      const mixedColor = Math.random() > 0.5 ? colorCyan : colorPurple;
      colors[i] = mixedColor.r;
      colors[i + 1] = mixedColor.g;
      colors[i + 2] = mixedColor.b;
    }

    const particlesGeometry = new THREE.BufferGeometry();
    particlesGeometry.setAttribute(
      "position",
      new THREE.BufferAttribute(positions, 3)
    );
    particlesGeometry.setAttribute(
      "color",
      new THREE.BufferAttribute(colors, 3)
    );

    const particlesMaterial = new THREE.PointsMaterial({
      size: 0.12,
      vertexColors: true,
      transparent: true,
      opacity: 0.5,
      blending: THREE.AdditiveBlending,
    });

    const starfield = new THREE.Points(particlesGeometry, particlesMaterial);
    scene.add(starfield);

    // Floating 3D Wireframe Meshes
    const shapes = [];
    const geometryTorus = new THREE.TorusGeometry(3.5, 0.9, 12, 48);
    const geometryOctahedron = new THREE.OctahedronGeometry(2.8, 0);
    const geometryIcosahedron = new THREE.IcosahedronGeometry(2.2, 0);

    const materialTorus = new THREE.MeshBasicMaterial({
      color: 0x7f00ff,
      wireframe: true,
      transparent: true,
      opacity: 0.1,
    });
    const materialOcta = new THREE.MeshBasicMaterial({
      color: 0x00f2fe,
      wireframe: true,
      transparent: true,
      opacity: 0.12,
    });
    const materialIcosa = new THREE.MeshBasicMaterial({
      color: 0x4facfe,
      wireframe: true,
      transparent: true,
      opacity: 0.12,
    });

    const meshTorus = new THREE.Mesh(geometryTorus, materialTorus);
    const meshOcta = new THREE.Mesh(geometryOctahedron, materialOcta);
    const meshIcosa = new THREE.Mesh(geometryIcosahedron, materialIcosa);

    // Positions of floating objects
    meshTorus.position.set(-18, 10, -15);
    meshOcta.position.set(18, -8, -12);
    meshIcosa.position.set(-12, -14, -14);

    scene.add(meshTorus);
    scene.add(meshOcta);
    scene.add(meshIcosa);

    shapes.push(
      { mesh: meshTorus, rotX: 0.002, rotY: 0.003, yBase: 10 },
      { mesh: meshOcta, rotX: 0.003, rotY: 0.001, yBase: -8 },
      { mesh: meshIcosa, rotX: 0.002, rotY: 0.004, yBase: -14 }
    );

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);

    // Mouse Coordinates
    let mouseX = 0;
    let mouseY = 0;
    window.addEventListener("mousemove", (event) => {
      mouseX = (event.clientX / window.innerWidth) - 0.5;
      mouseY = (event.clientY / window.innerHeight) - 0.5;
    });

    // Handle Window Resizing
    window.addEventListener("resize", () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    });

    // Animation Tick
    const clock = new THREE.Clock();
    const animate = () => {
      requestAnimationFrame(animate);
      const elapsedTime = clock.getElapsedTime();

      // Rotate background stars slowly
      starfield.rotation.y = elapsedTime * 0.015;
      starfield.rotation.x = elapsedTime * 0.005;

      // Rotate shapes & bounce float
      shapes.forEach((item) => {
        item.mesh.rotation.x += item.rotX;
        item.mesh.rotation.y += item.rotY;
        item.mesh.position.y = item.yBase + Math.sin(elapsedTime * 1.2) * 1.5;
      });

      // Interpolate camera to mouse position (3D Parallax effect)
      camera.position.x += (mouseX * 10 - camera.position.x) * 0.05;
      camera.position.y += (-mouseY * 10 - camera.position.y) * 0.05;
      camera.lookAt(scene.position);

      // Interpolate background orientation to scroll
      const scrollProgress = window.scrollY || window.pageYOffset || 0;
      scene.rotation.y = scrollProgress * 0.0004;
      scene.rotation.x = scrollProgress * 0.0001;

      renderer.render(scene, camera);
    };

    animate();
  }
}

// 4. Interactive 3D Card Tilt Effect with Sheen Glow
const initCardTilt = () => {
  const cards = document.querySelectorAll(".details-container");
  if (cards.length === 0) return;

  cards.forEach((card) => {
    // Generate sheen overlay dynamically
    let sheen = card.querySelector(".card-sheen");
    if (!sheen) {
      sheen = document.createElement("div");
      sheen.className = "card-sheen";
      card.appendChild(sheen);
    }

    card.addEventListener("mousemove", (event) => {
      const rect = card.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;

      const centerX = rect.width / 2;
      const centerY = rect.height / 2;

      // Calculate tilt angles (max 10 degrees)
      const rotateX = ((centerY - y) / centerY) * 10;
      const rotateY = ((x - centerX) / centerX) * 10;

      card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.03, 1.03, 1.03)`;
      
      // Move radial gradient sheen glow according to mouse
      sheen.style.background = `radial-gradient(circle at ${x}px ${y}px, rgba(0, 242, 254, 0.15) 0%, rgba(255, 255, 255, 0) 70%)`;
    });

    card.addEventListener("mouseleave", () => {
      card.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`;
      sheen.style.background = "none";
    });
  });
};

// 5. Typewriter Effect
const initTypewriter = () => {
  const typewriterSpan = document.querySelector("#typewriter");
  if (!typewriterSpan) return;

  const words = [
    "AI & ML Engineer",
    "Software Developer",
    "Full Stack Developer",
    "AI/ML Graduate",
    "Full-Stack AI Builder"
  ];
  let wordIndex = 0;
  let charIndex = 0;
  let isDeleting = false;
  let typeSpeed = 100;

  function type() {
    const currentWord = words[wordIndex];
    if (isDeleting) {
      typewriterSpan.textContent = currentWord.substring(0, charIndex - 1);
      charIndex--;
      typeSpeed = 40; // Speed up when deleting
    } else {
      typewriterSpan.textContent = currentWord.substring(0, charIndex + 1);
      charIndex++;
      typeSpeed = 80;
    }

    if (!isDeleting && charIndex === currentWord.length) {
      typeSpeed = 2000; // Pause when word is completely typed
      isDeleting = true;
    } else if (isDeleting && charIndex === 0) {
      isDeleting = false;
      wordIndex = (wordIndex + 1) % words.length;
      typeSpeed = 400; // Pause before starting to type next word
    }

    setTimeout(type, typeSpeed);
  }

  // Start typewriter animation
  setTimeout(type, 1000);
};

document.addEventListener("DOMContentLoaded", () => {
  initCardTilt();
  initTypewriter();
});
