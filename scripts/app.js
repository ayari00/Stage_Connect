"use strict";

const OFFERS = window.stageConnectOffers;
const APPLICATIONS_STORAGE_KEY = "stageconnect-applications";

// Fonctions partagées
function readApplications() {
  try {
    const savedApplications = localStorage.getItem(APPLICATIONS_STORAGE_KEY);
    const applications = JSON.parse(savedApplications || "[]");

    return Array.isArray(applications) ? applications : [];
  } catch (error) {
    console.error("Impossible de lire les candidatures enregistrées.", error);
    return [];
  }
}

function saveApplications(applications) {
  try {
    localStorage.setItem(
      APPLICATIONS_STORAGE_KEY,
      JSON.stringify(applications)
    );
    return true;
  } catch (error) {
    console.error("Impossible d’enregistrer la candidature.", error);
    return false;
  }
}

function escapeHTML(value) {
  const specialCharacters = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  };

  return String(value).replace(/[&<>"']/g, (character) => specialCharacters[character]);
}

function formatOfferDeadline(dateString) {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric"
  }).format(new Date(`${dateString}T12:00:00`));
}

function renderOfferCard(offer) {
  return `
    <article class="offer-card">
      <div class="card-topline">
        <span class="tag">${escapeHTML(offer.domain)}</span>
        <span class="type-badge">${escapeHTML(offer.type)}</span>
      </div>
      <h3>${escapeHTML(offer.title)}</h3>
      <p class="company-name">${escapeHTML(offer.company)}</p>
      <div class="card-meta">
        <span>⌖ ${escapeHTML(offer.location)}</span>
        <span>◷ ${offer.duration} mois</span>
      </div>
      <div class="card-footer">
        <span class="deadline">Limite : ${formatOfferDeadline(offer.deadline)}</span>
        <a class="text-link" href="details.html?id=${encodeURIComponent(offer.id)}">
          Voir l’offre <span aria-hidden="true">→</span>
        </a>
      </div>
    </article>
  `;
}

function normalizeEmail(email) {
  return email.trim().toLocaleLowerCase("fr");
}

function hasAlreadyApplied(applications, offerId, email) {
  const normalizedEmail = normalizeEmail(email);

  return applications.some((application) =>
    application.offerId === offerId &&
    normalizeEmail(application.email) === normalizedEmail
  );
}

// Navigation commune
function initNavigation() {
  const menuButton = document.querySelector(".nav-toggle");
  const navigation = document.querySelector(".primary-nav");

  if (!menuButton || !navigation) return;

  menuButton.addEventListener("click", () => {
    const isExpanded = menuButton.getAttribute("aria-expanded") === "true";

    menuButton.setAttribute("aria-expanded", String(!isExpanded));
    navigation.classList.toggle("nav-open", !isExpanded);
  });
}

// Accueil et carrousel des offres récentes
function initHomePage() {
  const offerList = document.getElementById("recent-offers");

  if (!offerList) return;

  const offersByDeadline = [...OFFERS].sort((first, second) =>
    first.deadline.localeCompare(second.deadline)
  );
  const offersPerSlide = 3;
  let firstOfferIndex = 0;

  function renderSlide() {
    const visibleOffers = Array.from(
      { length: offersPerSlide },
      (_, index) => offersByDeadline[(firstOfferIndex + index) % offersByDeadline.length]
    );

    offerList.innerHTML = visibleOffers.map(renderOfferCard).join("");

    const position = document.getElementById("carousel-position");
    const lastOfferIndex = firstOfferIndex + offersPerSlide;

    if (lastOfferIndex <= offersByDeadline.length) {
      position.textContent = `${firstOfferIndex + 1}–${lastOfferIndex} / ${offersByDeadline.length}`;
      return;
    }

    const wrappedRange =
      `${firstOfferIndex + 1}–${offersByDeadline.length}, ` +
      `1–${lastOfferIndex - offersByDeadline.length}`;
    position.textContent = `${wrappedRange} / ${offersByDeadline.length}`;
  }

  document.getElementById("carousel-prev").addEventListener("click", () => {
    firstOfferIndex =
      (firstOfferIndex - 1 + offersByDeadline.length) % offersByDeadline.length;
    renderSlide();
  });

  document.getElementById("carousel-next").addEventListener("click", () => {
    firstOfferIndex = (firstOfferIndex + 1) % offersByDeadline.length;
    renderSlide();
  });

  window.setInterval(() => {
    firstOfferIndex = (firstOfferIndex + 1) % offersByDeadline.length;
    renderSlide();
  }, 6000);

  const applicationCount = document.getElementById("home-application-count");
  applicationCount.textContent = String(readApplications().length);

  renderSlide();
}

// Catalogue : recherche, filtres et tri
function initOffersPage() {
  const offerList = document.getElementById("offers-list");

  if (!offerList) return;

  const searchInput = document.getElementById("offer-search");
  const domainFilter = document.getElementById("filter-domain");
  const locationFilter = document.getElementById("filter-location");
  const durationFilter = document.getElementById("filter-duration");
  const sortSelect = document.getElementById("sort-offers");
  const resultsCount = document.getElementById("results-count");
  const emptyState = document.getElementById("empty-offers");

  function addFilterOptions(select, values) {
    [...new Set(values)]
      .sort((first, second) => first.localeCompare(second, "fr"))
      .forEach((value) => select.add(new Option(value, value)));
  }

  function matchesDuration(offer, selectedDuration) {
    if (!selectedDuration) return true;
    if (selectedDuration === "short") return offer.duration <= 3;
    if (selectedDuration === "medium") return offer.duration >= 4 && offer.duration <= 6;
    if (selectedDuration === "long") return offer.duration > 6;

    return false;
  }

  function matchesSearch(offer, keyword) {
    const searchableText = [
      offer.title,
      offer.company,
      offer.domain,
      offer.location,
      ...offer.skills
    ].join(" ").toLocaleLowerCase("fr");

    return searchableText.includes(keyword);
  }

  function renderOffers() {
    const keyword = searchInput.value.trim().toLocaleLowerCase("fr");
    const filteredOffers = OFFERS
      .filter((offer) =>
        matchesSearch(offer, keyword) &&
        (!domainFilter.value || offer.domain === domainFilter.value) &&
        (!locationFilter.value || offer.location === locationFilter.value) &&
        matchesDuration(offer, durationFilter.value)
      )
      .sort((first, second) => {
        if (sortSelect.value === "duration") {
          return first.duration - second.duration ||
            first.deadline.localeCompare(second.deadline);
        }

        return first.deadline.localeCompare(second.deadline);
      });

    offerList.innerHTML = filteredOffers.map(renderOfferCard).join("");
    resultsCount.textContent =
      `${filteredOffers.length} offre${filteredOffers.length === 1 ? "" : "s"} ` +
      `trouvée${filteredOffers.length === 1 ? "" : "s"}`;
    emptyState.hidden = filteredOffers.length > 0;
    offerList.hidden = filteredOffers.length === 0;
  }

  function resetFilters() {
    searchInput.value = "";
    domainFilter.value = "";
    locationFilter.value = "";
    durationFilter.value = "";
    sortSelect.value = "deadline";
    renderOffers();
  }

  addFilterOptions(domainFilter, OFFERS.map((offer) => offer.domain));
  addFilterOptions(locationFilter, OFFERS.map((offer) => offer.location));

  searchInput.addEventListener("input", renderOffers);
  [domainFilter, locationFilter, durationFilter, sortSelect]
    .forEach((select) => select.addEventListener("change", renderOffers));
  document.getElementById("reset-filters").addEventListener("click", resetFilters);
  document.getElementById("empty-reset").addEventListener("click", resetFilters);

  renderOffers();
}

// Détail d’une offre et dépôt d’une candidature
function initOfferDetailsPage() {
  const applicationForm = document.getElementById("application-form");

  if (!applicationForm) return;

  const offerId = new URLSearchParams(window.location.search).get("id");
  const offer = OFFERS.find((item) => item.id === offerId);
  const detailContent = document.getElementById("detail-content");

  if (!offer) {
    document.getElementById("offer-not-found").hidden = false;
    applicationForm.hidden = true;
    return;
  }

  renderOfferDetails(offer, detailContent);
  initApplicationForm(offer, applicationForm);
}

function renderOfferDetails(offer, detailContent) {
  document.title = `${offer.title} — StageConnect`;
  document.getElementById("detail-domain").textContent = offer.domain;
  document.getElementById("detail-title").textContent = offer.title;
  document.getElementById("detail-company").textContent = offer.company;
  document.getElementById("detail-type").textContent = offer.type;
  document.getElementById("detail-meta").innerHTML = `
    <span>⌖ ${escapeHTML(offer.location)}</span>
    <span>◷ ${offer.duration} mois</span>
    <span>À postuler avant le ${formatOfferDeadline(offer.deadline)}</span>
  `;
  document.getElementById("detail-description").textContent = offer.description;
  document.getElementById("detail-missions").innerHTML = offer.missions
    .map((mission) => `<li>${escapeHTML(mission)}</li>`)
    .join("");
  document.getElementById("detail-skills").innerHTML = offer.skills
    .map((skill) => `<span>${escapeHTML(skill)}</span>`)
    .join("");

  detailContent.hidden = false;
}

function initApplicationForm(offer, form) {
  const errorMessage = document.getElementById("application-error");
  const review = document.getElementById("application-review");
  let candidate = null;

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    errorMessage.hidden = true;

    if (!form.reportValidity()) return;

    const formData = Object.fromEntries(new FormData(form).entries());

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      showError(errorMessage, "Veuillez saisir une adresse e-mail valide.");
      return;
    }

    if (formData.motivation.trim().length < 30) {
      showError(errorMessage, "Votre motivation doit contenir au moins 30 caractères.");
      return;
    }

    const applications = readApplications();

    if (hasAlreadyApplied(applications, offer.id, formData.email)) {
      document.getElementById("already-applied").hidden = false;
      return;
    }

    document.getElementById("already-applied").hidden = true;
    candidate = formData;
    renderApplicationReview(formData);
    form.hidden = true;
    review.hidden = false;
  });

  document.getElementById("edit-application").addEventListener("click", () => {
    review.hidden = true;
    form.hidden = false;
  });

  document.getElementById("confirm-application").addEventListener("click", () => {
    if (!candidate) return;

    saveApplication(offer, candidate, form, review, errorMessage);
  });
}

function showError(messageElement, message) {
  messageElement.textContent = message;
  messageElement.hidden = false;
}

function renderApplicationReview(candidate) {
  const reviewContent = document.getElementById("review-content");

  reviewContent.innerHTML = `
    <p><strong>${escapeHTML(candidate.firstName)} ${escapeHTML(candidate.lastName)}</strong></p>
    <p>${escapeHTML(candidate.email)} · ${escapeHTML(candidate.field)} · ${escapeHTML(candidate.level)}</p>
    <p>CV : ${escapeHTML(candidate.cv)}</p>
    <p>${escapeHTML(candidate.motivation)}</p>
  `;
}

function saveApplication(offer, candidate, form, review, errorMessage) {
  const applications = readApplications();

  if (hasAlreadyApplied(applications, offer.id, candidate.email)) {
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
    showError(
      errorMessage,
      "L’enregistrement local a échoué. Vérifiez les paramètres de stockage de votre navigateur et réessayez."
    );
    review.hidden = true;
    form.hidden = false;
    return;
  }

  review.hidden = true;
  document.getElementById("application-success").textContent =
    "Votre candidature de démonstration est enregistrée sur cet appareil. " +
    "Aucune entreprise ne l’a reçue.";
  document.getElementById("application-success").hidden = false;
  form.hidden = true;
}

// Tableau de suivi des candidatures
function initApplicationsPage() {
  const applicationsTable = document.getElementById("applications-table");

  if (!applicationsTable) return;

  const statusFilter = document.getElementById("status-filter");

  function updateStatistics(applications) {
    document.getElementById("stat-total").textContent = String(applications.length);
    document.getElementById("stat-pending").textContent = String(
      applications.filter((application) => application.status === "En attente").length
    );
    document.getElementById("stat-shortlisted").textContent = String(
      applications.filter((application) => application.status === "Présélectionnée").length
    );
    document.getElementById("stat-rejected").textContent = String(
      applications.filter((application) => application.status === "Refusée").length
    );
  }

  function renderApplicationRow(application) {
    const statusClasses = {
      "En attente": "status-pending",
      "Présélectionnée": "status-shortlisted",
      "Refusée": "status-rejected"
    };
    const applicationDate = new Intl.DateTimeFormat("fr-FR", {
      dateStyle: "medium"
    }).format(new Date(application.appliedAt));
    const statusClass = statusClasses[application.status] || "status-pending";

    return `
      <tr>
        <td data-label="Offre">
          <a class="table-link" href="details.html?id=${encodeURIComponent(application.offerId)}">
            ${escapeHTML(application.offerTitle)}
          </a>
        </td>
        <td data-label="Entreprise">${escapeHTML(application.company)}</td>
        <td data-label="Date">${applicationDate}</td>
        <td data-label="Statut">
          <span class="status-badge ${statusClass}">${escapeHTML(application.status)}</span>
        </td>
        <td data-label="Action">
          <button class="cancel-button" type="button" data-id="${escapeHTML(application.id)}">
            Annuler
          </button>
        </td>
      </tr>
    `;
  }

  function renderApplications() {
    const applications = readApplications();
    const visibleApplications = applications.filter((application) =>
      !statusFilter.value || application.status === statusFilter.value
    );

    updateStatistics(applications);
    document.getElementById("applications-empty").hidden = applications.length > 0;
    document.querySelector(".table-wrap").hidden =
      applications.length === 0 || visibleApplications.length === 0;

    if (visibleApplications.length > 0) {
      applicationsTable.innerHTML = visibleApplications
        .map(renderApplicationRow)
        .join("");
      return;
    }

    applicationsTable.innerHTML = applications.length === 0
      ? ""
      : '<tr><td colspan="5" class="no-filter-results">Aucune candidature ne correspond à ce statut.</td></tr>';

    if (applications.length > 0) {
      document.querySelector(".table-wrap").hidden = false;
    }
  }

  statusFilter.addEventListener("change", renderApplications);
  applicationsTable.addEventListener("click", (event) => {
    const cancelButton = event.target.closest(".cancel-button");

    if (!cancelButton) return;
    if (!window.confirm("Voulez-vous vraiment annuler cette candidature simulée ?")) return;

    const remainingApplications = readApplications().filter(
      (application) => application.id !== cancelButton.dataset.id
    );

    if (!saveApplications(remainingApplications)) {
      window.alert(
        "La suppression locale a échoué. Vérifiez les paramètres de stockage et réessayez."
      );
      return;
    }

    renderApplications();
  });

  renderApplications();
}

// Formulaire de contact simulé
function initContactPage() {
  const contactForm = document.getElementById("contact-form");

  if (!contactForm) return;

  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const errorMessage = document.getElementById("contact-error");
    const successMessage = document.getElementById("contact-success");
    errorMessage.hidden = true;
    successMessage.hidden = true;

    if (!contactForm.reportValidity()) return;

    const email = contactForm.elements.email.value.trim();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showError(errorMessage, "Veuillez saisir une adresse e-mail valide.");
      return;
    }

    successMessage.textContent =
      "Votre message de démonstration a été validé localement. Il n’a pas été envoyé.";
    successMessage.hidden = false;
    contactForm.reset();
  });
}

// Initialisation : chaque page active uniquement son propre comportement.
document.addEventListener("DOMContentLoaded", () => {
  initNavigation();
  initHomePage();
  initOffersPage();
  initOfferDetailsPage();
  initApplicationsPage();
  initContactPage();
});
