const API_KEY = "3";

const teamsContainer = document.getElementById("teamsContainer");
const themeBtn = document.getElementById("themeBtn");
const viewBtn = document.getElementById("viewBtn");

const dialog = document.getElementById("teamDialog");
const dialogContent = document.getElementById("dialogContent");
const closeDialog = document.getElementById("closeDialog");

let currentView = localStorage.getItem("view") || "gallery";

const loadTheme = () => {
    const theme = localStorage.getItem("theme");

    if (theme === "dark") {
        document.documentElement.classList.add("dark");
    }
};

themeBtn.addEventListener("click", () => {
    document.documentElement.classList.toggle("dark");

    const isDark =
        document.documentElement.classList.contains("dark");

    localStorage.setItem(
        "theme",
        isDark ? "dark" : "light"
    );
});

const applyView = () => {
    if (currentView === "gallery") {
        teamsContainer.className =
            "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6";
    } else {
        teamsContainer.className =
            "flex flex-col gap-4";
    }
};

viewBtn.addEventListener("click", () => {
    currentView =
        currentView === "gallery"
            ? "list"
            : "gallery";

    localStorage.setItem("view", currentView);

    applyView();
});

const loadTeams = async (country) => {
    teamsContainer.innerHTML =
        "<p>Cargando equipos...</p>";

    try {
        const response = await fetch(
            `https://www.thesportsdb.com/api/v1/json/${API_KEY}/search_all_teams.php?s=Soccer&c=${country}`
        );

        const data = await response.json();

        renderTeams(data.teams);

    } catch (error) {
        teamsContainer.innerHTML =
            "<p>Error al cargar datos</p>";

        console.error(error);
    }
};

const renderTeams = (teams) => {
    teamsContainer.innerHTML = "";

    teams.forEach(team => {
        const card = document.createElement("article");

        card.className =
            "bg-white rounded-lg shadow-md overflow-hidden";

        card.innerHTML = `
            <img
                src="${team.strBadge}"
                alt="${team.strTeam}"
                class="w-full h-48 object-contain bg-gray-100 p-4"
            >

            <div class="p-4">
                <h2 class="font-bold text-lg text-black">
                    ${team.strTeam}
                </h2>

                <p class="text-gray-600">
                    ${team.strLeague}
                </p>

                <button
                    class="details-btn mt-4 bg-blue-500 text-white px-4 py-2 rounded"
                    data-id="${team.idTeam}"
                >
                    Ver detalles
                </button>
            </div>
        `;

        teamsContainer.appendChild(card);
    });

    addDetailEvents();
};

const addDetailEvents = () => {
    const buttons =
        document.querySelectorAll(".details-btn");

    buttons.forEach(btn => {
        btn.addEventListener("click", () => {
            loadDetail(btn.dataset.id);
        });
    });
};

const loadDetail = async (id) => {
    const response = await fetch(
        `https://www.thesportsdb.com/api/v1/json/${API_KEY}/lookupteam.php?id=${id}`
    );

    const data = await response.json();

    const team = data.teams[0];

    dialogContent.innerHTML = `
        <h2 class="text-3xl font-bold mb-4">
            ${team.strTeam}
        </h2>

        <img
            src="${team.strBadge}"
            class="w-40 mx-auto mb-4"
        >

        <p>
            <strong>País:</strong>
            ${team.strCountry}
        </p>

        <p>
            <strong>Liga:</strong>
            ${team.strLeague}
        </p>

        <p>
            <strong>Fundación:</strong>
            ${team.intFormedYear}
        </p>

        <p>
            <strong>Estadio:</strong>
            ${team.strStadium}
        </p>

        <p class="mt-4">
            ${
                team.strDescriptionEN
                    ? team.strDescriptionEN.substring(0, 600)
                    : "Sin descripción disponible"
            }
        </p>
    `;

    dialog.showModal();
};

closeDialog.addEventListener("click", () => {
    dialog.close();
});

document
    .querySelectorAll(".country-btn")
    .forEach(button => {
        button.addEventListener("click", () => {
            loadTeams(button.dataset.country);
        });
    });

loadTheme();
applyView();
loadTeams("Spain");