/* ============================================================
   OREMA SERVICES
   ADMIN PANEL
   SUPABASE AUTH + DATABASE + STORAGE
   ============================================================ */


/* ============================================================
   SUPABASE CONFIG
   ============================================================ */

const SUPABASE_URL =
  'https://sfmmbjoamxlgxhxausiv.supabase.co';


const SUPABASE_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNmbW1iam9hbXhsZ3hoeGF1c2l2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg3NDUyODMsImV4cCI6MjA5NDMyMTI4M30.N84kq1uZNOQjByvDlhekhlBPY4Mu0OwitxSst1PNgrk';


const supabaseClient =
  window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_ANON_KEY
  );


/* ============================================================
   CONFIGURATION
   ============================================================ */

const STORAGE_BUCKET =
  'listing-images';


/* ============================================================
   STATE
   ============================================================ */

let listings = [];

let selectedFiles = [];

let existingImages = [];

let editingListingId = null;


/* ============================================================
   ELEMENTS
   ============================================================ */

const authScreen =
  document.querySelector('#authScreen');

const adminApp =
  document.querySelector('#adminApp');

const loginForm =
  document.querySelector('#loginForm');

const loginEmail =
  document.querySelector('#loginEmail');

const loginPassword =
  document.querySelector('#loginPassword');

const loginButton =
  document.querySelector('#loginButton');

const authError =
  document.querySelector('#authError');

const adminEmail =
  document.querySelector('#adminEmail');

const logoutButton =
  document.querySelector('#logoutButton');

const form =
  document.querySelector('#listingForm');

const listingIdInput =
  document.querySelector('#listingId');

const typeInput =
  document.querySelector('#type');

const titleInput =
  document.querySelector('#title');

const locationInput =
  document.querySelector('#location');

const priceInput =
  document.querySelector('#price');

const statusInput =
  document.querySelector('#status');

const descriptionInput =
  document.querySelector('#description');

const imageFilesInput =
  document.querySelector('#imageFiles');

const imagePreviewGrid =
  document.querySelector('#imagePreviewGrid');

const imageUploadStatus =
  document.querySelector(
    '#imageUploadStatus'
  );

const adminListingList =
  document.querySelector(
    '#adminListingList'
  );

const searchInput =
  document.querySelector(
    '#adminSearch'
  );

const formHeading =
  document.querySelector(
    '#formHeading'
  );

const cancelEdit =
  document.querySelector(
    '#cancelEdit'
  );

const saveListingButton =
  document.querySelector(
    '#saveListingButton'
  );

const formMessage =
  document.querySelector(
    '#formMessage'
  );


/* ============================================================
   HELPERS
   ============================================================ */

function esc(value) {

  return String(value ?? '')
    .replace(/[&<>'"]/g, char => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;'
    }[char]));

}


function formatPrice(value) {

  if (
    value === null ||
    value === undefined ||
    value === ''
  ) {
    return 'Price on request';
  }


  const number =
    Number(value);


  if (
    Number.isFinite(number)
  ) {

    return '₦' +
      number.toLocaleString(
        'en-NG'
      );

  }


  return String(value);

}


function databaseCategory(
  frontendCategory
) {

  /*
   * Your database CHECK constraint accepts:
   *
   * land
   * house
   * estate
   * car
   * logistics
   */

  if (
    frontendCategory ===
    'automobile'
  ) {
    return 'car';
  }


  if (
    frontendCategory ===
    'logistics'
  ) {
    return 'logistics';
  }


  /*
   * Default property type.
   *
   * We use land because it is one of the
   * existing allowed database values.
   */

  return 'land';

}


function frontendCategory(
  databaseValue
) {

  const value =
    String(
      databaseValue || ''
    ).toLowerCase();


  if (
    value === 'car'
  ) {
    return 'automobile';
  }


  if (
    value === 'logistics'
  ) {
    return 'logistics';
  }


  return 'property';

}


/* ============================================================
   AUTH ERROR
   ============================================================ */

function showAuthError(
  message
) {

  authError.textContent =
    message;

  authError.hidden = false;

}


function clearAuthError() {

  authError.textContent =
    '';

  authError.hidden = true;

}


/* ============================================================
   SHOW ADMIN
   ============================================================ */

function showAdmin(
  user
) {

  authScreen.hidden =
    true;

  adminApp.hidden =
    false;


  if (adminEmail) {

    adminEmail.textContent =
      user?.email ||
      'Administrator';

  }


  loadListings();

}


/* ============================================================
   SHOW LOGIN
   ============================================================ */

function showLogin() {

  adminApp.hidden =
    true;

  authScreen.hidden =
    false;

}


/* ============================================================
   CHECK SESSION
   ============================================================ */

async function checkSession() {

  try {

    const {
      data,
      error
    } =
      await supabaseClient
        .auth
        .getSession();


    if (error) {
      throw error;
    }


    if (
      data.session &&
      data.session.user
    ) {

      showAdmin(
        data.session.user
      );

    } else {

      showLogin();

    }


  } catch (error) {

    console.error(
      'Session check failed:',
      error
    );

    showLogin();

  }

}


/* ============================================================
   LOGIN
   ============================================================ */

loginForm.addEventListener(
  'submit',
  async event => {

    event.preventDefault();

    clearAuthError();


    const email =
      loginEmail.value.trim();

    const password =
      loginPassword.value;


    if (!email || !password) {

      showAuthError(
        'Enter your email and password.'
      );

      return;

    }


    loginButton.disabled =
      true;

    loginButton.textContent =
      'Signing in...';


    try {

      const {
        data,
        error
      } =
        await supabaseClient
          .auth
          .signInWithPassword({

            email,
            password

          });


      if (error) {
        throw error;
      }


      if (
        !data.user
      ) {

        throw new Error(
          'Login succeeded but no user was returned.'
        );

      }


      loginPassword.value =
        '';


      showAdmin(
        data.user
      );


    } catch (error) {

      console.error(
        'Login failed:',
        error
      );


      showAuthError(
        error.message ||
        'Invalid email or password.'
      );


    } finally {

      loginButton.disabled =
        false;

      loginButton.textContent =
        'Sign in';

    }

  }
);


/* ============================================================
   LOGOUT
   ============================================================ */

logoutButton.addEventListener(
  'click',
  async () => {

    const confirmed =
      confirm(
        'Sign out of the Orema admin panel?'
      );


    if (!confirmed) {
      return;
    }


    await supabaseClient
      .auth
      .signOut();


    showLogin();

  }
);


/* ============================================================
   AUTH STATE LISTENER
   ============================================================ */

supabaseClient
  .auth
  .onAuthStateChange(
    (event, session) => {

      if (
        session &&
        session.user
      ) {

        showAdmin(
          session.user
        );

      } else {

        showLogin();

      }

    }
  );


/* ============================================================
   LOAD LISTINGS
   ============================================================ */

async function loadListings() {

  adminListingList.innerHTML =
    '<p>Loading listings...</p>';


  try {

    const {
      data,
      error
    } =
      await supabaseClient
        .from('listings')
        .select('*')
        .order(
          'created_at',
          {
            ascending: false
          }
        );


    if (error) {
      throw error;
    }


    listings =
      data || [];


    await loadExistingImages();

    renderListings();


  } catch (error) {

    console.error(
      'Could not load listings:',
      error
    );


    adminListingList.innerHTML = `
      <p style="color:#b42318;">
        Could not load listings.
        ${esc(error.message)}
      </p>
    `;

  }

}


/* ============================================================
   LOAD ALL IMAGES
   ============================================================ */

async function loadExistingImages() {

  try {

    const {
      data,
      error
    } =
      await supabaseClient
        .from('listing_images')
        .select('*')
        .order(
          'sort_order',
          {
            ascending: true
          }
        );


    if (error) {
      throw error;
    }


    existingImages =
      data || [];


  } catch (error) {

    console.error(
      'Could not load listing images:',
      error
    );

    existingImages =
      [];

  }

}


/* ============================================================
   RENDER LISTINGS
   ============================================================ */

function renderListings() {

  const query =
    (
      searchInput.value ||
      ''
    )
      .toLowerCase()
      .trim();


  const filtered =
    listings.filter(
      listing => {

        if (!query) {
          return true;
        }


        return (
          String(
            listing.title || ''
          )
            .toLowerCase()
            .includes(query)
        ) ||

        String(
          listing.location || ''
        )
          .toLowerCase()
          .includes(query)

        ||

        String(
          listing.category || ''
        )
          .toLowerCase()
          .includes(query);

      }
    );


  if (
    filtered.length === 0
  ) {

    adminListingList.innerHTML =
      '<p>No listings found.</p>';

    return;

  }


  adminListingList.innerHTML =
    filtered
      .map(
        listing =>
          createAdminListing(
            listing
          )
      )
      .join('');

}


/* ============================================================
   ADMIN LISTING CARD
   ============================================================ */

function createAdminListing(
  listing
) {

  const images =
    existingImages.filter(
      image =>
        image.listing_id ===
        listing.id
    );


  const thumbnail =
    images.length
      ? images[0].image_url
      : 'img/bg-img/feature1.jpg';


  const category =
    frontendCategory(
      listing.category
    );


  return `
    <article
      class="admin-item"
    >

      <img
        src="${esc(thumbnail)}"
        alt="${esc(listing.title)}"
        onerror="this.src='img/bg-img/feature1.jpg'"
      >


      <div>

        <h3>

          ${esc(
            listing.title
          )}

          <span
            class="status-tag available"
          >
            ${esc(
              listing.status ||
              'available'
            )}
          </span>

        </h3>


        <p>

          <strong>
            ${esc(category)}
          </strong>

          ·

          ${esc(
            listing.location ||
            ''
          )}

          ·

          ${esc(
            formatPrice(
              listing.price
            )
          )}

        </p>


        <p
          style="
            font-size:12px;
            margin-top:4px;
            color:var(--muted);
          "
        >

          ${images.length}
          photo${images.length === 1 ? '' : 's'}

          ${
            listing.description
              ? ' · ' +
                esc(
                  listing.description
                    .substring(
                      0,
                      100
                    )
                )
              : ''
          }

        </p>

      </div>


      <div class="item-actions">

        <button
          type="button"
          data-edit="${esc(listing.id)}"
        >
          Edit
        </button>


        <button
          class="delete"
          type="button"
          data-delete="${esc(listing.id)}"
        >
          Delete
        </button>

      </div>

    </article>
  `;

}


/* ============================================================
   IMAGE FILE SELECTION
   ============================================================ */

imageFilesInput.addEventListener(
  'change',
  event => {

    const files =
      Array.from(
        event.target.files || []
      );


    /*
     * Add files rather than replacing
     * previous selections.
     */

    selectedFiles =
      selectedFiles.concat(
        files
      );


    renderSelectedImages();

  }
);


/* ============================================================
   RENDER SELECTED IMAGE PREVIEWS
   ============================================================ */

function renderSelectedImages() {

  imagePreviewGrid.innerHTML =
    '';


  selectedFiles.forEach(
    (file, index) => {

      const reader =
        new FileReader();


      reader.onload =
        event => {

          const div =
            document.createElement(
              'div'
            );


          div.className =
            'image-preview-card';


          div.innerHTML = `
            <img
              src="${event.target.result}"
              alt="Selected image"
            >

            <button
              type="button"
              aria-label="Remove image"
            >
              ×
            </button>
          `;


          div
            .querySelector('button')
            .addEventListener(
              'click',
              () => {

                selectedFiles.splice(
                  index,
                  1
                );

                renderSelectedImages();

              }
            );


          imagePreviewGrid.appendChild(
            div
          );

        };


      reader.readAsDataURL(
        file
      );

    }
  );

}


/* ============================================================
   UPLOAD IMAGE TO SUPABASE STORAGE
   ============================================================ */

async function uploadImage(
  file,
  listingId,
  sortOrder
) {

  /*
   * Make a unique path.
   */

  const extension =
    file.name
      .split('.')
      .pop()
      .toLowerCase();


  const safeExtension =
    extension || 'jpg';


  const fileName =
    `${crypto.randomUUID()}.${safeExtension}`;


  const filePath =
    `${listingId}/${fileName}`;


  const {
    error:
      uploadError
  } =
    await supabaseClient
      .storage
      .from(
        STORAGE_BUCKET
      )
      .upload(
        filePath,
        file,
        {
          cacheControl:
            '3600',

          upsert:
            false,

          contentType:
            file.type
        }
      );


  if (uploadError) {
    throw uploadError;
  }


  /*
   * Get public URL.
   */

  const {
    data:
      publicUrlData
  } =
    supabaseClient
      .storage
      .from(
        STORAGE_BUCKET
      )
      .getPublicUrl(
        filePath
      );


  const imageUrl =
    publicUrlData.publicUrl;


  /*
   * Save image record.
   */

  const {
    error:
      imageInsertError
  } =
    await supabaseClient
      .from(
        'listing_images'
      )
      .insert({

        listing_id:
          listingId,

        image_url:
          imageUrl,

        sort_order:
          sortOrder

      });


  if (
    imageInsertError
  ) {

    /*
     * Try to remove uploaded file
     * if DB insert failed.
     */

    await supabaseClient
      .storage
      .from(
        STORAGE_BUCKET
      )
      .remove([
        filePath
      ]);


    throw imageInsertError;

  }


  return {
    filePath,
    imageUrl
  };

}


/* ============================================================
   SAVE LISTING
   ============================================================ */

form.addEventListener(
  'submit',
  async event => {

    event.preventDefault();


    formMessage.textContent =
      '';


    const title =
      titleInput.value.trim();

    const location =
      locationInput.value.trim();

    const price =
      priceInput.value.trim();

    const description =
      descriptionInput.value.trim();


    if (!title) {

      formMessage.textContent =
        'Please enter a listing title.';

      return;

    }


    if (!location) {

      formMessage.textContent =
        'Please enter a location.';

      return;

    }


    if (
      price === '' ||
      Number(price) < 0
    ) {

      formMessage.textContent =
        'Please enter a valid price.';

      return;

    }


    saveListingButton.disabled =
      true;

    saveListingButton.textContent =
      editingListingId
        ? 'Saving changes...'
        : 'Creating listing...';


    try {

      const listingData = {

        category:
          databaseCategory(
            typeInput.value
          ),

        title:
          title,

        description:
          description || null,

        price:
          Number(price),

        location:
          location,

        status:
          statusInput.value,

        is_featured:
          false

      };


      let listing;


      /*
       * UPDATE
       */

      if (
        editingListingId
      ) {

        const {
          data,
          error
        } =
          await supabaseClient
            .from('listings')
            .update(
              listingData
            )
            .eq(
              'id',
              editingListingId
            )
            .select()
            .single();


        if (error) {
          throw error;
        }


        listing =
          data;

      }


      /*
       * CREATE
       */

      else {

        const {
          data,
          error
        } =
          await supabaseClient
            .from('listings')
            .insert(
              listingData
            )
            .select()
            .single();


        if (error) {
          throw error;
        }


        listing =
          data;

      }


      /*
       * Upload selected photos.
       */

      if (
        selectedFiles.length > 0
      ) {

        imageUploadStatus.textContent =
          `Uploading ${selectedFiles.length} photo(s)...`;


        const currentImages =
          existingImages.filter(
            image =>
              image.listing_id ===
              listing.id
          );


        let sortOrder =
          currentImages.length;


        for (
          const file of selectedFiles
        ) {

          await uploadImage(
            file,
            listing.id,
            sortOrder
          );


          sortOrder += 1;

        }

      }


      formMessage.style.color =
        '#167c3a';


      formMessage.textContent =
        editingListingId
          ? '✓ Listing updated successfully.'
          : '✓ Listing created successfully.';


      await loadListings();


      resetForm();


    } catch (error) {

      console.error(
        'Could not save listing:',
        error
      );


      formMessage.style.color =
        '#b42318';


      formMessage.textContent =
        `Could not save listing: ${
          error.message ||
          'Unknown error'
        }`;

    } finally {

      saveListingButton.disabled =
        false;

      saveListingButton.textContent =
        'Save listing';

    }

  }
);


/* ============================================================
   EDIT / DELETE
   ============================================================ */

adminListingList.addEventListener(
  'click',
  async event => {

    const editId =
      event.target.dataset.edit;

    const deleteId =
      event.target.dataset.delete;


    if (editId) {

      startEditing(
        editId
      );

      return;

    }


    if (deleteId) {

      await deleteListing(
        deleteId
      );

    }

  }
);


/* ============================================================
   START EDIT
   ============================================================ */

function startEditing(
  id
) {

  const listing =
    listings.find(
      item =>
        item.id === id
    );


  if (!listing) {
    return;
  }


  editingListingId =
    listing.id;


  listingIdInput.value =
    listing.id;


  typeInput.value =
    frontendCategory(
      listing.category
    );


  titleInput.value =
    listing.title || '';


  locationInput.value =
    listing.location || '';


  priceInput.value =
    listing.price ?? '';


  statusInput.value =
    listing.status ||
    'available';


  descriptionInput.value =
    listing.description ||
    '';


  selectedFiles =
    [];


  renderSelectedImages();


  formHeading.textContent =
    'Edit listing';


  cancelEdit.hidden =
    false;


  formMessage.textContent =
    '';


  imageUploadStatus.textContent =
    '';


  window.scrollTo({
    top: 0,
    behavior: 'smooth'
  });

}


/* ============================================================
   DELETE LISTING
   ============================================================ */

async function deleteListing(
  id
) {

  const listing =
    listings.find(
      item =>
        item.id === id
    );


  if (!listing) {
    return;
  }


  const confirmed =
    confirm(
      `Delete "${listing.title}"?\n\nThis will delete the listing and its photos.`
    );


  if (!confirmed) {
    return;
  }


  try {

    /*
     * Get image records first.
     */

    const {
      data:
        images,
      error:
        imageReadError
    } =
      await supabaseClient
        .from(
          'listing_images'
        )
        .select(
          'id,image_url'
        )
        .eq(
          'listing_id',
          id
        );


    if (imageReadError) {
      throw imageReadError;
    }


    /*
     * Delete image database records.
     */

    if (
      images &&
      images.length
    ) {

      const {
        error:
          imageDeleteError
      } =
        await supabaseClient
          .from(
            'listing_images'
          )
          .delete()
          .eq(
            'listing_id',
            id
          );


      if (
        imageDeleteError
      ) {

        throw imageDeleteError;

      }

    }


    /*
     * Delete listing.
     */

    const {
      data:
        deletedRows,
      error:
        listingDeleteError
    } =
      await supabaseClient
        .from(
          'listings'
        )
        .delete()
        .eq(
          'id',
          id
        )
        .select('id');


    if (
      listingDeleteError
    ) {

      throw listingDeleteError;

    }


    /*
     * Supabase may return an empty
     * array if the DELETE didn't happen.
     */

    if (
      !deletedRows ||
      deletedRows.length === 0
    ) {

      throw new Error(
        'Supabase returned zero deleted rows. Check your admin DELETE policy.'
      );

    }


    /*
     * Remove files from Storage.
     *
     * We derive the storage path from
     * the public URL.
     */

    if (
      images &&
      images.length
    ) {

      const paths =
        images
          .map(
            image =>
              getStoragePath(
                image.image_url
              )
          )
          .filter(Boolean);


      if (
        paths.length
      ) {

        await supabaseClient
          .storage
          .from(
            STORAGE_BUCKET
          )
          .remove(
            paths
          );

      }

    }


    alert(
      'Listing successfully deleted.'
    );


    if (
      editingListingId === id
    ) {

      resetForm();

    }


    await loadListings();


  } catch (error) {

    console.error(
      'Delete failed:',
      error
    );


    alert(
      `Could not delete listing.\n\n${
        error.message ||
        'Unknown error'
      }`
    );

  }

}


/* ============================================================
   GET STORAGE PATH
   ============================================================ */

function getStoragePath(
  publicUrl
) {

  if (!publicUrl) {
    return null;
  }


  const marker =
    `/storage/v1/object/public/${STORAGE_BUCKET}/`;


  const index =
    publicUrl.indexOf(
      marker
    );


  if (
    index === -1
  ) {

    return null;

  }


  return decodeURIComponent(
    publicUrl.substring(
      index +
      marker.length
    )
  );

}


/* ============================================================
   RESET FORM
   ============================================================ */

function resetForm() {

  form.reset();


  listingIdInput.value =
    '';


  editingListingId =
    null;


  selectedFiles =
    [];


  imagePreviewGrid.innerHTML =
    '';


  imageFilesInput.value =
    '';


  formHeading.textContent =
    'Add listing';


  cancelEdit.hidden =
    true;


  imageUploadStatus.textContent =
    '';


  formMessage.textContent =
    '';


  formMessage.style.color =
    '';

}


/* ============================================================
   CANCEL EDIT
   ============================================================ */

cancelEdit.addEventListener(
  'click',
  resetForm
);


/* ============================================================
   SEARCH
   ============================================================ */

searchInput.addEventListener(
  'input',
  renderListings
);


/* ============================================================
   START APPLICATION
   ============================================================ */

checkSession();