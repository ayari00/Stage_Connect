"use strict";

// Code commun du site StageConnect.
const OFFERS = window.stageConnectOffers;
const APPLICATIONS_KEY = "stageconnect-applications";

// Lecture des candidatures enregistrées dans le navigateur.
function getApplications() {
  try {
    const data = JSON.parse(localStorage.getItem(APPLICATIONS_KEY) || "[]");
    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.error("Impossible de lire les candidatures.", error);
    return [];
  }
}

// Sauvegarde des candidatures dans le navigateur.
function saveApplications(applications) {
  try {
    localStorage.setItem(APPLICATIONS_KEY, JSON.stringify(applications));
    return true;
  } catch (error) {
    console.error("Impossible d'enregistrer les candidatures.", error);
    return false;
  }
}

// Protège les textes affichés dans le HTML.
function escapeHtml(value) {
  const characters = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  };

  return String(value).replace(/[&<>"']/g, (character) => characters[character]);
}

// Affiche une date au format français.
function formatDate(dateString) {
  const date = new Date(dateString + "T12:00:00");
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric"
  }).format(date);
}

// Crée le contenu HTML d'une carte d'offre.
function offerCard(offer) {
  return `
    <article class="offer-card">
      <div class="card-topline">
        <span class="tag">${escapeHtml(offer.domain)}</span>
        <span class="type-badge">${escapeHtml(offer.type)}</span>
      </div>
      <h3>${escapeHtml(offer.title)}</h3>
      <p class="company-name">${escapeHtml(offer.company)}</p>
      <div class="card-meta">
        <span>${escapeHtml(offer.location)}</span>
        <span>${offer.duration} mois</span>
      </div>
      <div class="card-footer">
        <span class="deadline">Limite : ${formatDate(offer.deadline)}</span>
        <a class="text-link" href="details.html?id=${encodeURIComponent(offer.id)}">
          Voir l'offre <span aria-hidden="true">→</span>
        </a>
      </div>
    </article>
  `;
}

// Normalise une adresse e-mail avant comparaison.
function normalizeEmail(email) {
  return email.trim().toLowerCase();
}

// Vérifie si l'utilisateur a déjà postulé à une offre.
function hasApplied(applications, offerId, email) {
  const emailToCheck = normalizeEmail(email);

  return applications.some((application) =>
    application.offerId === offerId &&
    normalizeEmail(application.email) === emailToCheck
  );
}

// Affiche une erreur dans un bloc de message.
function showError(element, message) {
  element.textContent = message;
  element.hidden = false;
}

// Ouvre et ferme le menu sur les petits écrans.
function initNavigation() {
  const button = document.querySelector(".nav-toggle");
  const menu = document.querySelector(".primary-nav");

  if (!button || !menu) return;

  button.addEventListener("click", () => {
    const open = button.getAttribute("aria-expanded") === "true";
    button.setAttribute("aria-expanded", String(!open));
    menu.classList.toggle("nav-open", !open);
  });
}

// Page d'accueil : affiche les offres récentes dans un carrousel.
function initHome() {
  const list = document.getElementById("recent-offers");
  if (!list) return;

  const offers = [...OFFERS].sort((a, b) => a.deadline.localeCompare(b.deadline));
  let start = 0;
  const visibleCount = 3;

  // Affiche trois offres à partir de l'offre courante.
  function showOffers() {
    const displayed = [];

    for (let i = 0; i < visibleCount; i += 1) {
      displayed.push(offers[(start + i) % offers.length]);
    }

    list.innerHTML = displayed.map(offerCard).join("");

    const position = document.getElementById("carousel-position");
    const end = start + visibleCount;

    position.textContent = end <= offers.length
      ? `${start + 1}–${end} / ${offers.length}`
      : `${start + 1}–${offers.length}, 1–${end - offers.length} / ${offers.length}`;
  }

  // Passe à l'offre précédente.
  document.getElementById("carousel-prev").addEventListener("click", () => {
    start = (start - 1 + offers.length) % offers.length;
    showOffers();
  });

  // Passe à l'offre suivante.
  document.getElementById("carousel-next").addEventListener("click", () => {
    start = (start + 1) % offers.length;
    showOffers();
  });

  // Change automatiquement d'offres toutes les 6 secondes.
  window.setInterval(() => {
    start = (start + 1) % offers.length;
    showOffers();
  }, 6000);

  // Affiche le nombre total de candidatures enregistrées.
  document.getElementById("home-application-count").textContent =
    String(getApplications().length);

  showOffers();
}

// Page des offres : recherche, filtres et tri.
function initOffers() {
  const list = document.getElementById("offers-list");
  if (!list) return;

  const search = document.getElementById("offer-search");
  const domain = document.getElementById("filter-domain");
  const location = document.getElementById("filter-location");
  const duration = document.getElementById("filter-duration");
  const sort = document.getElementById("sort-offers");
  const count = document.getElementById("results-count");
  const empty = document.getElementById("empty-offers");

  // Ajoute les choix uniques présents dans les offres.
  function addOptions(select, values) {
    [...new Set(values)]
      .sort((a, b) => a.localeCompare(b, "fr"))
      .forEach((value) => select.add(new Option(value, value)));
  }

  // Vérifie si une offre correspond à la durée choisie.
  function matchesDuration(offer) {
    if (duration.value === "short") return offer.duration <= 3;
    if (duration.value === "medium") return offer.duration >= 4 && offer.duration <= 6;
    if (duration.value === "long") return offer.duration > 6;
    return true;
  }

  // Recherche les mots-clés dans les principales informations.
  function matchesSearch(offer) {
    const text = [
      offer.title,
      offer.company,
      offer.domain,
      offer.location,
      ...offer.skills
    ].join(" ").toLowerCase();

    return text.includes(search.value.trim().toLowerCase());
  }

  // Recalcule puis affiche les offres visibles.
  function showFilteredOffers() {
    const filtered = OFFERS
      .filter((offer) =>
        matchesSearch(offer) &&
        (!domain.value || offer.domain === domain.value) &&
        (!location.value || offer.location === location.value) &&
        matchesDuration(offer)
      )
      .sort((a, b) => {
        if (sort.value === "duration") {
          return a.duration - b.duration || a.deadline.localeCompare(b.deadline);
        }
        return a.deadline.localeCompare(b.deadline);
      });

    list.innerHTML = filtered.map(offerCard).join("");
    count.textContent =
      `${filtered.length} offre${filtered.length === 1 ? "" : "s"} trouvée${filtered.length === 1 ? "" : "s"}`;
    empty.hidden = filtered.length > 0;
    list.hidden = filtered.length === 0;
  }

  // Remet toutes les options de recherche à leur valeur initiale.
  function resetFilters() {
    search.value = "";
    domain.value = "";
    location.value = "";
    duration.value = "";
    sort.value = "deadline";
    showFilteredOffers();
  }

  addOptions(domain, OFFERS.map((offer) => offer.domain));
  addOptions(location, OFFERS.map((offer) => offer.location));

  search.addEventListener("input", showFilteredOffers);
  [domain, location, duration, sort].forEach((select) =>
    select.addEventListener("change", showFilteredOffers)
  );
  document.getElementById("reset-filters").addEventListener("click", resetFilters);
  document.getElementById("empty-reset").addEventListener("click", resetFilters);

  showFilteredOffers();
}

// Page de détail : trouve l'offre puis prépare le formulaire.
function initDetails() {
  const form = document.getElementById("application-form");
  if (!form) return;

  const offerId = new URLSearchParams(window.location.search).get("id");
  const offer = OFFERS.find((item) => item.id === offerId);

  if (!offer) {
    document.getElementById("offer-not-found").hidden = false;
    form.hidden = true;
    return;
  }

  showOfferDetails(offer);
  initApplicationForm(offer, form);
}

// Remplit la page avec les informations de l'offre sélectionnée.
function showOfferDetails(offer) {
  document.title = `${offer.title} — StageConnect`;
  document.getElementById("detail-domain").textContent = offer.domain;
  document.getElementById("detail-title").textContent = offer.title;
  document.getElementById("detail-company").textContent = offer.company;
  document.getElementById("detail-type").textContent = offer.type;
  document.getElementById("detail-meta").innerHTML = `
    <span>${escapeHtml(offer.location)}</span>
    <span>${offer.duration} mois</span>
    <span>À postuler avant le ${formatDate(offer.deadline)}</span>
  `;
  document.getElementById("detail-description").textContent = offer.description;
  document.getElementById("detail-missions").innerHTML =
    offer.missions.map((mission) => `<li>${escapeHtml(mission)}</li>`).join("");
  document.getElementById("detail-skills").innerHTML =
    offer.skills.map((skill) => `<span>${escapeHtml(skill)}</span>`).join("");

  document.getElementById("detail-content").hidden = false;
}

// Gère la vérification, la modification et la confirmation d'une candidature.
function initApplicationForm(offer, form) {
  const error = document.getElementById("application-error");
  const review = document.getElementById("application-review");
  let candidate = null;

  // Vérifie les données saisies avant de montrer le récapitulatif.
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    error.hidden = true;

    if (!form.reportValidity()) return;

    const data = Object.fromEntries(new FormData(form).entries());

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      showError(error, "Veuillez saisir une adresse e-mail valide.");
      return;
    }

    if (data.motivation.trim().length < 30) {
      showError(error, "Votre motivation doit contenir au moins 30 caractères.");
      return;
    }

    if (hasApplied(getApplications(), offer.id, data.email)) {
      document.getElementById("already-applied").hidden = false;
      return;
    }

    document.getElementById("already-applied").hidden = true;
    candidate = data;
    showApplicationReview(data);
    form.hidden = true;
    review.hidden = false;
  });

  // Retourne au formulaire pour modifier les informations.
  document.getElementById("edit-application").addEventListener("click", () => {
    review.hidden = true;
    form.hidden = false;
  });

  // Enregistre la candidature après confirmation.
  document.getElementById("confirm-application").addEventListener("click", () => {
    if (candidate) saveApplication(offer, candidate, form, review, error);
  });
}

// Affiche les données saisies dans le récapitulatif.
function showApplicationReview(candidate) {
  document.getElementById("review-content").innerHTML = `
    <p><strong>${escapeHtml(candidate.firstName)} ${escapeHtml(candidate.lastName)}</strong></p>
    <p>${escapeHtml(candidate.email)} · ${escapeHtml(candidate.field)} · ${escapeHtml(candidate.level)}</p>
    <p>CV : ${escapeHtml(candidate.cv)}</p>
    <p>${escapeHtml(candidate.motivation)}</p>
  `;
}

// Ajoute une candidature à la liste puis confirme l'enregistrement.
function saveApplication(offer, candidate, form, review, error) {
  const applications = getApplications();

  if (hasApplied(applications, offer.id, candidate.email)) {
    document.getElementById("already-applied").hidden = false;
    review.hidden = true;
    form.hidden = false;
    return;
  }

  applications.push({
    id: `${offer.id}-${Date.now()}`,
    offerId: offer.id,
    offerTitle: offer.title,
    company: offer.company,
    email: candidate.email.trim(),
    firstName: candidate.firstName.trim(),
    lastName: candidate.lastName.trim(),
    appliedAt: new Date().toISOString(),
    status: "En attente"
  });

  if (!saveApplications(applications)) {
    showError(error, "L'enregistrement local a échoué. Vérifiez le stockage du navigateur.");
    review.hidden = true;
    form.hidden = false;
    return;
  }

  review.hidden = true;
  const success = document.getElementById("application-success");
  success.textContent =
    "Votre candidature de démonstration est enregistrée sur cet appareil. " +
    "Aucune entreprise ne l'a reçue.";
  success.hidden = false;
  form.hidden = true;
}

// Page des candidatures : statistiques, filtre et suppression.
function initApplications() {
  const table = document.getElementById("applications-table");
  if (!table) return;

  const filter = document.getElementById("status-filter");

  // Met à jour les quatre chiffres du tableau de bord.
  function updateStats(applications) {
    document.getElementById("stat-total").textContent = String(applications.length);
    document.getElementById("stat-pending").textContent =
      String(applications.filter((item) => item.status === "En attente").length);
    document.getElementById("stat-shortlisted").textContent =
      String(applications.filter((item) => item.status === "Présélectionnée").length);
    document.getElementById("stat-rejected").textContent =
      String(applications.filter((item) => item.status === "Refusée").length);
  }

  // Crée une ligne du tableau pour une candidature.
  function applicationRow(application) {
    const statusClass = {
      "En attente": "status-pending",
      "Présélectionnée": "status-shortlisted",
      "Refusée": "status-rejected"
    }[application.status] || "status-pending";

    const date = new Intl.DateTimeFormat("fr-FR", {
      dateStyle: "medium"
    }).format(new Date(application.appliedAt));

    return `
      <tr>
        <td data-label="Offre">
          <a class="table-link" href="details.html?id=${encodeURIComponent(application.offerId)}">
            ${escapeHtml(application.offerTitle)}
          </a>
        </td>
        <td data-label="Entreprise">${escapeHtml(application.company)}</td>
        <td data-label="Date">${date}</td>
        <td data-label="Statut">
          <span class="status-badge ${statusClass}">
            ${escapeHtml(application.status)}
          </span>
        </td>
        <td data-label="Action">
          <button class="cancel-button" type="button" data-id="${escapeHtml(application.id)}">
            Annuler
          </button>
        </td>
      </tr>
    `;
  }

  // Affiche les candidatures correspondant au filtre choisi.
  function showApplications() {
    const applications = getApplications();
    const visible = applications.filter((application) =>
      !filter.value || application.status === filter.value
    );

    updateStats(applications);
    document.getElementById("applications-empty").hidden = applications.length > 0;

    const tableWrap = document.querySelector(".table-wrap");
    tableWrap.hidden = applications.length === 0 || visible.length === 0;

    if (visible.length > 0) {
      table.innerHTML = visible.map(applicationRow).join("");
    } else if (applications.length > 0) {
      table.innerHTML =
        '<tr><td colspan="5" class="no-filter-results">Aucune candidature ne correspond à ce statut.</td></tr>';
      tableWrap.hidden = false;
    } else {
      table.innerHTML = "";
    }
  }

  // Supprime une candidature après confirmation.
  table.addEventListener("click", (event) => {
    const button = event.target.closest(".cancel-button");
    if (!button) return;
    if (!window.confirm("Voulez-vous vraiment annuler cette candidature ?")) return;

    const remaining = getApplications().filter(
      (application) => application.id !== button.dataset.id
    );

    if (!saveApplications(remaining)) {
      window.alert("La suppression locale a échoué. Vérifiez le stockage du navigateur.");
      return;
    }

    showApplications();
  });

  filter.addEventListener("change", showApplications);
  showApplications();
}

// Page de contact : vérifie puis valide le message localement.
function initContact() {
  const form = document.getElementById("contact-form");
  if (!form) return;

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const error = document.getElementById("contact-error");
    const success = document.getElementById("contact-success");
    error.hidden = true;
    success.hidden = true;

    if (!form.reportValidity()) return;

    const email = form.elements.email.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showError(error, "Veuillez saisir une adresse e-mail valide.");
      return;
    }

    success.textContent =
      "Votre message de démonstration a été validé localement. Il n'a pas été envoyé.";
    success.hidden = false;
    form.reset();
  });
}

// Initialise uniquement les fonctions nécessaires à la page ouverte.
document.addEventListener("DOMContentLoaded", () => {
  initNavigation();
  initHome();
  initOffers();
  initDetails();
  initApplications();
  initContact();
});
