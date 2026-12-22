
window.addEventListener("load", () => {

    document.querySelectorAll(".lily").forEach(lily => {

        const petals = lily.querySelector(".flower__leafs");

        // Agregar dos pétalos adicionales
        for (let i = 5; i <= 6; i++) {
            const petal = document.createElement("div");

            petal.className =
                `flower__leaf flower__leaf--${i}`;

            petals.appendChild(petal);
        }

        // Crear los estambres del lirio
        for (let i = 0; i < 4; i++) {
            const stamen = document.createElement("span");

            stamen.className = "lily-stamen";
            stamen.style.transform =
                `rotate(${-30 + i * 20}deg)`;

            petals.appendChild(stamen);
        }

    });

    // Iniciar las animaciones originales
    document.body.classList.remove("container");

});
