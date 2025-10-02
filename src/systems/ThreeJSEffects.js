// ThreeJSEffects.js - 3D transformation and death effects using Three.js

// Three.js 3D transformation effect (positioned at Boss location)
export function create3DTransformationEffect(bossX, bossY) {
    // Convert boss canvas coordinates to screen coordinates
    const canvas = document.getElementById('gameCanvas');
    const rect = canvas.getBoundingClientRect();
    const screenX = rect.left + (bossX / 800) * rect.width;
    const screenY = rect.top + (bossY / 400) * rect.height;

    // Create a temporary div for the 3D effect centered on boss
    const effectDiv = document.createElement('div');
    effectDiv.style.position = 'fixed';
    effectDiv.style.left = (screenX - 200) + 'px';
    effectDiv.style.top = (screenY - 200) + 'px';
    effectDiv.style.width = '400px';
    effectDiv.style.height = '400px';
    effectDiv.style.pointerEvents = 'none';
    effectDiv.style.zIndex = '1000';
    document.body.appendChild(effectDiv);

    // Initialize Three.js with smaller viewport
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, 1, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ alpha: true });
    renderer.setSize(400, 400);
    effectDiv.appendChild(renderer.domElement);

    // Create particle system and cubes for transformation effect
    const particles = [];
    const cubes = [];

    // Create rotating cubes
    const cubeGeometry = new THREE.BoxGeometry(1, 1, 1);
    const cubeMaterial = new THREE.MeshBasicMaterial({
        color: 0xff00ff,
        wireframe: true,
        opacity: 0.8,
        transparent: true
    });

    for (let i = 0; i < 8; i++) {
        const cube = new THREE.Mesh(cubeGeometry, cubeMaterial.clone());
        const angle = (i / 8) * Math.PI * 2;
        cube.position.x = Math.cos(angle) * 3;
        cube.position.z = Math.sin(angle) * 3;
        cube.rotation.x = Math.random() * Math.PI;
        cube.rotation.y = Math.random() * Math.PI;
        scene.add(cube);
        cubes.push(cube);
    }

    // Create particle effect
    const particleGeometry = new THREE.SphereGeometry(0.1, 4, 4);
    const particleMaterial = new THREE.MeshBasicMaterial({
        color: 0xFF00FF,
        transparent: true,
        opacity: 1
    });

    for (let i = 0; i < 50; i++) {
        const particle = new THREE.Mesh(particleGeometry, particleMaterial.clone());
        particle.position.x = (Math.random() - 0.5) * 2;
        particle.position.y = (Math.random() - 0.5) * 2;
        particle.position.z = (Math.random() - 0.5) * 2;
        particle.velocity = new THREE.Vector3(
            (Math.random() - 0.5) * 0.2,
            (Math.random() - 0.5) * 0.2,
            (Math.random() - 0.5) * 0.2
        );
        scene.add(particle);
        particles.push(particle);
    }

    camera.position.z = 10;

    // Animation variables
    let animationTime = 0;
    const maxAnimationTime = 3240; // Match transformation duration (27 frames * 0.12s)

    // Animate the effect
    function animate() {
        animationTime += 16; // Approximate 60fps

        if (animationTime >= maxAnimationTime) {
            // Clean up
            effectDiv.remove();
            return;
        }

        requestAnimationFrame(animate);

        const progress = animationTime / maxAnimationTime;

        // Rotate and expand cubes
        cubes.forEach((cube, i) => {
            cube.rotation.x += 0.05;
            cube.rotation.y += 0.05;
            const angle = (i / 8) * Math.PI * 2 + animationTime * 0.001;
            const radius = 3 + progress * 5;
            cube.position.x = Math.cos(angle) * radius;
            cube.position.z = Math.sin(angle) * radius;
            cube.material.opacity = Math.max(0, 1 - progress);
        });

        // Move and fade particles
        particles.forEach(particle => {
            particle.position.add(particle.velocity);
            particle.material.opacity = Math.max(0, 1 - progress);
            particle.scale.setScalar(1 + progress * 2);
        });

        // Rotate camera slightly for dynamic effect
        camera.position.x = Math.sin(animationTime * 0.001) * 2;
        camera.position.y = Math.cos(animationTime * 0.001) * 1;

        renderer.render(scene, camera);
    }

    animate();
}

// 3D死亡特效函數
export function create3DDeathEffect(bossX, bossY) {
    // Convert boss canvas coordinates to screen coordinates
    const canvas = document.getElementById('gameCanvas');
    const rect = canvas.getBoundingClientRect();
    const screenX = rect.left + (bossX / 800) * rect.width;
    const screenY = rect.top + (bossY / 400) * rect.height;

    // Create a temporary div for the 3D effect centered on boss
    const effectDiv = document.createElement('div');
    effectDiv.style.position = 'fixed';
    effectDiv.style.left = (screenX - 250) + 'px';
    effectDiv.style.top = (screenY - 250) + 'px';
    effectDiv.style.width = '500px';
    effectDiv.style.height = '500px';
    effectDiv.style.pointerEvents = 'none';
    effectDiv.style.zIndex = '1000';
    document.body.appendChild(effectDiv);

    // Initialize Three.js with larger viewport for death effect
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, 1, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ alpha: true });
    renderer.setSize(500, 500);
    effectDiv.appendChild(renderer.domElement);

    // Create explosion particles
    const particles = [];
    const fragments = [];

    // Create fragmenting cubes (Boss breaking apart)
    const fragmentGeometry = new THREE.BoxGeometry(0.5, 0.5, 0.5);

    for (let i = 0; i < 20; i++) {
        const fragmentMaterial = new THREE.MeshBasicMaterial({
            color: Math.random() > 0.5 ? 0xff0000 : 0x8b0000,
            transparent: true,
            opacity: 1
        });
        const fragment = new THREE.Mesh(fragmentGeometry, fragmentMaterial);
        fragment.position.x = (Math.random() - 0.5) * 2;
        fragment.position.y = (Math.random() - 0.5) * 2;
        fragment.position.z = (Math.random() - 0.5) * 2;
        fragment.velocity = new THREE.Vector3(
            (Math.random() - 0.5) * 0.5,
            Math.random() * 0.3 + 0.1,
            (Math.random() - 0.5) * 0.5
        );
        fragment.rotationSpeed = new THREE.Vector3(
            Math.random() * 0.2,
            Math.random() * 0.2,
            Math.random() * 0.2
        );
        scene.add(fragment);
        fragments.push(fragment);
    }

    // Create explosion particles
    const particleGeometry = new THREE.SphereGeometry(0.05, 4, 4);

    for (let i = 0; i < 100; i++) {
        const particleMaterial = new THREE.MeshBasicMaterial({
            color: Math.random() > 0.7 ? 0xffff00 : (Math.random() > 0.5 ? 0xff6600 : 0xff0000),
            transparent: true,
            opacity: 1
        });
        const particle = new THREE.Mesh(particleGeometry, particleMaterial);
        const angle = Math.random() * Math.PI * 2;
        const radius = Math.random() * 0.5;
        particle.position.x = Math.cos(angle) * radius;
        particle.position.y = 0;
        particle.position.z = Math.sin(angle) * radius;
        particle.velocity = new THREE.Vector3(
            (Math.random() - 0.5) * 0.8,
            Math.random() * 0.5 + 0.2,
            (Math.random() - 0.5) * 0.8
        );
        scene.add(particle);
        particles.push(particle);
    }

    // Create energy ring effect
    const ringGeometry = new THREE.TorusGeometry(2, 0.2, 8, 32);
    const ringMaterial = new THREE.MeshBasicMaterial({
        color: 0xff00ff,
        wireframe: true,
        transparent: true,
        opacity: 1
    });
    const ring = new THREE.Mesh(ringGeometry, ringMaterial);
    ring.rotation.x = Math.PI / 2;
    scene.add(ring);

    camera.position.z = 12;
    camera.position.y = 3;
    camera.lookAt(0, 0, 0);

    // Animation variables
    let animationTime = 0;
    const maxAnimationTime = 3000; // 3 seconds for death effect

    // Animate the death effect
    function animateDeath() {
        animationTime += 16; // Approximate 60fps

        if (animationTime >= maxAnimationTime) {
            // Clean up
            effectDiv.remove();
            return;
        }

        requestAnimationFrame(animateDeath);
        const progress = animationTime / maxAnimationTime;

        // Expand and fade ring
        ring.scale.setScalar(1 + progress * 3);
        ring.material.opacity = Math.max(0, 1 - progress);
        ring.rotation.z += 0.05;

        // Move fragments outward with gravity
        fragments.forEach(fragment => {
            fragment.position.add(fragment.velocity);
            fragment.velocity.y -= 0.01; // Gravity
            fragment.rotation.x += fragment.rotationSpeed.x;
            fragment.rotation.y += fragment.rotationSpeed.y;
            fragment.rotation.z += fragment.rotationSpeed.z;
            fragment.material.opacity = Math.max(0, 1 - progress * 0.8);
        });

        // Explode particles outward
        particles.forEach(particle => {
            particle.position.add(particle.velocity);
            particle.velocity.y -= 0.005; // Slight gravity
            particle.material.opacity = Math.max(0, 1 - progress);
            particle.scale.setScalar(1 - progress * 0.5);
        });

        // Camera shake effect
        if (progress < 0.3) {
            camera.position.x = Math.sin(animationTime * 0.05) * (1 - progress * 3) * 0.5;
            camera.position.z = 12 + Math.cos(animationTime * 0.05) * (1 - progress * 3) * 0.5;
        }

        renderer.render(scene, camera);
    }

    animateDeath();
}
