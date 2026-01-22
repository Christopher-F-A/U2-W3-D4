const API_KEY = "API";
const BASE_URL = "https://api.pexels.com/v1/search";
const PHOTO_URL = "https://api.pexels.com/v1/photos/";

const row = document.querySelector(".album .row");
const loadImagesBtn = document.querySelector(".btn-primary");
const loadSecondaryBtn = document.querySelector(".btn-secondary");
const searchInput = document.getElementById("searchInput");

const fetchImages = async (query) => {
  const response = await fetch(`${BASE_URL}?query=${query}`, {
    headers: { Authorization: API_KEY },
  });
  const data = await response.json();
  renderImages(data.photos);
};

const fetchPhotoById = async (id) => {
  const response = await fetch(`${PHOTO_URL}${id}`, {
    headers: { Authorization: API_KEY },
  });
  const photo = await response.json();
  renderDetail(photo);
};

const renderImages = (photos) => {
  row.innerHTML = "";

  photos.forEach((photo) => {
    const col = document.createElement("div");
    col.className = "col-md-4";

    col.innerHTML = `
        <div class="card mb-4 shadow-sm">
          <img src="${photo.src.medium}" class="card-img-top" style="cursor:pointer">
          <div class="card-body">
            <h5 class="card-title" style="cursor:pointer">${photo.photographer}</h5>
            <p class="card-text">Photo by ${photo.photographer}</p>
            <div class="d-flex justify-content-between align-items-center">
             <div class="btn-group">
             <button class="btn btn-sm btn-outline-secondary view-btn">View</button>
              <button class="btn btn-sm btn-outline-secondary hide-btn">Hide</button>
               </div>
              <small class="text-muted">${photo.id}</small>
            </div>
          </div>
        </div>
      `;
    const modal = new bootstrap.Modal(document.getElementById("imageModal"));

    col.querySelector(".view-btn").addEventListener("click", () => {
      document.getElementById("modalImg").src = photo.src.large;
      modal.show();
    });

    col.querySelector(".hide-btn").addEventListener("click", () => {
      col.remove();
    });

    const goToDetail = () => {
      const params = new URLSearchParams();
      params.set("id", photo.id);
      history.pushState(null, "", `?${params.toString()}`);
      fetchPhotoById(photo.id);
    };

    col.querySelector("img").addEventListener("click", goToDetail);
    col.querySelector(".card-title").addEventListener("click", goToDetail);

    row.appendChild(col);
  });
};

const renderDetail = (photo) => {
  row.innerHTML = `
    <div class="col-12 text-center py-5" id="detailContainer">
      <button class="btn btn-secondary mb-4" id="backBtn">⬅ Back</button>
      <img id="detailImg" src="${photo.src.large}" class="img-fluid mb-3">
      <h2>${photo.photographer}</h2>
      <a href="${photo.photographer_url}" target="_blank">
        Visit photographer page
      </a>
    </div>
  `;

  const img = document.getElementById("detailImg");
  const container = document.getElementById("detailContainer");

  img.onload = () => {
    getAverageColor(img, (color) => {
      document.body.style.backgroundColor = color;
    });
  };

  document.getElementById("backBtn").addEventListener("click", () => {
    document.body.style.backgroundColor = "";
    history.pushState(null, "", location.pathname);
    fetchImages("hamsters");
  });
};

loadImagesBtn.addEventListener("click", () => {
  fetchImages("hamsters");
});

loadSecondaryBtn.addEventListener("click", () => {
  fetchImages("tigers");
});

searchInput.addEventListener("keyup", (e) => {
  if (e.key === "Enter") {
    fetchImages(e.target.value);
  }
});

const params = new URLSearchParams(window.location.search);
const id = params.get("id");
if (id) {
  fetchPhotoById(id);
}

const getAverageColor = (img, callback) => {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");

  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;

  ctx.drawImage(img, 0, 0);

  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imageData.data;

  let r = 0;
  let g = 0;
  let b = 0;
  let count = 0;

  for (let i = 0; i < data.length; i += 4) {
    r += data[i];
    g += data[i + 1];
    b += data[i + 2];
    count++;
  }

  r = Math.floor(r / count);
  g = Math.floor(g / count);
  b = Math.floor(b / count);

  callback(`rgb(${r}, ${g}, ${b})`);
};
