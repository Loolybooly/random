const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d", { alpha: false });
const message = document.getElementById("message");
const ratioInput = document.getElementById("ratio-input");

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

resizeCanvas();
window.addEventListener("resize", resizeCanvas);

const centerX = () => canvas.width / 2;
const centerY = () => canvas.height / 2;

const rod1Length = Math.min(canvas.width, canvas.height) * 0.2;
const rod2Length = Math.min(canvas.width, canvas.height) * 0.2;

let angle1 = 0;
let ratio = 3.141592653589793238462643383279502884197169399375105820974944592307816406286208998628034825342117067982148086513282306647093844609550582231725359408128481117450284102701938521105559644622948954930381964428810975665933446128475648233786783165271201909145648566923460348610454326648213393607260249141273724587006606; // This is 314 digits of pi, because... pi is 3.14, get it?
let path = [];
let isPaused = false;
let animSpeed = 1;
let zoom = 1;
let offsetX = 0;
let offsetY = 0;
let lastRatio = ratio;

const baseStep = 0.01;
const pointsPerStep = 10;

function isApproximatelyIrrational(num) {
    const epsilon = 0.001;
    for (let denominator = 1; denominator < 50; denominator++) {
        const numerator = Math.round(num * denominator);
        if (Math.abs(numerator / denominator - num) < epsilon) {
            return false;
        }
    }
    return true;
}

function showMessage(text) {
    if (text) {
        message.textContent = text;
        message.classList.add("show");
        setTimeout(() => {
            message.classList.remove("show");
        }, 3000);
    } else if (isApproximatelyIrrational(ratio)) {
        message.textContent = "This is the irrationality of pi visualized"; // I know that pi is already technically visualized, I just wanted to give a MORE visualized representation
        message.classList.add("show");
        setTimeout(() => {
            message.classList.remove("show");
        }, 3000);
    }
}

function calculatePoint(angle) {
    const x1 = Math.cos(angle) * rod1Length;
    const y1 = Math.sin(angle) * rod1Length;
    const angle2 = angle * ratio;
    const x2 = x1 + Math.cos(angle2 - angle) * rod2Length;
    const y2 = y1 + Math.sin(angle2 - angle) * rod2Length;
    return { x1, y1, x2, y2 };
}

function draw() {
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.save();
    ctx.translate(centerX() + offsetX, centerY() + offsetY);
    ctx.scale(zoom, zoom);

    if (!isPaused) {
        const totalAngleChange = baseStep * animSpeed;
        const subStep = totalAngleChange / pointsPerStep;

        for (let i = 0; i < pointsPerStep; i++) {
            angle1 += subStep;
            const point = calculatePoint(angle1);
            path.push({ x: point.x2, y: point.y2 });
        }
    }

    const current = calculatePoint(angle1);

    ctx.strokeStyle = "rgba(180, 180, 180, 0.35)";
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(current.x1, current.y1);
    ctx.stroke();

    ctx.strokeStyle = "rgba(200, 200, 200, 0.5)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(current.x1, current.y1);
    ctx.lineTo(current.x2, current.y2);
    ctx.stroke();

    ctx.fillStyle = "#999";
    ctx.beginPath();
    ctx.arc(0, 0, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "rgba(180, 180, 180, 0.7)";
    ctx.beginPath();
    ctx.arc(current.x1, current.y1, 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#999";
    ctx.beginPath();
    ctx.arc(current.x2, current.y2, 5, 0, Math.PI * 2);
    ctx.fill();

    if (path.length > 1) {
        ctx.strokeStyle = "#888";
        ctx.lineWidth = 1.2;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.beginPath();
        ctx.moveTo(path[0].x, path[0].y);

        for (let i = 1; i < path.length - 2; i++) {
            const xc = (path[i].x + path[i + 1].x) / 2;
            const yc = (path[i].y + path[i + 1].y) / 2;
            ctx.quadraticCurveTo(path[i].x, path[i].y, xc, yc);
        }

        if (path.length > 2) {
            ctx.quadraticCurveTo(
                path[path.length - 2].x,
                path[path.length - 2].y,
                path[path.length - 1].x,
                path[path.length - 1].y
            );
        }

        ctx.stroke();
    }

    ctx.restore();

    requestAnimationFrame(draw);
}

draw();

document.getElementById("reset-btn").addEventListener("click", () => {
    zoom = 1;
    offsetX = 0;
    offsetY = 0;
});

document.getElementById("pause-btn").addEventListener("click", function () {
    isPaused = !isPaused;
    this.textContent = isPaused ? "Play" : "Pause";
    this.classList.toggle("active", isPaused);
});

document.getElementById("speed-up-btn").addEventListener("click", () => {
    if (animSpeed >= 50) {
        showMessage("You reached the max speed! Stop trying to increase the speed");
    } else {
        animSpeed = Math.min(animSpeed + 0.5, 50);
    }
});

document.getElementById("speed-down-btn").addEventListener("click", () => {
    if (animSpeed <= -5) {
        showMessage("You reached the minimum speed! Stop trying to decrease the speed");
    } else {
        animSpeed = Math.max(animSpeed - 0.5, -5);
    }
});

document.getElementById("clear-btn").addEventListener("click", () => {
    path = [];
});

function updateRatio() {
    const value = parseFloat(ratioInput.value);
    if (!isNaN(value) && value > -1000000 && value <= 1000000) {
        ratio = value;
        if (ratio !== lastRatio) {
            path = [];
            lastRatio = ratio;
            showMessage();
        }
    }
}

ratioInput.addEventListener("input", updateRatio);
ratioInput.addEventListener("change", updateRatio);

showMessage();

canvas.addEventListener("wheel", (e) => {
    e.preventDefault();

    const mouseX = e.clientX;
    const mouseY = e.clientY;

    const worldX = (mouseX - centerX() - offsetX) / zoom;
    const worldY = (mouseY - centerY() - offsetY) / zoom;

    const delta = e.deltaY < 0 ? 1.1 : 0.9;
    zoom = Math.min(Math.max(zoom * delta, 0.001), 30);

    offsetX = mouseX - centerX() - worldX * zoom;
    offsetY = mouseY - centerY() - worldY * zoom;
});

let isDragging = false;
let dragStartX = 0;
let dragStartY = 0;

canvas.addEventListener("mousedown", (e) => {
    isDragging = true;
    dragStartX = e.clientX;
    dragStartY = e.clientY;
});

window.addEventListener("mousemove", (e) => {
    if (isDragging) {
        offsetX += e.clientX - dragStartX;
        offsetY += e.clientY - dragStartY;
        dragStartX = e.clientX;
        dragStartY = e.clientY;
    }
});

window.addEventListener("mouseup", () => {
    isDragging = false;
});

let lastTouchX = 0;
let lastTouchY = 0;
let lastPinchDist = 0;

canvas.addEventListener("touchstart", (e) => {
    if (e.touches.length === 1) {
        isDragging = true;
        lastTouchX = e.touches[0].clientX;
        lastTouchY = e.touches[0].clientY;
    } else if (e.touches.length === 2) {
        isDragging = false;
        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        lastPinchDist = Math.sqrt(dx * dx + dy * dy);
    }
}, { passive: true });

canvas.addEventListener("touchmove", (e) => {
    if (e.touches.length === 1 && isDragging) {
        const touchX = e.touches[0].clientX;
        const touchY = e.touches[0].clientY;
        offsetX += touchX - lastTouchX;
        offsetY += touchY - lastTouchY;
        lastTouchX = touchX;
        lastTouchY = touchY;
    } else if (e.touches.length === 2) {
        e.preventDefault();
        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        const pinchDist = Math.sqrt(dx * dx + dy * dy);

        const midX = (e.touches[0].clientX + e.touches[1].clientX) / 2;
        const midY = (e.touches[0].clientY + e.touches[1].clientY) / 2;

        const worldX = (midX - centerX() - offsetX) / zoom;
        const worldY = (midY - centerY() - offsetY) / zoom;

        const scale = pinchDist / lastPinchDist;
        zoom = Math.min(Math.max(zoom * scale, 0.001), 30);

        offsetX = midX - centerX() - worldX * zoom;
        offsetY = midY - centerY() - worldY * zoom;

        lastPinchDist = pinchDist;
    }
}, { passive: false });

canvas.addEventListener("touchend", () => {
    isDragging = false;
});
