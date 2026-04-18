// Data management
let images = [];
let albums = ["Favorites", "Personal"];
let currentView = "gallery";
let currentAlbum = null;

// DOM Elements
const galleryView = document.getElementById("galleryView");
const albumsView = document.getElementById("albumsView");
const albumDetailView = document.getElementById("albumDetailView");
const imagesContainer = document.getElementById("imagesContainer");
const albumsContainer = document.getElementById("albumsContainer");
const albumImagesContainer = document.getElementById("albumImagesContainer");
const emptyGallery = document.getElementById("emptyGallery");
const emptyAlbum = document.getElementById("emptyAlbum");
const albumSelect = document.getElementById("albumSelect");
const toggleViewBtn = document.getElementById("toggleViewBtn");
const backToAlbumsBtn = document.getElementById("backToAlbumsBtn");
const createAlbumBtn = document.getElementById("createAlbumBtn");
const createAlbumModal = document.getElementById("createAlbumModal");
const cancelAlbumBtn = document.getElementById("cancelAlbumBtn");
const imageForm = document.getElementById("imageForm");
const albumForm = document.getElementById("albumForm");
const navTabs = document.querySelectorAll(".nav-tab");
const albumDetailTitle = document.getElementById("albumDetailTitle");

// Initialize the application
function init() {
  loadFromStorage();
  renderAlbumsDropdown();
  renderImages();
  renderAlbums();
  setupEventListeners();
}

// Load data from localStorage
function loadFromStorage() {
  const storedImages = localStorage.getItem("galleryImages");
  const storedAlbums = localStorage.getItem("galleryAlbums");

  if (storedImages) {
    images = JSON.parse(storedImages);
  }

  if (storedAlbums) {
    albums = JSON.parse(storedAlbums);
  }
}

// Save data to localStorage
function saveToStorage() {
  localStorage.setItem("galleryImages", JSON.stringify(images));
  localStorage.setItem("galleryAlbums", JSON.stringify(albums));
}

// Set up event listeners
function setupEventListeners() {
  // Navigation
  toggleViewBtn.addEventListener("click", toggleView);
  backToAlbumsBtn.addEventListener("click", showAlbumsView);

  // Tab navigation
  navTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const tabName = tab.getAttribute("data-tab");
      switchTab(tabName);
    });
  });

  // Forms
  imageForm.addEventListener("submit", handleImageSubmit);
  albumForm.addEventListener("submit", handleAlbumCreate);

  // Album creation
  createAlbumBtn.addEventListener("click", showCreateAlbumModal);
  cancelAlbumBtn.addEventListener("click", hideCreateAlbumModal);

  // Close modal on overlay click
  document.querySelector(".modal-overlay").addEventListener("click", (e) => {
    if (e.target.classList.contains("modal-overlay")) {
      hideCreateAlbumModal();
    }
  });
}

// View toggling
function toggleView() {
  if (currentView === "gallery" || currentView === "add-image") {
    showAlbumsView();
    toggleViewBtn.textContent = "View Gallery";
  } else {
    showGalleryView();
    toggleViewBtn.textContent = "View Albums";
  }
}

function showGalleryView() {
  galleryView.classList.remove("hidden");
  albumsView.classList.add("hidden");
  albumDetailView.classList.add("hidden");
  currentView = "gallery";
}

function showAlbumsView() {
  galleryView.classList.add("hidden");
  albumsView.classList.remove("hidden");
  albumDetailView.classList.add("hidden");
  currentView = "albums";
  renderAlbums();
}

function showAlbumDetail(albumName) {
  galleryView.classList.add("hidden");
  albumsView.classList.add("hidden");
  albumDetailView.classList.remove("hidden");
  currentView = "album-detail";
  currentAlbum = albumName;
  albumDetailTitle.textContent = albumName;
  renderAlbumImages(albumName);
}

function switchTab(tabName) {
  navTabs.forEach((tab) => tab.classList.remove("active"));
  document.querySelector(`[data-tab="${tabName}"]`).classList.add("active");

  if (tabName === "gallery") {
    document.getElementById("addImageForm").classList.add("hidden");
    renderImages();
  } else if (tabName === "add-image") {
    document.getElementById("addImageForm").classList.remove("hidden");
  }
}

// Album modal
function showCreateAlbumModal() {
  createAlbumModal.classList.remove("hidden");
}

function hideCreateAlbumModal() {
  createAlbumModal.classList.add("hidden");
  document.getElementById("albumName").value = "";
}

// Form handlers
function handleImageSubmit(e) {
  e.preventDefault();

  const urlInput = document.getElementById("imageUrl");
  const fileInput = document.getElementById("imageFile");
  const albumValue = document.getElementById("albumSelect").value;

  if (urlInput.value) {
    addImageFromUrl(urlInput.value, albumValue);
    urlInput.value = "";
  } else if (fileInput.files.length > 0) {
    addImageFromFile(fileInput.files[0], albumValue);
    fileInput.value = "";
  } else {
    alert("Please provide an image URL or select a file");
  }
}

function handleAlbumCreate(e) {
  e.preventDefault();

  const albumName = document.getElementById("albumName").value.trim();

  if (albumName && !albums.includes(albumName)) {
    albums.push(albumName);
    saveToStorage();
    renderAlbumsDropdown();
    renderAlbums();
    hideCreateAlbumModal();
  } else if (albums.includes(albumName)) {
    alert("An album with this name already exists");
  }
}

// Image management
function addImageFromUrl(url, album) {
  const newImage = {
    id: Date.now(),
    type: "url",
    src: url,
    album: album,
    timestamp: new Date().toISOString(),
  };

  images.push(newImage);
  saveToStorage();
  renderImages();
  switchTab("gallery");
}

function addImageFromFile(file, album) {
  const reader = new FileReader();

  reader.onload = function (e) {
    const newImage = {
      id: Date.now(),
      type: "file",
      src: e.target.result,
      album: album,
      timestamp: new Date().toISOString(),
    };

    images.push(newImage);
    saveToStorage();
    renderImages();
    switchTab("gallery");
  };

  reader.readAsDataURL(file);
}

function removeImage(id) {
  images = images.filter((img) => img.id !== id);
  saveToStorage();

  if (currentView === "gallery") {
    renderImages();
  } else if (currentView === "album-detail") {
    renderAlbumImages(currentAlbum);
  }
}

function updateImageAlbum(id, album) {
  const image = images.find((img) => img.id === id);
  if (image) {
    image.album = album;
    image.timestamp = new Date().toISOString();
    saveToStorage();

    if (currentView === "gallery") {
      renderImages();
    } else if (currentView === "album-detail") {
      renderAlbumImages(currentAlbum);
    }

    renderAlbums();
  }
}

// Rendering functions
function renderImages() {
  imagesContainer.innerHTML = "";

  if (images.length === 0) {
    emptyGallery.classList.remove("hidden");
    return;
  }

  emptyGallery.classList.add("hidden");

  // Sort by timestamp (newest first)
  const sortedImages = [...images].sort(
    (a, b) => new Date(b.timestamp) - new Date(a.timestamp)
  );

  sortedImages.forEach((image) => {
    const imageCard = createImageCard(image);
    imagesContainer.appendChild(imageCard);
  });
}

function renderAlbumImages(albumName) {
  albumImagesContainer.innerHTML = "";

  const albumImages = images.filter((img) => img.album === albumName);

  if (albumImages.length === 0) {
    emptyAlbum.classList.remove("hidden");
    return;
  }

  emptyAlbum.classList.add("hidden");

  // Sort by timestamp (newest first)
  const sortedImages = [...albumImages].sort(
    (a, b) => new Date(b.timestamp) - new Date(a.timestamp)
  );

  sortedImages.forEach((image) => {
    const imageCard = createImageCard(image);
    albumImagesContainer.appendChild(imageCard);
  });
}

function renderAlbums() {
  albumsContainer.innerHTML = "";

  albums.forEach((album) => {
    const albumCard = createAlbumCard(album);
    albumsContainer.appendChild(albumCard);
  });
}

function renderAlbumsDropdown() {
  // Clear existing options except the first one
  while (albumSelect.options.length > 3) {
    albumSelect.remove(3);
  }

  // Add dynamic albums
  albums.forEach((album) => {
    if (album !== "Favorites" && album !== "Personal") {
      const option = document.createElement("option");
      option.value = album;
      option.textContent = album;
      albumSelect.appendChild(option);
    }
  });
}

// Create card components
function createImageCard(image) {
  const card = document.createElement("div");
  card.className = "card";
  card.innerHTML = `
                <div class="card-img">
                    <img src="${image.src}" alt="Gallery image ${image.id}">
                </div>
                <div class="card-body">
                    <div class="card-title">${image.album || "No Album"}</div>
                    <div class="card-actions">
                        <select class="album-select" data-id="${image.id}">
                            <option value="" ${
                              image.album === "" ? "selected" : ""
                            }>No Album</option>
                            ${albums
                              .map(
                                (album) =>
                                  `<option value="${album}" ${
                                    image.album === album ? "selected" : ""
                                  }>${album}</option>`
                              )
                              .join("")}
                        </select>
                        <button class="btn btn-danger remove-btn" data-id="${
                          image.id
                        }">Remove</button>
                    </div>
                </div>
            `;

  // Add event listeners
  const removeBtn = card.querySelector(".remove-btn");
  const albumSelect = card.querySelector(".album-select");

  removeBtn.addEventListener("click", () => removeImage(image.id));
  albumSelect.addEventListener("change", (e) =>
    updateImageAlbum(image.id, e.target.value)
  );

  return card;
}

function createAlbumCard(album) {
  const card = document.createElement("div");
  card.className = "card";

  // Find the most recent image in this album
  const albumImages = images.filter((img) => img.album === album);
  const latestImage =
    albumImages.length > 0
      ? [...albumImages].sort(
          (a, b) => new Date(b.timestamp) - new Date(a.timestamp)
        )[0]
      : null;

  card.innerHTML = `
                <div class="card-img ${!latestImage ? "placeholder" : ""}">
                    ${
                      latestImage
                        ? `<img src="${latestImage.src}" alt="Thumbnail for ${album} album">`
                        : "No images"
                    }
                </div>
                <div class="card-body">
                    <div class="card-title">${album}</div>
                    <div class="card-actions">
                        <span>${albumImages.length} image(s)</span>
                        <button class="btn view-album-btn" data-album="${album}">View</button>
                    </div>
                </div>
            `;

  // Add event listener
  const viewBtn = card.querySelector(".view-album-btn");
  viewBtn.addEventListener("click", () => showAlbumDetail(album));

  return card;
}

// Initialize the application
init();
