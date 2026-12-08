
const heartLayer = document.getElementById("heart-layer");
const ribbon = document.getElementById("ribbon");
const parchment = document.getElementById("parchment");
const openingScene = document.getElementById("openingScene");
const heartReveal = document.getElementById("heartReveal");
const giantHeart = document.getElementById("giantHeart");
const gardenScene = document.getElementById("gardenScene");
const heartSparkles = document.getElementById("heartSparkles");

let ribbonOpened = false;
let heartClicked = false;

// FLOATING HEARTS

function createHeart() {
    const heart = document.createElement("span");
    heart.className = "heart";

    const symbols = ["♡", "♥", "ღ", "❤"];
    heart.textContent = symbols[Math.floor(Math.random() * symbols.length)];

    heart.style.left = Math.random() * 100 + "vw";
    heart.style.fontSize = (13 + Math.random() * 17) + "px";
    heart.style.animationDuration = (7 + Math.random() * 7) + "s";

    heartLayer.appendChild(heart);

    setTimeout(() => heart.remove(), 15000);
}

for (let i = 0; i < 9; i++) {
    setTimeout(createHeart, i * 180);
}

setInterval(createHeart, 450);


// OPEN RIBBON

ribbon.addEventListener("click", () => {
    if (ribbonOpened) return;

    ribbonOpened = true;
    ribbon.classList.add("is-untied");

    setTimeout(() => {
        ribbon.classList.add("fly-away");
    }, 700);

    setTimeout(() => {
        parchment.classList.add("is-open");
    }, 1500);

    // Timer starts after the letter has opened
    setTimeout(() => {
        heartReveal.classList.add("visible");
    }, 1500 + 7000);
});


// CREATE HEART EXPLOSION

function createExplosion() {
    const rect = giantHeart.getBoundingClientRect();

    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const colors = [
        "#ffd4a3",
        "#ff9fbd",
        "#fff0d4",
        "#e8a3ff",
        "#ff668e",
        "#ffffff"
    ];

    for (let i = 0; i < 190; i++) {
        const spark = document.createElement("span");
        spark.className = "spark";

        const angle = Math.random() * Math.PI * 2;
        const distance = 100 + Math.random() * 500;

        spark.style.setProperty("--x", centerX + "px");
        spark.style.setProperty("--y", centerY + "px");
        spark.style.setProperty("--dx", Math.cos(angle) * distance + "px");
        spark.style.setProperty("--dy", Math.sin(angle) * distance + "px");
        spark.style.setProperty("--size", (2 + Math.random() * 7) + "px");
        spark.style.setProperty("--duration", (0.8 + Math.random() * 1.2) + "s");
        spark.style.setProperty(
            "--spark-color",
            colors[Math.floor(Math.random() * colors.length)]
        );

        document.body.appendChild(spark);

        setTimeout(() => spark.remove(), 2200);
    }
}


// HEART CLICK

giantHeart.addEventListener("click", () => {
    if (heartClicked) return;

    heartClicked = true;

    heartReveal.classList.add("exploding");
    createExplosion();

    // Fade out floating hearts
    heartLayer.classList.add("fade-out");

    // Dissolve the parchment scene
    openingScene.classList.add("dissolving");

    // Bring in the garden
    setTimeout(() => {
        heartReveal.classList.remove("visible");
        gardenScene.classList.add("visible");

        window.dispatchEvent(new Event("bloom:enter-garden"));
    }, 1500);
});
