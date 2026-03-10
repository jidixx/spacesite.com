const canvas = document.getElementById('mainCanvas');
const ctx = canvas.getContext('2d');
const planetNameHeading = document.getElementById('planet-name');
const fadeWrapper = document.getElementById('fade-wrapper');

let currentImg = new Image();
currentImg.src = 'earth.jpg';

let planetColor = '#00eaff';
let hasRings = false;
let isGalaxyMode = false;

let width, height;
let radius, targetRadius;
let offset = 0;
let scrollY = 0;

let mouseX = 0;
let mouseY = 0;

let stars = [];
let galaxyStars = [];
let galaxyRotation = 0;
let meteors = [];

function init() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;

    radius = Math.min(width, height) * 0.35;
    targetRadius = radius;

    stars = [];
    meteors = [];

    for (let i = 0; i < 200; i++) {
        stars.push({
            x: Math.random() * width,
            y: Math.random() * height,
            s: Math.random() * 1.5,
            p: Math.random() * 0.5
        });
    }

    createMilkyWay();
}

function createMilkyWay() {
    galaxyStars = [];
    const arms = 7; // 3 рукава выглядят более органично
    const count = 12000; // Оптимально для производительности и красоты

    for (let i = 0; i < count; i++) {
        // Расстояние от центра (экспоненциальное, чтобы центр был плотным)
        let dist = Math.pow(Math.random(), 1.6) * (Math.min(width, height) * 0.6);
        
        // Угол спирали: чем дальше от центра, тем сильнее закручиваем
        let angle = (dist * 0.007) + (i % arms) * ((Math.PI * 2) / arms);

        // Разброс: за пределами центра звезды разлетаются сильнее
        let scatter = (dist * 0.15) + 10;
        let x = Math.cos(angle) * dist + (Math.random() - 0.5) * scatter * 4;
        let y = (Math.sin(angle) * dist + (Math.random() - 0.5) * scatter * 2) * 0.4; // Сплющивание диска

        // Цвет: теплый центр и холодные края
        let hue = dist < 120 ? 30 + Math.random() * 25 : 190 + Math.random() * 50;
        let lum = Math.random() * 40 + 50;
        let alpha = Math.random() * 0.5 + 0.2;

        galaxyStars.push({
            x: x,
            y: y,
            s: Math.random() * 1.3,
            color: `hsla(${hue}, 80%, ${lum}%, ${alpha})`,
            isNebula: Math.random() > 0.96 // 4% частиц — это мягкий газ
        });
    }
}

window.toggleGalaxy = function () {
    isGalaxyMode = !isGalaxyMode;
    window.scrollTo({top:0, behavior:'smooth'});
    planetNameHeading.style.opacity = 0;

    setTimeout(() => {
        if(isGalaxyMode){
            targetRadius = 0;
            planetNameHeading.innerText = "MILKY WAY";
            planetColor = "#ffcc66";
        } else {
            targetRadius = Math.min(width, height) * 0.35;
            planetNameHeading.innerText = "EARTH";
            planetColor = "#00eaff";
        }
        planetNameHeading.style.opacity = 1;
    }, 400);
}

window.changePlanet = function(file, name, color, rings = false){
    if(isGalaxyMode) isGalaxyMode = false;
    window.scrollTo({top:0, behavior:'smooth'});
    planetNameHeading.style.opacity = 0;

    setTimeout(() => {
        currentImg.src = file + ".jpg";
        planetNameHeading.innerText = name;
        planetNameHeading.style.textShadow = `0 0 20px ${color}`;
        planetColor = color;
        hasRings = rings;
        targetRadius = Math.min(width, height) * 0.35;
        planetNameHeading.style.opacity = 1;
    }, 400);
}

function drawRings(cx, cy, r, startAngle, endAngle, opacity){
    ctx.strokeStyle = `rgba(227,187,118,${opacity})`;
    ctx.lineWidth = r * 0.22;
    ctx.beginPath();
    ctx.ellipse(cx, cy, r * 2.2, r * 0.45, Math.PI / 10, startAngle, endAngle);
    ctx.stroke();
}

function draw(){
    ctx.fillStyle = "#020105";
    ctx.fillRect(0, 0, width, height);

    const cx = width / 2;
    const cy = (height / 2) - (scrollY * 0.8);

    // Фон (звезды)
    stars.forEach(s => {
        let px = s.x - mouseX * s.p * 2;
        let py = s.y - mouseY * s.p * 2;
        ctx.globalAlpha = 0.5 + s.p;
        ctx.fillStyle = "#fff";
        ctx.fillRect(px, py, s.s, s.s);
    });
    ctx.globalAlpha = 1;

    // Метеоры
    meteors.forEach(m => {
        ctx.strokeStyle = "white";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(m.x - m.len, m.y + m.len);
        ctx.stroke();
        m.x += m.speed; m.y += m.speed;
        if(m.x > width + 200 || m.y > height + 200) { m.x = Math.random() * width; m.y = -100; }
    });

    // --- ГАЛАКТИКА ---
    if(isGalaxyMode){
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(galaxyRotation);
        galaxyRotation += 0.0004;

        // Включаем эффект свечения
        ctx.globalCompositeOperation = 'lighter';

        galaxyStars.forEach(s => {
            if(s.isNebula) {
                // Рисуем мягкое облако газа
                const g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.s * 12);
                g.addColorStop(0, s.color.replace(/[\d.]+\)$/g, '0.04)')); // Очень прозрачно
                g.addColorStop(1, 'transparent');
                ctx.fillStyle = g;
                ctx.beginPath();
                ctx.arc(s.x, s.y, s.s * 12, 0, Math.PI * 2);
                ctx.fill();
            } else {
                // Рисуем звезду
                ctx.fillStyle = s.color;
                ctx.fillRect(s.x, s.y, s.s, s.s);
            }
        });

        // Ядро галактики
        const coreGlow = ctx.createRadialGradient(0, 0, 0, 0, 0, 160);
        coreGlow.addColorStop(0, 'rgba(255, 210, 150, 0.5)');
        coreGlow.addColorStop(0.6, 'rgba(255, 100, 50, 0.05)');
        coreGlow.addColorStop(1, 'transparent');
        ctx.fillStyle = coreGlow;
        ctx.beginPath();
        ctx.ellipse(0, 0, 220, 90, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
        ctx.globalCompositeOperation = 'source-over';
    }

    // Планеты
    radius += (targetRadius - radius) * 0.1;
    if(radius > 1){
        if(hasRings) drawRings(cx, cy, radius, Math.PI, 0, 0.3);
        const glow = ctx.createRadialGradient(cx, cy, radius, cx, cy, radius * 1.15);
        glow.addColorStop(0, planetColor + '55');
        glow.addColorStop(1, 'transparent');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(cx, cy, radius * 1.15, 0, Math.PI * 2);
        ctx.fill();

        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.clip();

        if(currentImg.complete && currentImg.naturalWidth !== 0){
            let imgW = (radius * 4) + 2;
            let imgH = radius * 2;
            offset = (offset + 0.4) % (radius * 4);
            ctx.drawImage(currentImg, cx - offset - imgW + 1, cy - radius, imgW, imgH);
            ctx.drawImage(currentImg, cx - offset, cy - radius, imgW, imgH);
            ctx.drawImage(currentImg, cx - offset + imgW - 1, cy - radius, imgW, imgH);
        }
        const sh = ctx.createRadialGradient(cx, cy, radius * 0.3, cx, cy, radius);
        sh.addColorStop(0, 'transparent');
        sh.addColorStop(1, 'rgba(0,0,0,0.85)');
        ctx.fillStyle = sh;
        ctx.fill();
        ctx.restore();

        if(hasRings) drawRings(cx, cy, radius, 0, Math.PI, 0.6);
    }

    requestAnimationFrame(draw);
}

window.addEventListener('wheel', (e) => {
    if(!isGalaxyMode){
        e.preventDefault();
        if(e.deltaY < 0) targetRadius *= 1.1; else targetRadius /= 1.1;
        targetRadius = Math.max(20, Math.min(targetRadius, width * 0.45));
    }
}, {passive:false});

window.addEventListener('scroll', () => {
    scrollY = window.scrollY;
    fadeWrapper.style.transform = `translateY(-${scrollY * 0.8}px)`;
});

window.addEventListener('mousemove', (e) => {
    mouseX = (e.clientX - width / 2) * 0.05;
    mouseY = (e.clientY - height / 2) * 0.05;
});

window.addEventListener('resize', init);

init();
draw();
